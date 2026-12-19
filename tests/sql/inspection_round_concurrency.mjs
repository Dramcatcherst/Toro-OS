import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const [container, expectation] = process.argv.slice(2);
assert.match(container ?? "", /^[a-f0-9]{64}$/);
assert.match(expectation ?? "", /^(original|serialized)$/);
const args = ["psql", "-U", "postgres", "-X", "-qAt", "-v", "ON_ERROR_STOP=1"];

function docker(arguments_, input) {
  const result = spawnSync("docker", arguments_, { input, encoding: "utf8", timeout: 12_000 });
  assert.equal(result.status, 0, result.error?.message ?? result.stderr);
  return result.stdout.trim();
}

const isolation = docker(["inspect", "--format",
  '{{index .Config.Labels "toro.inspection-fixture"}}|{{.HostConfig.NetworkMode}}', container]);
assert.equal(isolation, "1|none");

const sql = (statement) => docker(["exec", "-i", container, ...args], statement);
const org = "fe400000-0000-4000-8000-000000000001";
const property = "fe400000-0000-4000-8000-000000000002";
const room = "fe400000-0000-4000-8000-000000000003";
const round = "fe400000-0000-4000-8000-000000000004";
const task = "fe400000-0000-4000-8000-000000000005";
const checks = ["fe400000-0000-4000-8000-000000000006", "fe400000-0000-4000-8000-000000000007"];
const sessions = [];

async function waitFor(test, message) {
  for (let attempt = 0; attempt < 75; attempt += 1) {
    if (test()) return;
    await delay(80);
  }
  throw new Error(message);
}

function session(name) {
  const pg = spawn("docker", ["exec", "-i", "-e", `PGAPPNAME=${name}`, container, ...args]);
  sessions.push(pg);
  let output = "";
  let errors = "";
  pg.stdin.on("error", error => { errors += error.message; });
  pg.stdout.on("data", bytes => { output += bytes; });
  pg.stderr.on("data", bytes => { errors += bytes; });
  return {
    send(query) { pg.stdin.write(`${query}\n`); },
    async waitFor(marker) {
      await waitFor(() => {
        assert.equal(pg.exitCode, null, `${name}: ${errors}`);
        return output.split("\n").includes(marker);
      }, `Did not receive ${marker} from ${name}: ${errors}`);
    },
  };
}

function removeFixture() {
  sql(`
    delete from facilities.inspection_checks where inspection_round_id='${round}';
    delete from facilities.inspection_rounds where id='${round}';
    delete from operations.tasks where id='${task}';
    delete from core.rooms where id='${room}';
  `);
}

try {
  sql(`
    insert into core.rooms(id,org_id,property_id,room_key,room_number,active)
      values ('${room}','${org}','${property}','concurrent-room',22,true);
    insert into operations.tasks(id,org_id,property_id,related_room_id,task_key,task_name,status,priority,active)
      values ('${task}','${org}','${property}','${room}','concurrent-target','Test target','in_progress','p0',true);
    insert into facilities.inspection_rounds(id,org_id,property_id,round_key,status)
      values ('${round}','${org}','${property}','concurrent-round','ready');
    insert into facilities.inspection_checks(id,org_id,property_id,inspection_round_id,room_id,target_task_id,
      check_key,required_for_round,required_for_target_close,result_status,requires_supervisor_review,
      supervisor_confirmed,auto_close_task,auto_close_parent_task,auto_close_event)
    select id,'${org}','${property}','${round}','${room}','${task}',check_key,true,true,
      'pending',false,false,true,false,false
    from (values ('${checks[0]}'::uuid,'p0-concurrent-a'), ('${checks[1]}'::uuid,'p0-concurrent-b')) c(id,check_key);
  `);
  const capture = (index) => `update facilities.inspection_checks set result_status='pass',
    evidence_ref='fixture/concurrent-${index}',responsible_name='Fixture operator' where id='${checks[index]}';`;
  const first = session("inspection_correction_a");
  const second = session("inspection_correction_b");
  first.send(`begin; ${capture(0)} select 'first_wrote';`);
  await first.waitFor("first_wrote");
  second.send(`begin; ${capture(1)} commit; select 'second_finished';`);
  await waitFor(() => sql(`
    select exists (
      select 1 from pg_stat_activity b, pg_stat_activity a
      where b.application_name='inspection_correction_b' and a.application_name='inspection_correction_a'
        and b.wait_event_type='Lock' and a.pid=any(pg_blocking_pids(b.pid))
    );`) === "t", "Concurrent capture did not wait for the first transaction");
  first.send("commit; select 'first_finished';");
  await first.waitFor("first_finished");
  await second.waitFor("second_finished");

  const state = JSON.parse(sql(`select jsonb_build_object(
    'passes',(select count(*) from facilities.inspection_checks where inspection_round_id='${round}' and result_status='pass'),
    'target',(select status from operations.tasks where id='${task}'),
    'round',(select status from facilities.inspection_rounds where id='${round}'),
    'gate',(select gate_status from operations.room_operational_gate where room_id='${room}'),
    'released',(select auto_release_allowed from operations.room_operational_gate where room_id='${room}')); `));
  assert.deepEqual(state, expectation === "serialized" ?
    { passes: 2, target: "done", round: "completed", gate: "HUMAN_QA_REQUIRED", released: false } :
    { passes: 2, target: "in_progress", round: "ready", gate: "BLOCKED", released: false });
  console.log(`PASS same-round concurrency (${expectation}): ${JSON.stringify(state)}`);
} finally {
  for (const pg of sessions) pg.kill();
  removeFixture();
}
