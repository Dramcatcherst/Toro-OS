// No database credentials or arbitrary signing API. A fixed scope is bound at bootstrap.
import { load, hash, extend } from "./bridge.mjs";
const enc = new TextEncoder();
const hmac = (bytes, op) =>
  crypto.subtle.importKey(
    "raw",
    bytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    [op],
  );
let handle;
async function bootstrap({ secret, meta, pepper, source, scope }) {
  const key = await hmac(secret, "sign");
  secret.fill(0);
  const verify = await hmac(meta, "verify");
  const { runV3 } = await load(source, true);
  const build = hash(extend(source));
  const profile = async (subject, job) => {
    if (subject !== scope.subject) throw Error();
    const match = /^TORO perfil (horas|turnos|idea|error)(?: (.+))?$/u.exec(
      job.text,
    );
    if (!match) throw Error();
    const [, op, body = ""] = match;
    const cap = {
      horas: "attendance.hours_own",
      turnos: "schedule.view_own",
      idea: "feedback.idea",
      error: "feedback.bug",
    }[op];
    const write = cap.startsWith("feedback.");
    if (
      write !== Boolean(body) ||
      (write && !body.trim()) ||
      enc.encode(body).length > 4000
    )
      throw Error();
    const t = job.timestamp / 1000;
    const wire = JSON.stringify([
      "toro-9777-v3",
      scope.kid,
      job.hash,
      subject,
      scope.org,
      scope.prop,
      scope.actor,
      scope.actor,
      "whatsapp",
      cap,
      write ? "write" : "read",
      hash(body),
      t,
      t + 150,
      build,
    ]);
    const mac = Buffer.from(
      await crypto.subtle.sign("HMAC", key, enc.encode(wire)),
    );
    return { wire, mac, body };
  };
  return async ({ raw, signature }) => {
    if (
      typeof raw !== "string" ||
      raw.length > 32768 ||
      !/^sha256=[a-f0-9]{64}$/.test(signature) ||
      !(await crypto.subtle.verify(
        "HMAC",
        verify,
        Buffer.from(signature.slice(7), "hex"),
        enc.encode(raw),
      ))
    )
      throw Error();
    const event = JSON.parse(raw),
      entry = event.entry?.[0],
      change = entry?.changes?.[0],
      v = change?.value,
      m = v?.messages?.[0];
    if (
      event.object !== "whatsapp_business_account" ||
      event.entry.length !== 1 ||
      entry.id !== scope.account ||
      entry.changes.length !== 1 ||
      change.field !== "messages" ||
      v.messaging_product !== "whatsapp" ||
      v.metadata.phone_number_id !== scope.endpoint ||
      v.messages.length !== 1 ||
      m.type !== "text" ||
      m.context ||
      !/^\d{10}$/.test(m.timestamp) ||
      typeof m.text.body !== "string"
    )
      throw Error();
    const job = {
      to: m.from,
      messageId: m.id,
      hash: hash(m.id),
      timestamp: Number(m.timestamp) * 1000,
      text: m.text.body,
    };
    if (!job.text.startsWith("TORO perfil ")) throw Error();
    const result = await runV3(job, {
      profile,
      now: Date.now,
      pepper,
      build,
      quota: async () => true,
    });
    if (!result.wire) throw Error();
    return result;
  };
}
process.once("message", async (config) => {
  handle = await bootstrap(config);
  process.on("message", async (request) => {
    try {
      process.send(await handle(request));
    } catch {
      process.send({ denied: true });
    }
  });
  process.send({ ready: true });
});
