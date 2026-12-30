# Pinned R03 native admission QA

Subordinate to the existing orchestration issue #116 and PR lanes #121, #391 and
#581. This is a synthetic integration fixture, not a production admission backend,
provider caller or permission grant. It preserves four of the prepared R03
package's source files byte for byte; `revisiones.json` fixes 31 public Git blobs.
The fifth, `postgres-qa.mjs`, has one explicit adaptation: read `to_jsonb(t)` for
the entire synthetic business task before admission and compare it after the
completed read and retry. This replaces the former timestamp-only assertion;
it detects field changes even when no `updated_at` trigger is installed.

The fixture combines the reviewed capability gate, planner, bounded worker and
native planned claim. The permit is independent and synthetic. PostgreSQL is real
only inside the existing dedicated, disposable CI service. The handler performs
one simulated read and cannot call inference or a provider. Assertions require one
claim, one verified/passed receipt, an exact readback, unchanged business task and
no extra receipt on retry. These results do not establish live provider admission,
business identity, RLS coverage, a financial writer or production acceptance.

## Inputs and execution

Use Node 24, Git, the local `pg@8.16.3` module and a dedicated PostgreSQL 17.6
service. The existing `control-plane-concurrency` job provides all of them. Its
additional step fetches four immutable commits, checks every blob and copies this
fixture to a fresh runner temporary directory. No generated candidate or test log
is written to the checkout. Git has read-only workflow permissions.

The fixture builder reconciles only its temporary selection. It retains both
worker test additions and the three Vitest paths from the original proposals.
It never modifies those PRs or merges their product changes into main. Updating a
pin requires a fresh source comparison and review; do not weaken blob assertions
or copy the generated partial tree over a branch.

`montar-qa.mjs` adds one case to a temporary copy of the pinned #581 PostgreSQL
suite. Both `TORO_SQL_TEST_ISOLATED_POSTGRES=1` and
`TORO_R3_DISPOSABLE_CLUSTER=YES` are required. The native suite hardcodes
`127.0.0.1`; only its local port and fixture credentials are configurable. It does
not consume a production database URL. Use no shared database or tunnel. The
suite creates a random database, reuses cluster-local QA roles if present, then
drops its database. The CI job discards the whole service at termination.

The filtered run must execute `TORO R3 synthetic admission and one PostgreSQL
receipt`. `assert-native-pass.mjs` rejects missing, skipped, cancelled, failed or
unmatched cases and requires exactly one passing new canary. A green historical
suite or the earlier 40 memory tests is not this result. The original native suite
still runs unchanged in the preceding CI step.

## Review and reversal

Keep the original exact revisions, source checks and local preflight evidence in
the existing issue/PR. CI execution, independent review and production acceptance
remain different states. No migration, Supabase call, permission change, scheduler,
new service or paid API is introduced. To reverse the CI integration, remove its
one step and this fixture directory; there are no production data to restore.
