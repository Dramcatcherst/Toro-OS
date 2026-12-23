# TORO 9777 · R14 — sanitized recovery delta

Candidate only. This artifact is a minimal patch against the exact private V73/R75 baseline. It is not a replacement runtime or deployable bundle. Public source must never contain the private baseline, recipient identity hashes, owner configuration payload, tokens, credentials, or provider/account identifiers.

Preserved base Edge bundle SHA-256: `db84f9f2ddd647f1cb281314725e21c53748bd853a88ae03933363b5e3c5d415`.
Private baseline per-file SHA-256:
- index.js: `32e31f4014c04ea9db7af07da912c01c462a6dfc03cf9448855c9f426fff0452`
- director.sql: `bb32c2a9c639f80b06e8a5bf776c5ba5fe0a6b86bd5402dfbbdee440e201a8c3`

The exact implementation modifies only index.js/director.sql and adds the adapted shared Human Layer consumer module. Four scope/display placeholders intentionally remove private values from the published delta. **Do not apply the redacted patch as production code.** Recover those values exclusively from the already-approved private baseline/configuration; never commit the expanded patch to this public repository. Use the private delivery and validated hashes to rehydrate:

- `__PRIVATE_TORO_ORG_UUID__`: existing authorized org binding.
- `__PRIVATE_TORO_PROPERTY_UUID__`: existing authorized property binding.
- `__PRIVATE_TORO_PROFILE_FIELD__`: existing canonical Human Layer profile field identifier.
- `__PRIVATE_OWNER_DISPLAY_NAME__`: authorized display-name reference in existing runtime/config.

Replace placeholders in memory or an isolated private workspace; verify the reconstructed patch SHA-256 is **`db46f3f628e1a4e1703841aeb49badea53a078751990df3e761660e5dc7ed9d9`**. Apply ONLY to the two exact private base files with `git apply --check --unidiff-zero`, then `git apply --unidiff-zero`. The result was independently verified byte-for-byte against the tested integrated code, expected hashes:

- index.js: `c061c57da8d1d6e17fd717d744034ef750b910bc209cd443f6866d76185e2d2e`
- director.sql: `49df2b277ded21c190b44e42841320e4307c8cbd210a6d9da6669fbeb672e63c`
- human-layer-config.mjs: `f7c910c2b3dda1bd075083ac664b19a4bda323668850ec8d5955e3a438c5d416`

Offline evidence: 112/112 Node tests, 23 SQL scenarios, syntax check passed. Includes validated original R12 correction, strict type/probe authorization, acceptance receipt persistence/readback and no resend on ambiguous result; owner-claim-gated Human Layer canonical pointer/snapshot/hash validation and allowlisted presentation. The private test suite includes simulated inputs only. No production deployment, real messages, cost, new writer, expanded permissions, or changes to other channels. A runtime must still pass integrated acceptance and obtain specific deployment authorization. This delta does not activate TERE or other channel/user scope.

Existing baseline, unchanged source, private test artifacts and rollback remain in the canonical private checkpoint. Do not create a second runtime.
