// Offline extension. Only transform the exact reviewed V166 module.
import { createHash } from "node:crypto";
export const base =
  "f4ca586c1231bc134e396d5d9f3623afc6f225f1968a622f825e6f55dd7e85ab";
export const hash = (s) => createHash("sha256").update(s).digest("hex");
export function extend(src, enabled = true) {
  if (hash(src) !== base) throw Error("unexpected V3 source");
  return src
    .replace(
      "const t=text.trim();",
      `const t=text.trim();
 if(/^\\/?toro\\s+perfil(?:\\s|$)/iu.test(t)) return {kind:'${enabled ? "profile" : "invalid"}'};`,
    )
    .replace(
      "const code=intent.kind",
      `if(intent.kind==='profile')return typeof deps.profile==='function'?deps.profile(subject,job):stop();
 const code=intent.kind`,
    );
}
export async function load(original, enabled) {
  if (hash(original) !== base) throw Error("source");
  const src = extend(original, enabled);
  return import(
    "data:text/javascript;base64," + Buffer.from(src).toString("base64")
  );
}
