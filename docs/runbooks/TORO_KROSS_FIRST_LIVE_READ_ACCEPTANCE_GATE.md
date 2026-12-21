# TORO — Kross First Live Read Acceptance Gate

**Status:** CURRENT EXECUTION GATE  
**Date:** 2026-09-24  
**Canonical task:** `kross_readonly_reservation_mirror_2026_09`  
**Authority:** Kross remains transactional truth  
**TORO mode:** read-only mirror only

## Objective

### Current checkpoint — written transport evidence, 2026-10-24 UTC

**Result: BLOCKED; documentary reconciliation only.** The existing hotel
mailbox, repository, hotel Drive and bounded Dropbox searches were checked.
No reviewed source establishes a provisioned read transport for TORO. This is
a bounded search result, not proof that no document exists anywhere.

| Gate | Written evidence found | Accepted state |
| --- | --- | --- |
| Method | Ticket `KB-305650/26`, 16/09: hotel requested API activation, documentation, terms and pricing. Provider reply 18/09: local provider contacted; case closed. | UNKNOWN: a request/closed ticket does not confirm API, webhook, export, endpoints, environment or provisioning. |
| Scope | The 24/09 follow-up requests read-only reservations/stays/arrivals and separates live rates/availability. It is still DRAFT, not a provider reply. | UNPROVEN: no confirmed read scopes, schema, identity/timestamp fields, limits or cancellation semantics. |
| Costs | Provider reply 17/09 asks whether costs are understood, without quoting an amount, currency, setup/recurring/per-call fee or accepted offer. | UNKNOWN: keep billing nullable; do not infer either free access or a confirmed billable product. |
| Authorization | The historical activation request is acknowledged; no reviewed provider message authorizes a defined read-only transport. The existing owner pause remains in force. | NOT GRANTED by this reconciliation: first-read approval stays false. |

**Source custody and exclusions:** the primary records are the existing ticket
messages dated 16, 17 and 18 September; the canonical 24/09 follow-up and
superseded 23/09 follow-up both retain DRAFT labels. The bounded SENT check did
not find a sent API follow-up. The sent Google Hotel Center and Santa Toro
messages concern other issues and do not supply API entitlement. No originals,
private mailbox identifiers, ticket action links or credentials are copied here.

Hotel Drive returned the 15/10 Kross-versus-Booking price audit, not a transport
agreement; exact-ticket search returned no document. Native Dropbox access was
recovered using the existing connection, without an account/permission change.
`Kross API` results were internal plans/audits or messaging material, not a
provider contract. Exact-ticket search returned no match. The Kross-named
folders were a Santa Toro invoice folder (outside this hotel read scope) and
official-media export candidates; neither establishes transport authorization.
The 29/09 execution mandate explicitly retains the paid Kross pause, but is
owner governance, not provider evidence. Dash was unavailable without a valid
license; the existing native Dropbox connection supplied the read instead.
No license was bought and no account or access setting was changed.

**Executed offline check:** the existing provider-evidence builder and intake
evaluator were run with only provider identity and ticket reference evidenced.
`readyForFirstAuthorizedRead=false`; reservation and rate/availability
preparation are false; billing remains null and first-read approval false.
Reported blockers: transport evidence, read-only confirmation, provider
authorization, source timestamp, stable reservation identity and unknown billing.
This check made zero provider/PMS calls and is not a live import or dry-run of
an official reservation payload. The evidence templates remain unchanged.

**Owner decision — API DEFERRED:** Mauricio explicitly deferred the Kross API.
This is an accepted scope decision, not a provisioning blocker to resolve.
Stop API-enablement searches and provider follow-ups. Do not send the drafts,
contact support, activate paid services, collect credentials/cookies/OTP or
change production. Historical evidence above remains provenance only.

**Active no-API lane:** use already-authorized official exports/artifacts and
read-only Supabase projections; historical imports never establish live truth.
No new connector, scheduler, grants or database writes are authorized.

**Executed no-API improvement — aggregate quality control:** the existing
Supabase mirror was queried read-only: 4,470 Kross rows, zero live rows,
two conflicts, 44 rows without room identity and zero current-safe rows.
The increase of 118 versus the prior 4,352-row cut is coverage only; this
inspection does not establish its ingestion method, completeness or freshness.
No guest identifiers or individual reservations were retrieved.

Reusable read-only check against the existing mirror (not a scheduled job):

```sql
select count(*) as total,
       count(*) filter (where source_is_live) as live,
       count(*) filter (where data_quality_status = 'conflict') as conflicts,
       count(*) filter (where room_id is null
         and nullif(trim(room_code_raw), '') is null) as missing_room,
       (select count(*) from operations.current_reservations_safe
         where source_system = 'Kross') as current_safe
from operations.reservations
where source_system = 'Kross';
```

**Next exact unit:** reconcile an already-authorized official export against
the existing mirror by scoped external identity, room mapping and source time,
using the existing offline adapter/dry-run. Do not reimport or promote rows
merely because an aggregate count increased. API work stays deferred.
Rollback removes only this documentary decision/control; no database state changed.

### Integrated optional-field code baseline — 2026-10-24 UTC

**Code state:** PR #373 was reviewed and squash-merged into protected `main`
as commit `0130000975a900cf937b8e7e863cd118984fdb03`. The exact candidate
`fa3a3457187a6312d7f8a1663ea2fca3e4294288` passed the required
`validate` job (Tests, Lint and Build), Vercel preview and the repository's
automated code review with no findings.

The active normalizer now fails closed when:
- a supplied adult or child count exceeds a supplied guest total, even if the
  other component is unknown;
- the sum of supplied components is outside the safe-integer range, even when
  the total is absent;
- a directly supplied breakfast entitlement is neither boolean nor unknown.

Missing values remain unknown; the code does not infer guest counts or breakfast.
Rollback is the single merge commit above. PR #315 is closed unmerged as a
historical, conflicted precursor; its branch and evidence remain available.

**Operational state:** integration of code is verified, but no live Kross
connection or production read has been executed. The canonical mirror remains
historical at the last verified cut: 4,352 rows, two conflicts, zero live rows
and zero current-safe rows. The paid API remains paused. No PMS, OTA, database,
reservation, rate, accounting, permission or scheduler write occurred.

**Remaining live-read requirements:** obtain written evidence for a supported Kross read method,
scope, fields, limits and billing; then complete the existing provider-evidence
packet and run one authorized read-only dry-run. Acceptance still requires
freshness, stable external identity, idempotent replay, reconciliation, RLS
proof for Reception, unauthorized-read denial, no PMS write and rollback
evidence. Do not create a second connector or revive PR #315.

Prove exactly one authorized Kross read cycle into TORO without writing back to the PMS.

This gate is intentionally smaller than "integrate all Kross."

The first pass proves:

`authorized Kross read -> minimal normalized reservation -> idempotent mirror -> safe current view -> Reception read -> evidence`

## Preconditions

All must be true before running:

- authorized Kross transport or official export/browser-derived artifact explicitly approved for this read use;
- no billable module/API activation unless separately authorized;
- organization/property scope resolved;
- source timestamp available;
- reservation external identity available;
- no full payment instrument data;
- no unnecessary notes/messages/documents/PII;
- rollback/failure path known;
- no PMS write endpoint/action in the run.

## Minimum fields

Required for a candidate reservation:
- external_reservation_id;
- property_id;
- reservation_key where available;
- room_id or room_code_raw where available;
- check_in;
- check_out;
- status;
- guest counts where available;
- channel where available;
- transactional_authority = Kross;
- read_only_mirror = true;
- source_is_live = true only when directly evidenced;
- snapshot_as_of;
- last_synced_at;
- source_hash;
- data_quality_status.

Optional and separately governed:
- breakfast entitlement;
- payment status / amount paid only when authorized.

## Identity / dedupe gate

PASS requires:
- no duplicate active mirror row for the same Kross external reservation + property;
- repeat of the same source payload is a no-op or updates the same canonical reservation;
- changed reservation updates the same canonical row;
- cancellation remains explicit status, not deletion;
- missing external identity is quarantined / rejected, not guessed;
- room/property mapping ambiguity does not auto-resolve silently.

## Time gate

PASS requires:
- snapshot_as_of is present;
- snapshot_as_of <= current time;
- last_synced_at is present;
- last_synced_at <= current time;
- both are within the accepted freshness window for current-state use;
- arrival/departure current-state target is <= 2 hours where practical;
- absolute general safe-view ceiling remains 6 hours.

A newly imported old snapshot is still old.

## Quality gate

A reservation may enter `operations.current_reservations_safe` only when:
- transactional_authority = Kross;
- read_only_mirror = true;
- source_is_live = true;
- data_quality_status = verified;
- required identity and dates exist;
- source and sync timestamps are not future;
- source and sync age <= 6 hours;
- checkout is operationally relevant.

`review`, `conflict` and `legacy` must not become current operational truth.

## Kross health gate

At least one relevant live-required source in:
- `integrations.kross_snapshot_health`

must evaluate:
- freshness_status = fresh;
- safe_for_current_state = true.

## Import-run evidence

The first real Kross cycle must create/identify a governed import run with:
- source_system = Kross;
- import_kind;
- source_as_of;
- source_reference;
- row_count;
- checksum where applicable;
- freshness SLA;
- status;
- validation summary;
- error count.

Staging batches must preserve:
- batch number;
- row count;
- validation state;
- errors/details.

## Single-run acceptance

PASS only if all are true:

1. a real authorized Kross import/run is evidenced;
2. run is read-only;
3. dedupe/idempotency passes;
4. no future timestamps pass;
5. unsafe quality states remain outside safe view;
6. `source_is_live` is based on evidence, not assumed;
7. at least one expected current reservation appears in `current_reservations_safe` when the hotel actually has an eligible current reservation;
8. absent eligible reservations is proven from Kross authority, not inferred from zero rows;
9. Reception can read the safe current projection under RLS;
10. no unauthorized user/role can read private reservation data;
11. no PMS write occurred;
12. rollback/recovery evidence exists.

## Product unlock after PASS

May promote:
- `guest.arrivals_departures` -> READ_ONLY.

Does **not** automatically promote:
- live price;
- live availability search;
- quote;
- booking creation/update/cancel;
- payment actions;
- WhatsApp sends;
- housekeeping execution;
- breakfast settlement.

Those remain separate workflow/source gates.

## Current status — 2026-09-23

- import infrastructure: PRESENT;
- Kross import runs: 0;
- reservation mirror rows: 33;
- source_is_live rows: 0;
- current_reservations_safe rows: 0;
- current snapshot quality: 31 review / 2 conflict;
- latest reservation snapshot: 2026-09-21 09:28:30.675+00;
- live-required Kross health: not current-safe;
- acceptance: **NOT PASSED**.

## Prohibitions

Do not:
- create a second Kross mirror;
- call snapshots "live" because they were recently imported;
- promote review/conflict data into current state;
- turn on billable Kross services implicitly;
- change prices, promotions, reservations or restrictions;
- copy unnecessary guest/private/payment data;
- use email notifications as reservation authority.


## Internal implementation readiness — 2026-09-23

Prepared in the canonical repo:
- transport-neutral reservation normalizer:
  - `src/features/kross/normalize-reservation.ts`;
- executable 12-check acceptance evaluator:
  - `src/features/kross/acceptance.ts`;
- CI coverage for both;
- Kross-specific scoped reservation identity guard in Supabase:
  - unique on `(org_id, property_id, external_reservation_id)` when `source_system='Kross'`;
- rollback source:
  - `supabase/drafts/rollback_kross_reservation_scope_identity_20260923.sql`.

Identity rule:
- Kross dedupe identity is `org_id + property_id + external_reservation_id`;
- `source_record_id` is secondary source evidence and new normalized rows namespace it by property;
- the current 33 legacy snapshots were checked and contain 33 distinct scoped external reservation identities.

Normalizer live-evidence rule:
`source_is_live=true` and `data_quality_status='verified'` only when the caller provides explicit evidence that:
- the transport was authorized;
- the read came directly from Kross authority;
- the transport is read-only;
- source/observed timestamps are valid and not future;
- source reference and checksum/hash exist.

This code does not know or invent vendor field names. A transport adapter must map the authorized Kross response/export into the transport-neutral candidate contract.

### Remaining blocker after internal preparation

Still required:
1. authorized real Kross transport/export/browser artifact;
2. exact transport-to-candidate mapping;
3. first real governed import run;
4. repeat/idempotency proof against that real payload;
5. Reception RLS proof on the resulting safe projection;
6. evidence that no PMS write occurred.

No credential, API entitlement or live browser/session is fabricated by this implementation.


## Provider-request status — 2026-09-23

Confirmed from Kross ticket **KB-305650/26**:
- Kross reported on 2026-09-18 that they had contacted Dreamcatcher's local provider and were waiting for that provider's response.
- No live read credential/transport, API documentation or pricing package has yet been evidenced in TORO.
- A detailed Dreamcatcher follow-up asking for read-only methods, documentation, scopes, legal terms and costs exists as a Gmail draft but has **not been sent**.

Operational next step before TORO can claim "waiting on provider only":
- authorized human sends/reopens the prepared Kross follow-up;
- then TORO monitors for provider/Kross response and validates the returned transport against this acceptance gate.

Do not:
- send the draft automatically;
- assume the local provider has approved access;
- infer API entitlement from the existence of the ticket;
- activate any billable Kross service without written approval.


## Transport adapter contract

Prepared in the canonical repo:
- `src/features/kross/transport-adapter.ts`.

Purpose:
- accept one authorized vendor payload/export row;
- apply a configuration-only field map;
- produce the transport-neutral `KrossReservationCandidate`;
- then pass that candidate into the existing reservation normalizer.

The adapter deliberately does **not** embed guessed Kross vendor field names.

Required mapping keys:
- external reservation identity;
- check-in;
- check-out;
- status.

Optional mappings:
- reservation key;
- room id / room code;
- total guests;
- adults;
- children;
- channel;
- breakfast included.

Rules:
- nested values may be addressed by dot-path configuration;
- missing required mapped values fail closed;
- invalid guest counts are not silently coerced;
- invalid booleans are surfaced as adapter issues;
- organization/property scope comes from TORO context/config, not from an untrusted vendor row;
- adapter output alone does not make a row live/verified;
- `source_is_live=true` remains controlled only by transport evidence in the normalizer.

First real transport acceptance sequence:

`official payload/export -> field-map config -> adapter -> normalizer -> mirror/import run -> safe view -> acceptance evaluator -> Reception read`

No separate reservation schema, mirror or ingestion universe should be created for a specific Kross transport.

## Internal dry-run executor

`src/features/kross/dry-run-executor.ts` is the prepared server-only execution seam for the same sequence. It is intentionally limited to an injected in-memory store and does not expose an endpoint, call Supabase, use credentials or call Kross/PMS.

The dry-run contract proves:

- official-shape payload -> configured field map -> existing adapter -> existing normalizer;
- scoped identity upsert on `org_id + property_id + external_reservation_id`;
- replay of the same `sourceReference + sourceHash` is a no-op;
- a new source hash updates the same identity rather than creating a second mirror row;
- cancellation is preserved as an explicit status and never represented as deletion;
- missing external identity is rejected before mirror creation;
- every result records `mode=dry_run`, `readOnly=true` and `pmsWriteCount=0`.

Dry-run evidence does not count as a real Kross `import_run`, does not enter `current_reservations_safe`, and cannot set `source_is_live=true`. A future real executor must be separately authorized and satisfy this runbook's provider, billing, RLS, rollback and no-PMS-write gates.

## Existing Website VNext adapter — reuse boundary

The separate `Dramcatcherst/dreamcatcher-website-vnext` repository already contains the prepared normalized Kross availability adapter (`docs/KROSS_READ_ADAPTER.md`, `src/lib/kross/client.ts`). Its contract is disabled/preview-only and is not duplicated in TORO.

The production status probe was rechecked on **2026-09-23**:

`GET https://dreamcatcherhotel.com/api/booking/status` -> HTTP 200, `{"status":"ok","publicHandoff":"available","availabilityRead":"unavailable"}`.

This confirms public handoff availability only; it does not prove live availability, a Kross transport, or a source-authority upgrade. TORO must reuse the Website VNext adapter when its own documented read gates activate.


## Transport intake gate — 2026-09-23

Before a provider/Kross response is converted into a first-read execution plan, TORO must complete:
- `data/kross_transport_intake_template_v1.json`;
- validate it with `src/features/kross/transport-intake.ts`.

The intake separates:
1. reservation/current-stay/arrival-departure read preparation;
2. live rate/availability read preparation.

These are not interchangeable.

Required before first authorized reservation read:
- named provider/transport;
- ticket/reference;
- written provider authorization;
- explicit read-only confirmation;
- source timestamp/freshness evidence;
- stable external reservation identity;
- official/documented field map;
- known billing status;
- documented fees when billable;
- explicit human approval for first read.

If any of those are missing, the first read remains blocked.

The template itself is not provider evidence and must never be used to set `source_is_live=true`.


## Public booking-engine handoff

Dreamcatcher's official public booking surface is:
- `https://dreamcatcherhotel.kross.travel/`.

Allowed interim use:
- open the official booking surface for a guest/reception user to confirm current dates, rates and availability themselves;
- present it as a safe next step when TORO cannot yet quote from structured live authority.

Not allowed:
- call the public booking page an API;
- scrape/rendered-page observations into `source_is_live=true`;
- infer internal arrivals/departures from public search output;
- copy public search results into TORO as transactional truth without a governed transport contract;
- claim a quote was produced by TORO merely because the user was handed off to Kross.

This handoff is a user-experience fallback, not a substitute for the Kross live-read acceptance gate.


## My TORO interim handoff — 2026-09-23

While `hospitality.quote` remains blocked, My TORO must reuse the existing canonical safe alternative:

- label: **Preparar búsqueda en Kross**;
- route: `/booking-assist`;
- final authority/handoff: Dreamcatcher's official Kross booking engine `https://dreamcatcherhotel.kross.travel/`.

The booking-assist flow may prepare non-authoritative search inputs such as dates and occupancy, then hand the user to Kross for current rates, availability and reservation completion.

UX copy must make clear:
- Kross confirms current dates/rates/availability;
- TORO is not producing the live quote;
- the handoff does not populate `source_is_live`;
- the handoff does not unlock arrivals/departures;
- no scraping or shadow reservation truth is created;
- no PMS write is made by TORO.

Do not create a second direct fallback when `capabilityAlternatives["hospitality.quote"]` already provides the governed booking-assist route.

When structured live rate/availability authority later passes its own gate, this fallback may be demoted or retained as a manual verification escape hatch.


## Provider status recheck — 2026-09-24

Latest verified status:
- no new Kross/provider reply after the 2026-09-18 ticket response;
- no API/token/webhook/documentation email found outside the ticket;
- correct follow-up draft remains unsent;
- superseded duplicate draft is marked not to send;
- public Kross booking handoff remains available through `/booking-assist`.

First live read remains **BLOCKED**.

The next external action is still:
1. authorized human sends/reopens the prepared follow-up;
2. provider/Kross returns written transport/billing/scope evidence;
3. TORO populates the transport intake from that evidence;
4. explicit first-read approval occurs only after costs/scopes are known;
5. one governed read runs through the existing adapter/normalizer/acceptance path.

Do not treat the public booking handoff as satisfying this gate.


## Provider evidence packet — 2026-09-24

Canonical evidence adapter:
- `src/features/kross/provider-evidence.ts`;
- template: `data/kross_provider_evidence_template_v1.json`.

Purpose:
- convert written Kross/provider evidence into the existing `KrossTransportIntake`;
- preserve an evidence reference for every sensitive positive or known claim;
- fail closed when evidence is absent;
- keep unknown billing as unknown;
- keep live rate/availability support false unless explicitly evidenced;
- keep provider authorization and read-only status false unless explicitly evidenced.

Expected path:

`provider response/document -> explicit claims + evidence references -> provider evidence packet -> evidence guard -> KrossTransportIntake -> existing intake evaluator -> explicit human approval -> first-read gate`

Rules:
- this adapter does not treat free-form email as truth automatically;
- every positive claim that could unlock a capability requires `evidenceReference`;
- populated documentation, scope and fee values require `evidenceReference`;
- unknown billing may never be converted silently to free/no-cost;
- `approvedForFirstRead=true` remains a separate explicit human authorization;
- the template itself is not provider evidence;
- the packet cannot set `source_is_live=true`;
- no API key, token, secret or raw credential belongs in GitHub.

This closes the translation gap after a provider response without weakening the existing acceptance gate.


## Follow-up draft hardening — 2026-09-24

Latest Gmail recheck:
- no new Kross/provider reply after the 2026-09-18 ticket response;
- canonical follow-up draft remains **UNSENT**;
- duplicate/superseded draft remains marked not to send.

The canonical draft was strengthened on 2026-09-24 to request, in one response:
- exact read-only transport for reservations/current stays/arrivals/departures;
- exact read-only transport for live rates/availability;
- whether those are separate products/scopes/fees;
- authentication method and read scopes;
- stable external reservation identifier for dedupe;
- source / last-modified timestamps needed for freshness;
- cancellation/update identity semantics;
- sample response/export schema or field list;
- refresh frequency / rate limits;
- prerequisites such as IP allow-listing/provider setup;
- applicable legal/data-processing terms;
- all setup/recurring/per-call/export charges.

The draft explicitly prohibits billable activation/config changes without written approval.

State:
- draft prepared: YES;
- draft sent: NO;
- Kross transport authorized: NO;
- first live read unlocked: NO.

No agent may treat the draft update as provider evidence or as authorization to execute a live read.
