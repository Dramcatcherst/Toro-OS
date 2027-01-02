# TORO — Kross First Live Read Acceptance Gate

**Status:** CURRENT EXECUTION GATE  
**Date:** 2026-09-24  
**Canonical task:** `kross_readonly_reservation_mirror_2026_09`  
**Authority:** Kross remains transactional truth  
**TORO mode:** read-only mirror only

## Objective

**Operating direction, 7 December 2026.** Apply the [current PMS mandate and recovery criteria](../product/TORO_BRAIN_GENERAL_PLAN.md#kross-lectura-asistida-comprobada-y-transporte-pendiente--29102026). Use the hotel’s existing authorized session when available, private Dropbox originals, import receipts and the scoped Supabase snapshot registry. Record property, domain, period, effective source date and coverage. The September correspondence and its draft below are historical. Provider requests, follow-up drafts, ticket reactivation and asking the owner to contact Kross are outside this workflow.

### Ensayar una revisión del respaldo en Supabase

Operaciones elige propiedad, período y dominio en el expediente privado. El operador autorizado usa desde la raíz del repositorio `psql -X -v ON_ERROR_STOP=1 -v VERBOSITY=terse`, con su conexión preconfigurada. Para capturar necesita los permisos existentes de lectura del origen y de inserción en la bóveda. Para recuperar, basta el acceso autorizado de lectura a la bóveda y la creación de tablas temporales. Nunca se comparte esa conexión con el Portal. En los ejemplos se sustituyen los marcadores en la sesión privada. El directorio del CSV debe existir y ser accesible solo al operador.

1. **Tomar el corte.** Cargar los identificadores de organización y propiedad verificados. El CSV contiene únicamente claves técnicas de dominio, recuentos, tamaños y huellas. Conservarlo con la fecha y el alcance de esta lectura. Un dominio sin filas o fuera de los campos que extrae el script queda sin cobertura en ese corte.

   ```text
   \set HISTFILE /dev/null
   \set org_id '<UUID de organización>'
   \set property_id '<UUID de propiedad>'
   \pset format csv
   \o /ruta/privada/captura.csv
   \i scripts/kross-recovery-capture.sql
   \o
   ```

2. **Sellar exactamente esa lectura.** Para una muestra, elegir en la consulta inferior las claves que figuran en el CSV. Omitir el filtro `WHERE` para sellar el conjunto completo devuelto por esa captura. Una revisión que reutiliza el mismo contenido conserva su SHA. Guardar por separado en el expediente el período observado y el comprobante de cada lectura.

   ```text
   CREATE TEMP TABLE capture_receipt (source_key text PRIMARY KEY, record_count integer, size_bytes bigint, sha256 text NOT NULL, inserted boolean);
   \copy capture_receipt FROM '/ruta/privada/captura.csv' WITH (FORMAT csv, HEADER true)
   SELECT jsonb_agg(jsonb_build_object('source_key',source_key,'sha256',sha256) ORDER BY source_key)::text AS expected_sources FROM capture_receipt WHERE source_key='booking/reservations' HAVING count(*)>0 \gset
   \i scripts/kross-recovery-seal.sql
   ```

   Confirmar que `manifest_entries` coincide con las claves seleccionadas y que `manifest_sha256` está presente. Un manifiesto ya almacenado puede devolver `newly_inserted=false`. Si una fuente carece de recuento, el sellado queda sin huella. Revisar el comprobante original sin sustituir un dato desconocido por cero. Para volver a comprobar un corte anterior se introduce la huella consignada en su comprobante.

   La verificación SQL exige que el número de entradas coincida con el recuento almacenado del manifiesto. Rechaza claves duplicadas, manifiestos anidados y recuentos ausentes o expresados como texto. El caso de prueba con archivos sintéticos se ejecuta en la base desechable del flujo TORO Core Portability SQL.

3. **Inspeccionar y restaurar en aislamiento.** Cargar la huella exacta del manifiesto. Esta consulta muestra solo su índice técnico. El script de verificación reconstruye en una tabla temporal, coteja el contenido y elimina la muestra al concluir la transacción.

   ```text
   \set manifest_sha256 '<SHA-256 del manifiesto privado>'
   SELECT e.key, e.kind, e.rows, e.bytes, e.source_as_of
   FROM private.kross_recovery_objects o
   CROSS JOIN LATERAL jsonb_to_recordset(convert_from(o.contents,'UTF8')::jsonb->'entries') AS e(key text, kind text, rows integer, bytes bigint, source_as_of timestamptz)
   WHERE o.property_id=:'property_id'::uuid AND o.source_key='manifest/verified-inputs-v1'
     AND o.digest_sha256=decode(:'manifest_sha256','hex') AND sha256(o.contents)=o.digest_sha256
   ORDER BY e.key;
   \i scripts/kross-recovery-verify.sql
   ```

4. **Aceptar la prueba.** Confirmar `verified=true`, la propiedad, las claves elegidas y el número esperado de entradas. En el expediente privado guardar la revisión del código, el manifiesto, el corte del origen y los agregados. Ante error, huella ausente o diferencia de identidad, el ensayo queda pendiente de investigación. Para demostrar paridad de negocio, comparar por separado en el ámbito autorizado las claves distintas y faltantes del dominio, las fechas y los totales pertinentes con el origen del mismo período. Comunicar solo cobertura y diferencias agregadas. La verificación de bytes de un original binario acredita su integridad; sus filas y totales se validan con el lector de su formato. Una referencia de Excel o sus filas transformadas no acreditan custodia del archivo original. Los datos de prueba permanecen fuera de las tablas operativas del hotel y de Kross.

### Comprobar archivos recuperados fuera de Supabase

Sistemas toma del expediente privado la propiedad y la huella del manifiesto. En una carpeta privada prepara los bytes exactos del manifiesto sellado y los archivos recuperados desde los originales autorizados. Para una proyección de Airtable o Dropbox debe conservar la revisión, los campos, el criterio de selección y el orden de la captura. Registra qué metadatos proceden del expediente y qué valores se volvieron a leer del original. Obtener el archivo de datos de la propia instancia sirve para comprobar su integridad interna. La independencia de la recuperación requiere evidencia del otro origen.

El siguiente comando funciona en el PC o en Cloud con Python 3, sin red. Repite el argumento `--object` por cada conjunto disponible.

```bash
python3 scripts/kross_verify_offline.py \
  --manifest /ruta/privada/manifiesto.json --sha256 "$HUELLA_DEL_EXPEDIENTE" \
  --property "$PROPIEDAD_DEL_EXPEDIENTE" \
  --object "$CLAVE_DEL_CONJUNTO" /ruta/privada/objeto-recuperado
```

El resultado muestra objetos verificados, total del manifiesto, filas recontadas y bytes. En originales binarios solo se acredita el contenido por tamaño y huella. Una muestra válida devuelve código 0 y señala los pendientes. Con `--complete`, la cobertura parcial devuelve 1. Una diferencia de identidad, tamaño, huella, recuento o archivo devuelve 2. Para acumular pruebas, unir las claves verificadas de la misma propiedad y la misma huella de manifiesto. Conservar los totales y el origen en el expediente privado. La ocupación y las ventas del turno requieren además un corte operativo fechado.

### Contar las reservas que aparecen en dos fuentes

Antes de usar dos proyecciones recuperadas en un informe, compara la propiedad, el período y la fecha real de cada corte. Con ambos archivos verificados, cuenta por separado filas, identificadores nativos presentes, identificadores distintos por fuente, identificadores compartidos y total de la unión. Conserva las filas que carecen de identidad como pendientes. Agrupa las habitaciones o líneas de una misma reserva según la unidad que necesita el informe. Para contar reservas utiliza la pareja propiedad e identificador nativo. Para medir ocupación hace falta también la unidad vendible y la noche correspondiente.

Para los identificadores compartidos compara entrada, salida, estado y canal. Registra cuántos pares son comparables y cuántos coinciden en cada campo. Una etiqueta de revisión describe el trabajo del equipo y puede coexistir con el estado de una estancia. El nombre del sistema de reservas por sí solo tampoco acredita el canal de venta. Conserva ambas etiquetas hasta que el catálogo o la lectura del PMS permitan traducirlas. El expediente privado guarda los recuentos, las definiciones pendientes y una referencia a las dos fuentes. Una nueva ejecución con el mismo manifiesto y selección reutiliza ese resultado.

### Ensayar el traslado a otro PMS

Elegir un corte privado de una propiedad y un proveedor. Exportar en CSV UTF-8, con esta cabecera y en este orden: `organization_id,property_id,source_system,source_id,check_in,check_out,source_status,source_channel,snapshot_utc`. El ID se conserva como texto, las fechas de estancia en ISO y la hora del corte en UTC. El archivo representa reservas individuales con inicio y salida informados. Separar las filas fuera de alcance y declarar el denominador. Obtener el SHA-256 desde la lectura autorizada de origen. Al paginar, repetir la medición del origen después de la última página.

```bash
python3 scripts/pms_reservation_roundtrip.py --csv /ruta/privada/reservas.csv \
  --sha256 "$HUELLA_DEL_ORIGEN" --organization "$ORGANIZACION" \
  --property "$PROPIEDAD" --provider "$PROVEEDOR"
```

El ensayo carga los datos en SQLite en memoria, comprueba la identidad por empresa, propiedad, proveedor e ID y relee los nueve campos. La segunda importación debe crear cero filas. La reexportación canónica usa comillas dobles en todos los campos, LF y orden binario por identificador. Si el original usa el mismo formato, las huellas también deben coincidir. Conservar los recuentos, las huellas y el alcance en el expediente privado. Este ensayo cubre la lista de reservas. Para aceptar un PMS de destino, comprobar también su importador autorizado, habitaciones por noche, cancelaciones, importes y monedas, depósitos y saldos y el plan de reversión. Las equivalencias de estado y canal precisan su propia evidencia.

### Elegir la fuente y conservar un export original

| Vía | Evidencia y uso | Qué comprobar en Dreamcatcher |
|---|---|---|
| Informe guardado por el hotel | Dropbox permite volver a leer filas de algunos informes y conservar su procedencia. Una proyección tiene su propia huella. | Vincular la propiedad, revisión, fechas, alcance y lectura. Registrar si la hora de origen es desconocida. Para custodiar el archivo Excel se necesitan sus bytes originales. |
| Sesión habitual del PMS | Kross Booking publica las funciones estadísticas del PMS y de Hotel Business. | Recepción comprueba con su cuenta asignada si puede descargar el informe. Registra la pantalla de propiedad, período, nombre del informe, revisión y hora de origen si existe. La ruta y el permiso concreto requieren comprobación en la cuenta. [PMS](https://www.krossbooking.com/es/caracteristicas/pms) · [Hotel Business](https://www.krossbooking.com/es/hotel-business) |
| Entrega periódica a una ubicación del hotel | La documentación pública de Hotel Business describe informes personalizables y envíos para trámites italianos específicos. | Antes de automatizar un informe del hotel, verificar que la cuenta ofrece esa entrega, el destino privado y un segundo archivo de la misma serie. Registrar la demora observada. [Hotel Business](https://www.krossbooking.com/es/hotel-business) |
| API o servicio de terceros | Los precios públicos cubren ofertas comerciales por unidad. Kross también publica un registro de socios. | No hay evidencia de precio, derechos, módulos o cobertura de API del hotel en esas páginas. El flujo aprobado usa los informes existentes sin contratar servicios ni compartir credenciales. [Precios](https://www.krossbooking.com/es/precio) · [Registro para socios](https://partner.krossbooking.com/) |

**Ingreso de archivos.** Operaciones verifica el archivo entero en la ubicación privada original, la propiedad y la revisión con quien lo extrajo. Para este ingreso se aceptan reportes nativos agregados de ocupación diaria o Business on the Book. El CSV debe ser UTF-8 y el XLSX debe tener una sola hoja de datos. Revisar también metadatos y contenido no visible. Los reportes de huéspedes individuales, cobros, instrumentos de pago, notas libres y los libros mixtos de Recepción requieren un circuito específico. Si el conector solo entrega texto transformado, mantenerlo como proyección. Un hash de bloques de Dropbox usa un cálculo distinto del SHA-256 directo de los bytes.

1. **Preparar el comprobante privado.** El operador calcula el SHA-256 de la descarga revisada, conserva el vínculo a su fuente y guarda este JSON en un directorio propio con permisos restringidos. Elegir `occupancy-daily` o `business-on-the-book`. Usar la misma etiqueta técnica de origen y revisión en los reintentos, con letras minúsculas, números, guion o guion bajo. La cobertura se refiere a las fechas operativas de la primera serie. Para una hora de origen desconocida se conserva `null`.

   ```json
   {
     "organization_id": "<UUID de la organización comprobada>",
     "property_id": "<UUID de la propiedad comprobada>",
     "report": "occupancy-daily",
     "origin_revision": "archivo-revision-001",
     "sha256": "<64 caracteres hexadecimales del archivo original revisado>",
     "period_start": "2026-01-01",
     "period_end": "2026-08-31",
     "source_as_of": null,
     "reviewed_native_aggregate": true
   }
   ```

2. **Inspeccionar, archivar y recuperar.** El operador usa Python 3.10+, el cliente `psql` con la conexión de servicio institucional preconfigurada y, para XLSX, `openpyxl==3.1.5`. La operación `inspect` funciona sin conexión. Verificar los recuentos antes de archivar. Estos comandos se ejecutan en el equipo autorizado que ya tiene el archivo.

   ```sh
   python scripts/kross_native_file.py inspect /privado/comprobante.json /privado/informe.xlsx
   python scripts/kross_native_file.py archive /privado/comprobante.json /privado/informe.xlsx
   python scripts/kross_native_file.py restore /privado/comprobante.json /privado/ensayo/informe.xlsx
   ```

3. **Sellar y comprobar.** `archive` registra los bytes y el comprobante en una sola transacción y devuelve las dos entradas `expected_sources`. Repetir la operación con el mismo origen y comparar ambas entradas. Para un manifiesto acumulado, agregar esas dos entradas a las claves y SHA del manifiesto anterior, conservando una sola revisión por clave en el nuevo corte. Usar los pasos de sellado y restauración anteriores. Confirmar el SHA de la copia recuperada y que `inspect` dé el mismo número de días y filas de totales. El destino de `restore` debe ser un archivo nuevo en un directorio privado. La baja de una extracción se realiza retirándola del siguiente manifiesto; la revisión anterior sigue disponible para recuperar.

### Historical checkpoint — optional-field quality integrated, 2026-10-24 UTC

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

**Next unit under the current mandate:** choose one existing hotel-held source and
an explicit period. Verify its scope, permitted use and dated original, then
use the existing import path for a reconciled read-only sample. If access or
coverage is insufficient, record the gap and its next internal checkpoint.
Acceptance of a live transport still requires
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

A fresh source alone does not authorize operational work. Keep the exact native reservation status and join allocations by native reservation ID; an allocation ID or a guest-registration marker is not a reservation status. Preserve canceled and checked-out rows as evidence without creating occupied-room work from them.

The breakfast-prefill candidate gate recognizes `confirmed`, `CONF`, `IN`, `Check-in` and `Confirmada (Lista para Check In)` after trimming surrounding whitespace and matching case. New/review, payment-only and unknown states remain visible as `BLOCKED_RESERVATION_STATUS`. In particular, `WAIT` and `PAY` retain their distinct source values. Extending eligibility requires a verified source mapping and consumer acceptance; status does not prove breakfast entitlement, physical occupancy, consumption or payment. The candidate view never posts these transactions.

Migration: `supabase/migrations/20261213041407_kross_breakfast_status_guard_r147.sql`.
Rollback: `supabase/drafts/20261213041407_kross_breakfast_status_guard_r147_rollback.sql`.
Both directions have definition guards. A registered migration proves the database change; reception and the operational consumer still require their own acceptance receipt.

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

Manual informational captures use the General Plan's stricter ceiling of 60 minutes. They remain dated, `source_is_live=false` evidence and do not enter the safe view merely because they were refreshed. The six-hour live-view ceiling does not override that manual-source rule or the consumer's acceptance gate.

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

### Portal arrivals consumer

The organization menu has no property selector. It requires one unambiguous
fresh, live-required, active arrivals/departures health record. Count only
verified live rows from the safe view for that same organization, property
and source cutoff within the 60-minute information window. Check both
timestamps. A breakfast feed, a new import time or a different hotel cannot
qualify arrivals. Empty, ambiguous, unavailable or older evidence keeps this
read blocked. Other menu reads remain independent. Readiness never releases
a room, accepts payment or confirms availability.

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

Historical sequence proposed on 23 September, retired on 7 December:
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

The sequence recorded on 24 September and retired on 7 December was:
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

### Room coverage before reconciliation

Run [the scoped read](../sql/TORO_KROSS_COBERTURA_HABITACIONES.sql) with the
authorized organization, property and hotel-local start date. It groups
unlinked Kross mirror rows by exact numeric match, multi-segment code, named
product or missing/ambiguous mapping. The historical exclusion is the literal
status Cancelada. Check other status vocabularies with the PMS before using
the result. A folio key alone does not prove any amount. One candidate still
requires confirmation. Never assign the first segment of a group, split a
payment by room or use an empty result as proof of complete coverage.
