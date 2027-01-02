# TORO Comms — Mailbox Bindings V1

**Status:** DRAFT / subordinate to the TORO General Plan  
**Date:** 2026-09-28  
**Owner:** TORO Comms + SOBRESITO  
**Reference workspace:** Atrapasueños / Dreamcatcher

## Purpose

Give TORO one governed, auditable way to know which communication endpoints belong to an organization and how they are connected, without creating another inbox, another memory system, or another source of truth.

This contract exists to support:
- multi-mailbox Gmail/Workspace ingestion;
- WhatsApp/OpenClaw Same-Brain capability parity;
- source/provenance-aware search;
- actionable follow-ups;
- future draft/send workflows behind separate gates.

## Existing canonical components reused

Do not duplicate:
- `integrations.source_row_archive` — governed source metadata/evidence rows;
- `public.team_messages` + `public.team_message_read_states` — internal TORO team messaging;
- `operations.communication_followups` — actionable communication follow-up state;
- `operations.tasks` — canonical work;
- `operations.knowledge_items` — governed knowledge;
- TORO context / organization membership / role authorization;
- Gmail/provider mailbox itself — source authority for email.

The only missing primitive is a server-only binding registry that maps organization -> channel endpoint -> provider/auth/sync/capability state.

## Same-Brain rule

OpenClaw/WhatsApp, Portal, email and future channels consume the same TORO Brain.

`channel -> verified identity -> TORO context -> capability router -> authoritative source -> evidence/readback -> response/follow-up`

No channel may create:
- a parallel business memory;
- a parallel task/project store;
- a parallel approval model;
- a parallel connector fabric;
- its own unrestricted credentials.

## Owner-confirmed business addresses requiring inventory

1. `mailbox-004@example.invalid`
2. `mailbox-006@example.invalid`
3. `mailbox-005@example.invalid`
4. `mailbox-001@example.invalid`
5. `mailbox-002@example.invalid`
6. `mailbox-003@example.invalid`

Workspace Admin must classify each address before activation:
- user mailbox;
- alias;
- group;
- delegated/shared mailbox;
- routed address;
- other/unknown.

Do not assume six addresses = six independent users.

## Current evidence

As of 2026-09-28:
- ChatGPT Gmail connector is authenticated as `mailbox-001@example.invalid`;
- Supabase contains 6,128 governed Gmail metadata rows, all indexed under `source_base_id=admin-dreamcatcherhotel`;
- no complete multi-mailbox coverage exists;
- Google Drive now has two explicit connected identities: `mailbox-010@example.invalid` and `mailbox-001@example.invalid`;
- the hotel Drive identity has no Shared Drives visible;
- the hotel Drive root is scope-mixed: 39 visible root items, of which 35 are Aprende AI/Maufertoro/TORO-related by title, 3 are Dreamcatcher/Google-Admin related, and 1 is other; do not mass-move/delete;
- Google Admin Downloads contains migration report `Migration_Report_7s22reb7vl8o0_202608140404_File`;
- PR #142 Same-Brain internal-work intake is merged;
- PR #167 runtime evidence gate supersedes stale #151 and is merged;
- PR #168 Same-Brain/Codex alignment supersedes stale #143 and is merged;
- General Plan multi-mailbox + OpenClaw parity alignment is merged via PR #176.

## Observed mailbox activity snapshot — 2026-09-28

This is evidence from the currently connected Gmail corpus. It does **not** replace Workspace Admin classification.

- `mailbox-001@example.invalid`: directly connected Gmail profile; high current send/receive activity; verified Workspace administrator username.
- `mailbox-002@example.invalid`: high current send/receive activity and used as an outgoing From identity; exact type (user/alias/send-as/delegation) remains unverified.
- `mailbox-005@example.invalid`: current 2026 send/receive evidence exists and includes the LAFISE retention-certificate chain. Raw SMTP headers show SiteGround infrastructure in its outbound path, so do not assume the `@atrapasuenos.net` mailboxes are part of the Dreamcatcher Workspace.
- `mailbox-004@example.invalid`: limited but current 2026 evidence exists.
- `mailbox-006@example.invalid`: owner-confirmed address; current connected-corpus search is insufficient to classify the real endpoint.
- `mailbox-003@example.invalid`: no 2026 message evidence found in the currently connected corpus; classification remains unverified.
- `mailbox-007@example.invalid`: legacy Gmail remains a critical dependency; original messages Delivered-To this address are present through at least 2026-09-25, including GitHub/Vercel/Kross/Alegra-related traffic.

### Verified Workspace migration timeline

- **2026-08-14:** Google confirmed custom email for `dreamcatcherhotel.com`; Workspace administrator username `mailbox-001@example.invalid`; Business Starter.
- **2026-08-14:** Google Admin migration report records IMAP migration activity from `mailbox-002@example.invalid` folders into Gmail target `mailbox-007@example.invalid`.
- **2026-08-18:** Google emailed `mailbox-007@example.invalid` that `mailbox-001@example.invalid` requested authorization to connect that Gmail and transfer messages into `dreamcatcherhotel.com`.
- **2026-08-23:** Workspace trial/setup notices were sent to both the legacy Gmail and the new admin address.
- **2026-09-13:** Google sent Workspace welcome/setup guidance to `mailbox-001@example.invalid`.
- **Through at least 2026-09-25:** original messages delivered to the legacy Gmail remain present in the connected corpus.
- **Migration completion:** NOT PROVEN. No completion notice was recovered.

Do not retire the legacy Gmail or `mailbox-002@example.invalid` until Workspace Admin inventory, forwarding/import state, provider dependencies and migration completion are verified.

## Binding registry contract

Draft table: `integrations.communication_channel_bindings`.

It stores only governed connection metadata:
- organization/property;
- channel/provider;
- endpoint kind;
- normalized endpoint address;
- non-secret provider account reference;
- business role;
- authorization mode/status;
- capability flags;
- ingestion mode/status;
- non-secret sync/checkpoint metadata;
- health/freshness/error state;
- provenance/verification.

It MUST NOT store:
- passwords;
- OAuth access/refresh tokens;
- API keys;
- recovery codes;
- cookies;
- bank credentials;
- raw secret-bearing provider config.

A `credential_ref` may point to an approved server-side secret/vault object. It is a reference only.

## Security model

V1 is server-only:
- RLS enabled;
- `anon` has no grants;
- `authenticated` has no direct grants;
- only trusted server/service-role paths may read/write bindings;
- Portal/WhatsApp receives allowlisted status through server APIs, never raw binding rows or credential refs.

Later client-readable projections require a separate reviewed security-invoker view/RPC.

Authorization to use a binding comes from TORO context + capability/action policy, not merely from the existence of a row.

## Gmail/Workspace transport

Preferred production order:
1. Google Workspace Admin inventory: users, aliases, groups, delegation/routing, recovery/admin health.
2. Explicit OAuth or approved delegated/shared-mailbox connection for each real mailbox needed by TORO.
3. Read-only backfill of metadata with mailbox provenance and deterministic deduplication.
4. Gmail History / push notifications for incremental ingestion when authorized.
5. Classification -> follow-up/task/evidence promotion.
6. Draft support after read parity.
7. Send/reply/forward/delete/routing only after separate approval, idempotency, audit and rollback gates.

Domain-Wide Delegation is not a V1 shortcut. If ever needed, it requires a separate founder/security review.

## Data flow

For each email event:
1. binding resolves mailbox/org;
2. provider message/thread IDs are preserved;
3. minimal metadata enters governed intake/archive;
4. classifier resolves privacy + intent + domain + risk;
5. facts/tasks/follow-ups are promoted atomically when warranted;
6. body/attachments are read only when the task requires them;
7. original Gmail message remains authoritative evidence;
8. provenance remains sufficient to reopen the source message.

## OpenClaw/WhatsApp use

OpenClaw never receives mailbox passwords/tokens.

A verified owner request such as:
- “¿Qué necesita atención en todos los correos?”
- “Busca los reportes Evertec”
- “¿BAC respondió el caso?”
must route through TORO Comms, which queries only active/authorized bindings.

Responses must:
- separate mailbox/source;
- identify freshness;
- deduplicate threads;
- respect scope/privacy;
- surface actions/follow-ups;
- fail closed for unavailable or unauthorized sources.

## Initial proof sequence

### Proof A — Evertec / BCR
Target mailbox: `mailbox-004@example.invalid`.

Success:
- classify its Workspace endpoint type;
- establish authorized read transport;
- locate Evertec/BCR retention correspondence and attachments;
- backfill relevant metadata with mailbox provenance;
- link evidence to the existing tax/acquirer-retention work;
- query the result from TORO and WhatsApp/OpenClaw through the same governed path.

### Proof B — Finance mailboxes
- `mailbox-005@example.invalid`
- `mailbox-003@example.invalid`
- `mailbox-006@example.invalid`

Focus: bills, banks/processors, tax, vendors, obligations and reconciliation signals.

### Proof C — Guest/admin mailboxes
- `mailbox-001@example.invalid`
- `mailbox-002@example.invalid`

Focus: reservations, guests, channels, reviews, systems and administrative notices.

## Acceptance gates

Do not claim complete mail access until all apply:
1. every owner-confirmed business address classified;
2. real mailbox/alias/group relationships documented;
3. all required real mailboxes have authorized read transport;
4. historical backfill counts and deduplication verified;
5. incremental ingestion observed;
6. failures/staleness visible;
7. privacy/scope tests pass;
8. no secrets stored in TORO data;
9. follow-up/task promotion is idempotent;
10. OpenClaw can query cross-mailbox state through TORO with provenance;
11. unauthorized/private scope negative test passes;
12. reconnect/replay creates no duplicate work.

## Rollback

Because V1 binding data is metadata only:
- disabling a binding stops ingestion/use without deleting Gmail data;
- provider OAuth can be revoked externally;
- TORO archived metadata can remain as evidence according to retention policy;
- no provider mailbox content is deleted by rollback;
- no DNS/MX/routing changes are part of V1.

## Next execution

1. Reconnect the ChatGPT Google Drive/Workspace connector to the intended hotel Workspace identity.
2. Obtain read-only Workspace Admin inventory.
3. Classify the six owner-confirmed addresses.
4. Connect `mailbox-004@example.invalid` first and complete Evertec proof.
5. Validate the draft binding table in isolated/rollback SQL.
6. Prepare a reviewed production migration only after the inventory proves the required endpoint model.


## R06 — Unified Communications & Sources Master

Owner direction 2026-12-19: TORO Comms is the single logical intake, extraction, communication and routing capability across authorized channels and sources. MAIL MASTER X100 remains its mail specialization, preserving six prior commits, 408 verified assisted SQL writes, 2,746 mail census rows, 669 deep reads and seven recovered financial originals at the reported R05 cut. Reconcile with live evidence before claiming current counts. This is consolidation, not a new project, database, connector fabric, writer, scheduler or replacement of domain authority.

Scope includes Gmail/Outlook and legacy mailboxes; WhatsApp/OpenClaw, WeSpeak, internal team messaging; Instagram/Facebook/Messenger/TikTok and authorized social channels; Kross/Booking/Airbnb/Expedia/Agoda communications; official website/forms/booking engine; Dropbox/Drive/Notion and authorized files; Supabase/Airtable/Alegra; GitHub/Vercel/Linear and technical alerts; Calendar/Contacts; authorized institutional, supplier, API and public sources. Inventory and verify actual endpoints, owner, provider identity, grants, transport, extractor, coverage, cursor, health, cost, destination and consumer receipt. Listed scope is TARGET, not proof of connection. Coordinate existing Files/Knowledge/Source Master; reuse its source registry, original custody and extraction receipts rather than absorbing or duplicating its storage and work.

Reuse integrations.source_row_archive, source_asset_registry, mail_ingest_census, mail_ingest_checkpoints, public.team_messages/team_message_read_states, operations.communication_followups/tasks/knowledge_items and existing domain records where verified. The draft binding registry is not assumed deployed. Source originals remain authoritative; link native object identity, version, scope, conversation/case, extraction provenance and destination receipt. Relay notifications must resolve original conversations; provider message IDs do not alone identify a cross-channel case. Use one authorized writer per effect and one dispatch decision per intent, reconcile human responses across channels, preserve historical cursors, avoid duplicate tasks and financial effects.

Routing: TORO direction/decisions; FIONA finance and PayFlow; RICO operations/maintenance; TERE guests/reservations; SKY growth/revenue/media; LAIKA legal/people/patrimony; SOBRESITO infrastructure/QA; TORO Personal and authorized patrimonial scopes remain isolated. Kross, Alegra, fiscal authorities, provider originals and domain records retain authority. Each consumer receives minimal authorized data with source, version, purpose, status and acknowledgment. Portal consumes existing permission-filtered projections for unified conversations, source health, drafts, alerts, tasks, knowledge, exceptions and outcomes. Legacy portal excluded.

Pipeline: discover -> verify binding and scope -> acquire incrementally -> dedupe -> extract/classify -> resolve entity/case -> route candidate -> prepare response/action/notification -> authorized writer -> verify destination -> validated learning. Reuse X100 efficiency, learning and acceptance controls. Distinguish connector-session evidence from autonomous runtime acceptance. No automatic activation, sends, deletion, permission changes, deployment or incremental spend; canSend=false remains for mail preparation. R06 operational priority: correct SQL result parser, classify persisted pending IDs, reconcile financial originals, validate consumers and continue incremental coverage without repeating completed admissions.


## R07 — Shared capabilities and contextual access

Apply the global consolidation principle in General Plan commit 9a4175de244b7f95933fa6c8744fbbd23996899d. Communications and Growth/Marketing share canonical inbound/outbound channel capabilities, authorized contact/context references, content, follow-up and outcome metrics. Growth owns campaign strategy and commercial decisions; Comms owns endpoint identity, transport, dispatch reconciliation and delivery evidence; domain writers retain authority. A tool can appear in several Portal contexts without duplicating implementation, credentials, state or writers. Contextual access must preserve scope, role, purpose and approval gates. Apply the same reuse pattern to finance, operations, reservations, people, legal, patrimony, media and systems. Simplify navigation, not functional coverage. Measure parity and complexity before retiring redundant entry points. No activation, send, deployment, permission change or incremental spend.
