import assert from "node:assert/strict";
import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";

// Offline fixture. The trusted sender mapping, app key, prompt delivery and subject
// are simulated. Neither the callback nor the claim worker supplies database IDs.
const hash = value => createHash("sha256").update(value).digest("hex");
const sign = (key, bytes) => createHmac("sha256", key).update(bytes).digest();

function button(key, bytes, signature, expected) {
  if (!/^sha256=[a-f0-9]{64}$/.test(signature) ||
      !timingSafeEqual(sign(key, bytes), Buffer.from(signature.slice(7), "hex"))) return null;
  const { object, entry } = JSON.parse(bytes.toString("utf8"));
  if (object !== "whatsapp_business_account" || !Array.isArray(entry) || entry.length !== 1 ||
      entry[0]?.id !== expected.account) return null;
  const changes = entry[0].changes;
  if (!Array.isArray(changes) || changes.length !== 1 || changes[0]?.field !== "messages") return null;
  const value = changes[0].value;
  if (value?.messaging_product !== "whatsapp" || value.metadata?.phone_number_id !== expected.phone ||
      !Array.isArray(value.messages) || value.messages.length !== 1) return null;
  const m = value.messages[0];
  if (m?.type !== "interactive" || m.interactive?.type !== "button_reply" || m.from !== expected.sender ||
      m.context?.forwarded || m.context?.frequently_forwarded || m.context?.id !== expected.prompt ||
      typeof m.id !== "string" || !/^wamid\.[\w-]+$/.test(m.id) ||
      typeof m.timestamp !== "string" || !/^\d{10}$/.test(m.timestamp) ||
      typeof m.interactive.button_reply?.id !== "string" || !m.interactive.button_reply.id) return null;
  return [hash(m.id), Number(m.timestamp), hash(m.interactive.button_reply.id)];
}

// Capture the exact version in PostgreSQL, retaining microseconds. The one-use
// challenge and both inbound records change together or roll back together.
export async function exerciseConfirmation({ setup, invoke, id, org }) {
  const key = randomBytes(32);
  const expected = { account:"test-business", phone:"test-9777", sender:"test-employee", prompt:"wamid."+randomUUID() };
  const token = randomBytes(32).toString("hex");
  const prompt = await setup.query(`
    insert into integrations.test_confirmations
    select $1,s.id,s.org_id,s.binding_id,b.property_id,s.channel_identity_id,s.actor_user_id,
      s.actor_employee_id,t.id,t.task_key,t.project_id,t.updated_at,
      now()-interval '30 seconds',now()+interval '120 seconds',null,null
    from integrations.communication_channel_sessions s
    join integrations.communication_channel_bindings b on b.id=s.binding_id and b.org_id=s.org_id
    join operations.tasks t on t.org_id=s.org_id and t.task_key=s.active_task_key
      and t.canonical_module_key=s.active_project_key and t.property_id is null and t.active
    where s.id=$2 and s.org_id=$3 and s.actor_user_id=$4 and s.actor_employee_id=$5
      and s.channel_identity_id=$6 and b.normalized_endpoint=$7 and t.id=$8 and t.project_id=$9
      and s.current_workflow_key='task.claim' and s.active_scope='work_org'
    returning floor(extract(epoch from now()))::text as ts`,
    [hash(token),id(14),org,id(1),id(2),id(13),expected.phone,id(4),id(3)]);
  assert.equal(prompt.rowCount,1);
  const message = { from:expected.sender, id:"wamid."+randomUUID(), timestamp:prompt.rows[0].ts,
    context:{ id:expected.prompt }, type:"interactive", interactive:{ type:"button_reply", button_reply:{ id:token } } };
  function event(patch={}, phone=expected.phone, extra=[]) {
    return Buffer.from(JSON.stringify({ object:"whatsapp_business_account", entry:[{ id:expected.account,
      changes:[{ field:"messages",value:{ messaging_product:"whatsapp",metadata:{phone_number_id:phone},
        messages:[{ ...message,...patch },...extra] } }] }] }));
  }
  const signature = bytes => "sha256="+sign(key,bytes).toString("hex");
  async function accept(bytes, mac=signature(bytes)) {
    const proof = button(key,bytes,mac,expected);
    if (!proof) return false;
    const result = await setup.query(`
      with accepted as (
        update integrations.test_confirmations c set receipt_id=$4
        from integrations.communication_channel_sessions s,integrations.communication_channel_bindings b,
             operations.tasks t,public.employee_channel_identities i
        where c.token_hash=$3 and c.receipt_id is null and c.revoked_at is null
          and to_timestamp($2)>=c.issued_at and to_timestamp($2)<=clock_timestamp()
          and c.expires_at>clock_timestamp() and s.id=c.session_id and s.org_id=c.org_id
          and s.binding_id=c.binding_id and b.id=s.binding_id and b.org_id=s.org_id
          and b.property_id=c.property_id and b.active and b.auth_status='connected' and b.read_enabled
          and b.normalized_endpoint=$6 and b.provider='meta' and b.channel='whatsapp'
          and s.actor_user_id=c.actor and s.actor_employee_id=c.employee and s.channel_identity_id=c.identity_id
          and i.id=c.identity_id and i.org_id=s.org_id and i.employee_id=c.employee
          and i.status='active' and i.revoked_at is null and i.verified_at<=to_timestamp($2)
          and s.status='active' and s.revoked_at is null and s.expires_at>clock_timestamp()
          and s.active_scope='work_org' and s.current_workflow_key='task.claim'
          and s.human_layer_version='toro-9777-v3' and i.connection_key=s.human_layer_version
          and t.org_id=s.org_id and t.id=c.task_id and t.updated_at=c.version and t.project_id=c.project_id
          and t.task_key=c.task_key and t.task_key=s.active_task_key and t.canonical_module_key=s.active_project_key
          and t.property_id is null and t.active and not t.needs_revalidation
        returning c.*,s.human_layer_version
      ), native as (
        insert into public.toro_9777_receipts select $1,$1,to_timestamp($2),'inbound' from accepted
        returning message_hash,event_at
      ), linked as (
        update integrations.communication_channel_sessions s set provider_conversation_hash=
          encode(sha256(convert_to(jsonb_build_array(a.human_layer_version,a.binding_id,a.identity_id,n.message_hash)::text,'UTF8')),'hex')
        from accepted a cross join native n where s.id=a.session_id returning s.id
      )
      insert into integrations.communication_channel_receipts
      select a.receipt_id,a.org_id,a.session_id,a.binding_id,'action','inbound','accepted','toro_task_claim_v1',
        a.task_id::text,n.message_hash,n.event_at,$5,
        encode(sha256(convert_to(jsonb_build_array(a.human_layer_version,a.binding_id,'inbound',n.message_hash)::text,'UTF8')),'hex'),
        encode(sha256(convert_to(jsonb_build_array('task.claim',a.session_id,a.org_id,a.property_id,a.actor,
          a.employee,n.message_hash,a.task_id,a.project_id,a.task_key,extract(epoch from a.version))::text,'UTF8')),'hex')
      from accepted a join linked l on l.id=a.session_id cross join native n`,
      [...proof,id(16),id(17),expected.phone]);
    return result.rowCount===1;
  }
  await assert.rejects(invoke.query("select * from integrations.test_confirmations"),{code:"42501"});
  const valid = event();
  assert.equal(await accept(Buffer.concat([valid,Buffer.from(" ")]),signature(valid)),false);
  assert.equal(await accept(valid,"sha256=bad"),false);
  for (const bytes of [
    event({ from:"someone-else" }),event({},"other-phone"),event({},expected.phone,[message]),
    event({ type:"text",text:{ body:"sí" } }),event({ context:{id:"old-prompt"} }),
    event({ context:{id:expected.prompt,forwarded:true} }),
    event({ interactive:{ type:"button_reply",button_reply:{id:"hotel.room.public.read.v3"} } }),
    event({ timestamp:String(Number(message.timestamp)-151) }),event({ timestamp:String(Number(message.timestamp)+300) }),
  ]) assert.equal(await accept(bytes),false);
  for (const change of [
    "integrations.test_confirmations set expires_at=now()",
    "integrations.test_confirmations set revoked_at=now()",
    "integrations.communication_channel_sessions set actor_user_id=gen_random_uuid()",
    "integrations.communication_channel_sessions set revoked_at=now()",
    "public.employee_channel_identities set revoked_at=now()",
    "operations.tasks set updated_at=updated_at+interval '1 microsecond'",
  ]) {
    await setup.query("begin");
    try {
      await setup.query("update "+change);
      assert.equal(await accept(valid),false,change);
    } finally { await setup.query("rollback"); }
  }
  // A failed ledger insert must neither burn the button nor retain the
  // native event or link the session to a message that was never accepted.
  await setup.query("alter table integrations.communication_channel_receipts add constraint stop_action check(event_kind<>'action')");
  await assert.rejects(accept(valid),{code:"23514"});
  await setup.query("alter table integrations.communication_channel_receipts drop constraint stop_action");
  assert.equal((await setup.query("select 1 from integrations.test_confirmations where receipt_id is not null")).rowCount,0);
  assert.equal((await setup.query("select 1 from integrations.communication_channel_sessions where provider_conversation_hash is not null")).rowCount,0);
  for (const table of ["public.toro_9777_receipts","integrations.communication_channel_receipts"])
    assert.equal((await setup.query("select 1 from "+table)).rowCount,0);
  assert.equal(await accept(valid),true);
  assert.equal(await accept(valid),false);
  assert.equal(await accept(event({id:"wamid."+randomUUID()})),false);
  assert.deepEqual((await setup.query("select message_hash from public.toro_9777_receipts")).rows,
    [{ message_hash:hash(message.id) }]);
}
