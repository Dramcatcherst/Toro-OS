# Dreamcatcher Financial Control Center v1

**Estado:** contrato financiero subordinado al único Plan General; diseño integral actualizado el 11/12/2026, Costa Rica. Auditoría acotada y diseño, sin acreditar sincronización, cierre contable ni runtime financiero nuevo.

**Antecedentes:** línea base original del 30/09/2026 y relectura del 20/10/2026; las cifras y recuentos históricos conservan su propio corte y no describen el estado actual.

**Responsable funcional:** TORO Finance / FIONA; SOBRESITO conduce integración y producto; Revenue y Operaciones verifican sus hechos.

This is the single general page for the ongoing financial analysis. It summarizes current truth, model rules, data quality, pending decisions and next actions. Detailed contracts remain subordinate and must not become parallel financial plans.

La [sección 15](#15-dinero-integral--contrato-de-diseño-del-11-de-diciembre-de-2026) define la estrategia vigente de evolución y el siguiente resultado verificable. Las secciones 1–14 conservan metodología y antecedentes; cualquier etiqueta histórica «current» o cálculo debe releerse contra su fuente antes de usarse. El estado privado, los importes nuevos y los recibos permanecen en el expediente financiero existente. Este documento no amplía permisos, presupuesto ni facultades contables.

## 1. North star

Improve sustainable profit and cash generation while protecting guest experience, revenue, asset life and operational resilience.

Primary management metrics:
- contribution per occupied room-night;
- cash break-even;
- operating break-even;
- sustainable break-even;
- break-even occupancy;
- net ADR by channel;
- room-level cash/sustainable floors;
- monthly realized profit;
- verified savings realized.

Occupancy alone is not success.

## 2. Canonical calculation engine

Supabase parameter contract:
- `operations.knowledge_items.finance_room_unit_economics_engine_v1`
- effective from 2026-09-30;
- parameters are effective-dated and versioned;
- historical calculations must preserve the parameters valid at the time.

Core calculation:

**Precisión semántica para nuevas implementaciones:** el esquema histórico siguiente sirve para sensibilidad comercial, no para reconocer ingresos a partir del efectivo recibido. No descontar dos veces una rebaja ya incluida en el precio cobrado. La sección 15 separa servicio devengado, precio antes/después de descuento, impuestos, factura, cobro y liquidación; la fórmula aplicada debe identificar cuál de esos hechos usa.

```text
Gross guest payment
- pass-through taxes
- discounts
= net hotel revenue

Net hotel revenue
- channel/payment/acquisition cost
- turnover cost per stay
- occupied-night cost
- guest-driven cost
- breakfast/package cost
= contribution

Contribution
- allocated fixed operating cost
= operating result

Operating result
- replacement reserve
= sustainable result
```

Required floors:
- CASH FLOOR
- CONTRIBUTION FLOOR
- OPERATING BREAK-EVEN
- SUSTAINABLE FLOOR
- TARGET PRICE

Every output must identify:
- source;
- effective date;
- freshness;
- actual / inferred / estimated;
- formula version.

## 3. Historical accounting baseline — Alegra Jan–Sep 2026 (captured 2026-09-30)

Cost center: DREAMCATCHER.

**HISTORICAL SNAPSHOT — DO NOT TREAT AS CURRENT:** Amounts below preserve the original September extraction for reproducibility. Alegra's later read of the same January–September range yields different results. The latest values are kept in authorized/private financial reporting, not replicated in this public repository.

- Sales: CRC 265,585,084.46
- Operating expenses: CRC 199,724,118.69
- Operating profit: CRC 65,860,965.77
- Profit before tax: CRC 66,322,827.69
- Tax expense: CRC 21,744,372.38
- Net income: CRC 44,578,455.31

Historical provisional accounting break-even zone (recompute before using):
- approximately CRC 20.0M–21.5M monthly revenue depending on variable/fixed treatment.

**Not yet a pricing floor.**

### Source-validity gate discovered 2026-10-20 (E02/E29/E31)

**OBSERVED:** A read-only Alegra Profit & Loss report for cost center **DREAMCATCHER (ID 1)** and the *same* 2026-01-01–2026-09-30 period no longer matches the historical totals in the preceding snapshot. The difference affects operating expenses, tax and net profit. This is **accounting-baseline drift**, not proof of a new cash loss, fraud, a supplier overcharge, or a room-pricing problem. The document's historical numbers remain untouched for audit; newer monetary values stay in private, authorized reporting. The fiscal and bank reconciliation status is **UNVERIFIED**.

**Reproduction (read only):**

1. Query the **native** Alegra P&L, costCenterId=1, `from=2026-01-01`, `to=2026-09-30`, `includeComparativeAnalysis=false`, `forceSummary=true`, and `decimalPrecision=2`; preserve the execution timestamp, report parameters, source and exact account/period scope.
2. Extract **root** `Ventas` and the section `Total` lines, plus utility rows `Utilidad operativa`, `Utilidad antes de impuestos` and `Utilidad neta`. Do **not** add parent and child account balances together or treat period snapshots as transactions.
3. Compare like-for-like accounting slices and identify **which account/document revisions** explain the divergence; inspect journal/bill IDs and dates, late postings, reallocations, credits, reversals and cost-center attribution with original evidence. The report alone does not identify cause.
4. If differences remain, keep `FINANCE_BASELINE_RECONCILE` and do not recalculate price floors or claim a new savings figure. Close only with entry-level support, a reproducible updated balance, finance review and a versioned receipt in the **existing** finance-control record.

**October 2026:** A 2026-10-01–2026-10-20 P&L can be queried, but it is an **open, partial period**. At this cut the OTA-commission category contains no recorded charge. Do not interpret that as zero acquisition cost, a complete monthly profit/loss, evidence of cash on hand or a valid hotel occupancy trend. The prior month and YTD comparisons must use matched accrual/closing states and source timing.

**Next action:** TORO Finance/FIONA and the existing Alegra/PayFlow reconciliation lane own this case; Kross remains the commercial authority for actual room nights. Proposals to change inventory, rates, taxes, posts or accounts require their own approvals; do not create a second reconciliation job, database or scheduler.

## 4. Data-quality / reconciliation flags

### Revenue
Alegra surfaces disagree:
- DREAMCATCHER P&L sales: CRC 265.585M
- unfiltered P&L sales: CRC 265.651M
- general sales report before tax: CRC 273.350M

Status: **RECONCILE**.

### Kross reservations
Current Supabase mirror:
- 33 reservations;
- latest snapshot 2026-09-21 09:28 UTC;
- source rows not live.

Status: **STALE / HISTORICAL REFERENCE ONLY**.

### Breakfast
- 9 reservations marked included;
- 4 marked not included;
- 20 unknown;
- 82 included breakfast units represented in detailed meal-plan history;
- 4 extra units;
- no confirmed served/payment evidence in current normalized table;
- `operations.breakfast_orders` = 0 rows.

Status: **DATA GAP**.

### Property/cost-center contamination candidate
Within DREAMCATCHER P&L, Jan–Sep 2026 explicitly named lines include:

**Santa Toro**
- repairs: CRC 1,791,925.81
- dotation: CRC 543,108.00
- electricity: CRC 217,625.00
- water: CRC 269,324.00
- internet: CRC 164,194.00
- subtotal: **CRC 2,986,176.81**

**Diex**
- electricity: CRC 1,606,870.00
- water: CRC 3,337,971.36
- municipal taxes: CRC 1,622,043.00
- subtotal: **CRC 6,566,884.36**

Total explicitly flagged: **CRC 9,553,061.17**.

Status: **RECLASSIFY / VERIFY BENEFITING ENTITY**.

Do not remove these from accounting automatically. Determine whether they belong to Dreamcatcher, another entity/property, shared overhead or a project, then allocate correctly.

### Validación reciente 20/10/2026 — Kross y alertas financieras (no reemplaza cierres históricos)

El corte histórico de 33 filas fechado en septiembre se conserva arriba por trazabilidad, pero **no describe la cobertura actual de la tabla**. Lectura agregada de Supabase `abtyrbqlqbsastmridzp` realizada el 20/10/2026: `operations.reservations` tenía **4.352 filas Kross**, con 4.352 claves compuestas `org_id+property_id+external_reservation_id` distintas, 4.350 clasificadas `review`, 2 `conflict`, 44 sin identidad de habitación y 26 sin canal. `source_is_live=true`: **0**; `operations.current_reservations_safe`: **0**. `integrations.import_runs` registró la carga de 4.352 filas, que no equivale a disponibilidad/precio/ocupación vigentes ni garantiza paridad histórica. El responsable del carril Kross [PR #315](https://github.com/Dramcatcherst/Toro-OS/pull/315) conserva reconciliación, deduplicación, prueba de transportes y tratamiento de conflictos; la API paga permanece pausada. No volver a importar los mismos archivos simplemente por este reporte.

**Riesgo de falsas urgencias:** el lote `finance.invoices` mostró **27 registros** con fechas anteriores al 20/10 y estados diferentes de deuda exigible: 13 `unknown`, 10 `payment_reported`, 2 `duplicate_billing_dispute_unresolved` y 2 `no_payment_due_extranet_verified_2026_09_29`. La cifra **no son 27 impagos, 27 pagos ni 27 casos nuevos**; son candidatos a clasificación errónea por fecha. La corrección versionada en el carril de [PR #342](https://github.com/Dramcatcherst/Toro-OS/pull/342) distingue el total de la factura del saldo deudor y evita usar la fecha pasada como prueba suficiente de mora: `due/unpaid/overdue` explícito vencido conserva criticidad; aviso `unknown/reported/processing/disputed` conserva revisión sin convertirse en deuda confirmada; `paid/credited/no_payment_due_*verified` no genera alerta de impago. El pago registrado aún exige contraste con banco/factura/cuenta y no cierra obligación por implicación. Consultar el CI y el estado de merge de la PR antes de declarar el arreglo incorporado o publicado.

**Próximo trabajo ejecutable:** reutilizar el mismo FIN/PayFlow y los recibos existentes para (1) verificar documentos prioritarios sin declarar mora a partir del bruto o la fecha; (2) reconciliar discrepancia de ventas Alegra y asignación por entidad/costo; (3) recuperar una fuente Kross vigente y los márgenes por habitación/canal antes de optimizar precios. Para cada oportunidad reportar `HECHO / POR VERIFICAR / NO_MEDIDO`, fuente, período, moneda, decisión, siguiente responsable y beneficio marginal solo si se observa. Ningún asiento, pago, cancelación de proveedor o promoción queda autorizado aquí.

### Obligation urgency guard — 2026-10-20 (E29/E30/E36)

**OBSERVED, read-only:** Nine active `operations.obligations` records classified `needs_verification` also carry a `next_due_date` before 20 October 2026. Two have explicit critical-source signals; seven do not. These are historical-status counts, **not nine verified unpaid debts**. An old date can be a forecast, pending bank match, an administrative control date or an unresolved obligation; the source must distinguish them.

The existing Owner Attention classifier is being hardened in [PR #346](https://github.com/Dramcatcherst/Toro-OS/pull/346): if `status=needs_verification`, a past date alone yields **HIGH / verification required**. Preserve **CRITICAL** when source evidence explicitly signals failed/declined payment, suspension/restriction or provider-confirmed overdue, or when an active obligation has a genuinely elapsed payment due date. The display continues to identify invoice **total** versus outstanding balance. This code change does not certify the source's correctness, pay anything, send an alert or reconcile bank evidence; read back CI and merger state before declaring the fix in `main`.

**NEXT:** the existing TORO Finance/FIONA / PayFlow lane reviews source notices, bank match and current billing periods, then closes cases only with evidence and approval. Do not rewrite the original due date or `verification_status` to make alerts disappear. No new ledger, scheduler, role, phone channel or invoice writer.

## 5. Preliminary management classification

| Cost line | Current management treatment |
|---|---|
| OTA commissions | VARIABLE_PER_SALE |
| Travel-agency commissions | VARIABLE_PER_SALE |
| Card/bank processing | VARIABLE_PER_SALE or MIXED_FINANCIAL after detail |
| Electricity | MIXED: BASE + OCCUPANCY |
| Water | MIXED: BASE + OCCUPANCY |
| Internet | FIXED_OPERATING |
| Software | FIXED_OPERATING unless transaction-based |
| Cleaning products | MIXED: COMMON_AREA + OCCUPANCY |
| Housekeeping payroll | STEP_FIXED |
| Reception payroll | FIXED / STEP_FIXED |
| Maintenance payroll | FIXED / STEP_FIXED |
| Breakfast supplier/food | VARIABLE_PER_GUEST / PACKAGE after reconciliation |
| Room dotation | REPLACEMENT_RESERVE / CAPEX review |
| Repairs | OPERATING_MAINTENANCE vs CAPEX / OTHER PROPERTY review |
| Vehicle repairs | FLEET / NON_ROOM; allocate only if hotel-operating use |
| Income tax | TAX — excluded from room cash floor |
| Loan principal | FINANCING — excluded from room operating cost |
| Interest | FINANCING — separate owner/full-economics layer |
| Owner/shareholder distributions | OWNER_NON_OPERATING |
| Municipal/property statutory cost | FIXED/TAX by benefiting property |

## 6. Breakfast commercial parameter

Owner-confirmed current retail reference:
- USD 15 per person.
- nominal 2-person breakfast value = USD 30.

This is a reference, not yet a proven required room-rate uplift.

Final rule will use:
```text
actual package uplift
- actual marginal breakfast cost
- incremental OTA/card cost
= incremental breakfast contribution
```

## 7. Room workload

Existing table:
- `operations.room_workload_profiles`
- 20 room profiles;
- turnover/stayover weights exist;
- current status: provisional;
- based on room features, capacity and kitchens;
- not yet calibrated to real cleaning minutes.

Use weights for sensitivity/allocation only until actual cleaning-time evidence exists.

## 8. Continuous update architecture

The model must update when any of the following changes:
- supplier price;
- OTA commission;
- card fee;
- tax rate;
- breakfast price/cost;
- payroll;
- utility month;
- room workload;
- room inventory/configuration;
- rate plan;
- package inclusion;
- monthly close.

New parameter values receive:
- effective_from;
- effective_to where superseded;
- source;
- verification state.

Never overwrite history.

## 9. Current priorities

### P0 — Accounting truth
1. reconcile sales-report discrepancy;
2. classify Santa Toro / Diex lines;
3. separate capex/expansion from operating expenses;
4. separate owner/personal/non-operating items;
5. map recurring bank/card charges;
6. reconcile invoice/comprobante coverage into Alegra.

### P0 — Unit economics
7. obtain fresh reservation/room-night data;
8. calculate room-level ADR/occupancy/channel mix;
9. calibrate housekeeping/laundry actual cost;
10. reconcile breakfast actual cost and consumption;
11. identify true card/OTA fees.

### P1 — Savings
12. top controllable expenses;
13. subscription audit;
14. supplier renegotiation candidates;
15. utilities base-load review;
16. maintenance recurring-failure review;
17. staffing productivity by occupancy band.

### P1 — Revenue
18. direct-vs-OTA net contribution;
19. rate-floor simulator;
20. breakfast package profitability;
21. promotion/discount maximum safe limits;
22. room-level target price.

## 10. Change-day gate

Future milestone:
**FINANCIAL OPTIMIZATION CHANGE DAY**

No broad coordinated pricing/cost changes until:
- major sources are reconciled;
- expected impact is quantified;
- dependencies/guest impact are reviewed;
- each change has owner + rollback + verification.

## 11. Related canonical contracts

- `docs/product/TORO_BRAIN_GENERAL_PLAN.md`
- `docs/product/DREAMCATCHER_FINANCIAL_DEEP_DIVE_MASTER_PLAN_V1.md`
- `docs/product/DREAMCATCHER_BREAKFAST_ECONOMICS_MASTER_PLAN_V1.md`
- `docs/product/TORO_FINANCE_EXPENSE_EVIDENCE_POLICY_V1.md`



## 12. New findings — cost classification wave 1

### Bank / payment fees
Alegra category `Comisiones bancarias` Jan–Sep 2026:
- total: **CRC 6,233,776.15**
- 515 ledger entries;
- 100% recorded as `transactionOut`;
- BAC: CRC 5,333,291.29;
- Lafise: CRC 610,235.41;
- BCR: CRC 265,966.25;
- BN: CRC 12,708.60;
- PayPal: CRC 4,929.60;
- other: CRC 6,645.00.

This equals approximately **2.35% of DREAMCATCHER P&L sales** for the period.

Interpretation:
- strong candidate for payment-processing / merchant-acquiring variable cost;
- not yet proven entirely variable;
- reconcile against dataphone/card processor settlements before promoting to `VARIABLE_PER_SALE`.

### Ferretería / project-spend candidate
Alegra category `Ferreteria`:
- total Jan–Sep: **CRC 8,301,475.72**
- 95 entries;
- Jan–Apr spend: **CRC 6,876,157.92**
- Jan–Apr share: **82.83%**.

Largest suppliers:
- Fercosta: CRC 2,838,328.86
- EPA: CRC 1,945,295.00
- Importadora Solis CR: CRC 855,609.86
- Carbone: CRC 839,580.85
- Construplaza: CRC 399,548.00
- Novex: CRC 387,815.00

Interpretation:
- high-priority **CAPEX / expansion / major-maintenance split**;
- transaction/project purpose must be verified before removing any amount from operating expenses.

### Software / subscriptions
Alegra software category reviewed:
- total ledger review: **CRC 3,292,517.10**
- 89 entries.

Largest vendors:
- Simple Booking: CRC 1,238,800
- WeSpeak: CRC 795,880
- OpenAI: CRC 487,558.01
- Alegra: CRC 269,225
- bizee.com: CRC 148,103
- Dropbox: CRC 72,008.12
- Perplexity: CRC 52,273.50
- Airtable: CRC 49,440
- Spotify: CRC 49,158.27
- Quovis: CRC 46,375.20
- Trysoro: CRC 35,802
- Manus AI: CRC 20,000
- Vercel: CRC 18,394
- MyClaw AI: CRC 9,500

Action:
- no automatic cancellations;
- audit purpose, active use, overlap, owner, annual-vs-monthly plan and dependency/rollback;
- quantify realized monthly savings only after verified cancellation/downgrade.

### Analytical classification registry
Supabase:
- `operations.knowledge_items/dreamcatcher_cost_classification_2026_ytd_v1`

This registry is analytical only. It does **not** rewrite Alegra categories.



## 13. New findings — maintenance and labor wave

### Maintenance / repairs split

Alegra `Reparaciones` total Jan–Sep 2026: **CRC 17,594,860.19**.

Amounts requiring extraordinary/scope review:
- Ferretería: **CRC 8,301,475.72**
- Vehicle repairs: **CRC 4,899,531.56**
- Santa Toro repairs: **CRC 1,791,925.81**
- Total under review: **CRC 14,992,933.09**
- Share of repair category: **85.21%**

Residual recurring-property candidate:
- Reparaciones varias: **CRC 1,591,605.00**
- Artículos de piscina: **CRC 1,010,322.10**
- Residual: **CRC 2,601,927.10**

Interpretation:
- the accounting repair category is not a clean proxy for recurring room-maintenance cost;
- vehicle, other-property, CAPEX/expansion and ordinary maintenance must remain separate;
- no amount is removed from Alegra merely because it is under analytical review.

Sensitivity only:
if all CRC 14.99M under review were ultimately proven outside recurring Dreamcatcher operating cost, the commission-only monthly break-even diagnostic would move from about **CRC 21.48M to CRC 19.66M**. This is not an approved reclassification or pricing floor.

### Labor structure

Alegra Jan–Sep 2026:
- total personnel expense: **CRC 65,953,460.46** = **24.83% of sales**
- salaries/wages: **CRC 64,651,470.46**
- administrative payroll: **CRC 20,262,901.46** = **7.63% of sales**
- reception payroll: **CRC 9,953,438.00** = **3.75%**
- maintenance payroll: **CRC 11,020,318.00** = **4.15%**
- housekeeping payroll: **CRC 14,102,196.00** = **5.31%**
- reception + maintenance + housekeeping: **CRC 35,075,952.00** = **13.21%**
- CCSS: **CRC 5,985,933.00** = **2.25%**

Monthly averages:
- administration: ~CRC 2.25M
- reception: ~CRC 1.11M
- maintenance: ~CRC 1.22M
- housekeeping: ~CRC 1.57M

Model rule:
- **cash break-even** uses actual unavoidable payroll cash outflow;
- **economic break-even** also reflects required management labor / reasonable replacement-value compensation;
- owner/family compensation is not automatically excluded merely because of ownership relationship;
- housekeeping/reception/maintenance are modeled as fixed/step-fixed by occupancy bands, not simple linear room-night costs.

Next labor gate:
- map staffing by month against occupancy;
- isolate expansion/project labor;
- identify overtime/extra shifts;
- establish occupancy thresholds where extra staffing is actually needed;
- calibrate housekeeping workload weights to real cleaning minutes.



## 14. Scenarios — Current / Clean / Target

Supabase analytical contract:
- `operations.knowledge_items/dreamcatcher_break_even_scenarios_2026_ytd_v1`

### CURRENT — provisional accounting diagnostic

- monthly fixed/semi-fixed proxy: **CRC 19.59M**
- contribution ratio after recorded sales commissions: **91.18%**
- provisional monthly break-even revenue: **CRC 21.48M**

This is the current diagnostic baseline, not a rate floor.

### CLEAN — sensitivity only

Candidate amounts already identified for verification:
- explicit other-property lines (Santa Toro + Diex): **CRC 9.553M**
- Ferretería CAPEX/project candidate: **CRC 8.301M**
- vehicle repairs / fleet candidate: **CRC 4.900M**
- unique candidate total: **CRC 22.754M** across Jan–Sep.

If all of these are ultimately proven outside recurring Dreamcatcher operating cost:
- clean fixed/semi-fixed proxy: ~**CRC 17.06M/month**
- break-even if bank fees remain fixed: ~**CRC 18.71M/month**
- break-even if bank fees are confirmed variable payment-processing cost: ~**CRC 19.21M/month**

The range differs because moving payment-processing fees from fixed to variable lowers the fixed-cost base but also lowers the contribution ratio.

### TARGET — hypothetical planning scenarios

Using the CLEAN sensitivity as a base and treating payment processing as variable, additional controllable fixed-cost reductions would imply approximately:

| Scenario | Additional controllable fixed-cost reduction | Monthly break-even |
|---|---:|---:|
| TARGET 5 | 5% | ~CRC 18.25M |
| TARGET 10 | 10% | ~CRC 17.29M |
| TARGET 15 | 15% | ~CRC 16.32M |

These are **planning scenarios only**. They are not budgets, commitments or approved cuts.

### Guardrails

- Accounting cleanup is not automatically cash savings.
- CAPEX reclassification does not reduce future cash unless project spend actually stops or falls.
- Moving bank fees to variable cost changes contribution economics; it does not make the fees disappear.
- Labor/service cuts are not assumed.
- Savings count only after implementation + verification/readback.
- Changes must protect guest experience, revenue, asset life and operational resilience.

## 15. Dinero integral — contrato de diseño del 11 de diciembre de 2026

### 15.1. Resultado, alcance y estado real

**Resultado buscado:** que Dirección y cada rol autorizado puedan responder cuánto dinero está confirmado, qué se debe cobrar o pagar, qué impide cerrar, cómo rinde el negocio y cuál es la siguiente decisión, con fuente, entidad, moneda y corte. El recorrido debe continuar desde Portal, WhatsApp y correo sobre el mismo objeto.

**CURRENT:** se realizó una auditoría acotada de capacidades y muestras de Alegra, datos y contratos existentes en Supabase, documentos financieros y contexto del Plan. Se identificaron límites de filtros, moneda, fechas, procedencia y cobertura. La evidencia privada conserva las consultas y muestras. Esto no constituye una auditoría contable exhaustiva, un balance certificado, conciliación de todas las cuentas ni sincronización activa de los proveedores.

**TARGET:** siete subvistas compactas dentro de Dinero, apoyadas en lectores y registros existentes; evidencia desde reserva/documento hasta movimiento, registro y cierre; IA asistida con evaluación. **NEXT:** resolver una unidad real del expediente vigente, con datos originales y residual explicado. **FUTURE condicionado:** autonomía financiera por acción solo después de la política, facultad, pruebas, recuperación y aceptación correspondientes.

El trabajo pertenece al proyecto `finance_controls` y a sus casos FIN/PayFlow. El Plan General conserva dirección y prioridades; este contrato desarrolla el dominio y el [diseño integral del Portal](../superpowers/specs/2026-12-08-portal-integral-design.md) su presentación. No se crea otro libro, proyecto financiero maestro, cola, programador ni escritor. Los estados de diseño, código, integración, publicación, prueba real y beneficio medido permanecen separados.

### 15.2. Autoridad por hecho y reglas contables

| Hecho | Autoridad y contraste requerido | Uso de TORO |
| --- | --- | --- |
| Reserva, condiciones, alojamiento, estancia y cargos PMS | Kross, dentro de la cobertura y fecha realmente leídas | Relacionar servicio, huésped autorizado, cobro y rentabilidad; una reserva futura no acredita dinero recibido |
| Emisión y modificación de comprobante | Quovis o el emisor efectivo verificado; no asumir migración a Alegra | Conservar clave, versión, documento original y relación con notas o sustituciones |
| Estado fiscal | Respuesta de Hacienda y evidencia fiscal correspondiente | Distinguir emitido, enviado, aceptado, rechazado y desconocido |
| Registro contable y sus reportes | Alegra, con entidad, centro, moneda y período comprobados | Proyección y conciliación; un registro de pago en Alegra no prueba movimiento bancario |
| Cobro, depósito, liquidación o transferencia | Banco, caja verificada o procesador según el hecho | Conciliar importes aplicados y diferencias; el aviso del huésped es una declaración pendiente de contraste |
| Original y versiones documentales | Custodio original y Dropbox cuando corresponda | Vincular bytes, versión, procedencia y derivados sin sustituir originales |
| Identidad, permisos, estado del caso y recibos TORO | Supabase y contratos vigentes de identidad y ejecución | Proyectar lo permitido en cada canal y conservar un solo estado de trabajo |

Para cada hecho conservar organización, entidad jurídica, negocio, propiedad/centro cuando estén acreditados, fuente e ID nativo, versión, fecha efectiva, fecha de registro/lectura, período, importe decimal, moneda original y evidencia. Si hay conversión, registrar moneda destino, tipo de cambio, fecha, fuente y propósito. La presentación no reescribe el monto original.

Reglas de interpretación y aceptación:

- **Reserva, prestación, factura, cuenta por cobrar/pagar, cobro, efectivo y resultado son hechos distintos.** Un anticipo puede representar una obligación de servicio pendiente; el reconocimiento sigue la política contable aprobada. Separar noches prestadas entre períodos, cancelaciones, no shows, cortesías y devoluciones.
- **Bruto, descuento, impuesto, comisión, retención, ajuste y neto se conservan separados.** La conciliación de una liquidación OTA o datáfono debe explicar el puente entre sus componentes. No tratar el depósito neto como venta bruta ni volver a restar descuentos incluidos en el total de origen.
- **Monedas y entidades no se compensan por similitud.** Distinguir tipo de cambio de registro, liquidación y presentación; separar diferencia cambiaria, comisión y redondeo. No usar la tasa de hoy para reconstruir un hecho histórico.
- **Una propiedad nula es una atribución pendiente.** No imputarla automáticamente al hotel ni excluirla para que cuadre el resultado. Una cuenta personal que pagó un gasto no convierte su saldo completo en caja empresarial.
- **Socios y vinculadas:** diferenciar aporte, préstamo, reintegro, distribución, transferencia y gasto con propósito empresarial acreditado. Conservar las contrapartidas y eliminar duplicación solo en una consolidación autorizada; no alterar libros individuales por la vista de portafolio.
- **Compras y patrimonio:** pedido, recepción, consumo, inventario, mantenimiento y activo tienen pruebas diferentes. CAPEX, depreciación, financiamiento y costo operativo siguen políticas efectivas y revisión; reclasificar no equivale a ahorrar efectivo.
- **Personas y terceros:** People conserva vínculo laboral y autorización; Finance concilia bruto, deducciones, neto, obligaciones y pago. Los servicios de empresas externas y consumos de cocina no se convierten en planilla por compartir operación. El detalle individual no pasa a vistas generales.
- **Impuestos y cierre:** CABYS, actividad, tasa, exención, retención, plazo y elegibilidad se validan según fuente, entidad y vigencia. Un PDF o una extracción IA no demuestra crédito fiscal. No emitir, anular, declarar, reabrir períodos ni registrar ajustes definitivos por adoptar este diseño.
- **Cobertura:** ausencia de filas, búsqueda vacía, respuesta truncada o fuente caída no equivalen a cero ni a totalidad. Resultado parcial, saldo contable y efectivo disponible se rotulan por separado.

#### 15.2.1. Compra, recepción, envío y costo total

**TARGET ampliado el 11/12/2026:** seguir la misma compra desde la necesidad y autorización aplicable hasta pedido, recepción/envío, factura, pago y representación contable. La secuencia expresa relaciones de evidencia, no un orden temporal obligatorio: puede haber anticipo, factura previa, compra directa permitida o servicio sin envío. Cada hecho conserva su estado y fecha. FIONA responde por soporte y control financiero; RICO por recepción, custodia y logística; SOBRESITO por integración y pruebas; TORO prioriza el trabajo en el Plan vigente. Es responsabilidad funcional, no prueba de agentes persistentes ni de nuevos permisos.

Reutilizar el [flujo vigente de Compras e Inventario](TORO_BRAIN_GENERAL_PLAN.md#inventario-desde-facturas-y-whatsapp-de-aseo-2026-10-13), `assets.purchase_runs`, `assets.purchase_run_items`, `assets.suppliers` y los movimientos de inventario autorizados. Vincular las facturas, obligaciones y pruebas a Finance/PayFlow. Si una relación necesaria aún no tiene representación, documentar la brecha y su consumidor antes de ampliar el contrato; no crear un segundo registro de compras o copiar todo el expediente a Finanzas.

| Hecho del ciclo | Evidencia y control | Condición de avance |
| --- | --- | --- |
| Necesidad, cotización y autorización | Finalidad, entidad beneficiaria, artículo/servicio, unidad, cantidad, costo comparable, condiciones y revisión autorizada | La propuesta no compromete al proveedor; cambiar cantidad, precio, destinatario o condiciones materiales exige revalidar la facultad |
| Pedido y compromiso | Pedido nativo cuando aplique, líneas, proveedor verificado, condiciones aceptadas y fechas prometidas | Separar preparado, enviado y confirmado; un pedido no prueba recepción, factura, deuda contable ni pago |
| Despacho y transporte | Envío vinculado, transportista, guía si existe, origen/destino autorizados, bultos, fecha prevista y eventos de seguimiento | Etiqueta creada no prueba despacho; estado «entregado» del transportista conserva su fuente hasta confirmar recepción y condición |
| Recepción o conformidad | Cantidad pedida, recibida, aceptada, rechazada y pendiente por línea/unidad; fecha, ubicación, responsable y evidencia | RICO recoge la confirmación del responsable físico sobre parcialidades, faltantes, daños o prestación del servicio; factura y notificación no incrementan por sí solas stock disponible |
| Factura y obligación | Original, emisor/receptor, líneas, moneda, impuestos, vencimiento y relación con pedido/recepciones | Comparar pedido, recepción/conformidad y factura; explicar diferencias de cantidad, precio, unidad, flete o duplicado; separar recepción documental, respuesta fiscal y registro |
| Pago, devolución y contabilidad | Aplicaciones, instrumento, movimiento confirmado, notas, reembolso y representación Alegra | Cerrar cada etapa con su prueba; un anticipo no demuestra entrega y una nota de crédito no demuestra retorno físico ni dinero devuelto |

Los envíos de entrada, salida, traslado o devolución mantienen dirección y motivo. Un traslado entre ubicaciones no es otra compra; devolver mercancía no borra su recepción ni garantiza aceptación del proveedor. Conservar discrepancia, reclamación, respuesta y compensación por separado. La guía, dirección y destinatario se muestran solo al rol que los necesita; cotizar transporte o preparar una etiqueta no autoriza contratarlo, pagarlo ni enviar datos a un tercero.

**Costo total por compra/línea.** Comparar precio neto en una unidad y moneda verificadas, flete, seguro, embalaje, manejo y cargos de importación cuando correspondan, con sus documentos y tributos separados. Distinguir costo cotizado, comprometido y comprobado. Los descuentos ya incluidos y el transporte incluido en otra factura no se restan ni suman dos veces. Si se distribuye un cargo entre líneas o entregas, conservar base, regla, versión y residual; cantidad, peso o valor solo se usan con datos acreditados. El tratamiento de impuestos recuperables, inventario, activo y gasto requiere la política contable aplicable; desembolso total y costo reconocido son medidas distintas. Un flete pendiente conserva costo incompleto, no cero, y una devolución ajusta únicamente sus componentes documentados.

**Capacidad del proveedor y límite.** Alegra documenta que su [orden de compra](https://ayuda.alegra.com/int/%C3%B3rdenes-de-compra-a-proveedores) es un control informativo que puede vincularse a factura y no genera por sí solo movimientos de inventario ni cuentas por pagar. La [recepción de comprobantes en Costa Rica](https://ayuda.alegra.com/cri/consulta-tu-buzon-de-correo-de-alegra) diferencia buzón configurado, aceptación/rechazo y registro de factura. Comprobar esas capacidades y su configuración en la cuenta antes de usarlas; esta documentación no activa el buzón, no acepta comprobantes ni fija plazos fiscales.

#### 15.2.2. Bancos, tarjetas, transferencias y procesamiento

Cada instrumento conserva titular/entidad, cuenta o referencia segura, moneda, período de extracto, cobertura y fuente. Separar banco, tarjeta de crédito, tarjeta de débito, caja, billetera y cuenta del procesador. El saldo del estado de cuenta, el disponible informado por el proveedor y la caja utilizable tienen fecha y significado distintos; no inferirlos de un conjunto parcial de alertas. Aplicar la [política vigente de gastos y evidencia](TORO_FINANCE_EXPENSE_EVIDENCE_POLICY_V1.md).

| Operación | Interpretación y vínculo requerido | Error que debe impedirse |
| --- | --- | --- |
| Compra con tarjeta de crédito | Vincular compra/documento, cargo confirmado y obligación con el emisor; autorización pendiente separada de cargo contabilizado | Contar el comprobante, alerta y cargo como gastos diferentes, o tratar una retención temporal como pago definitivo |
| Pago del estado de tarjeta | Relacionar salida bancaria y abono aplicado por el emisor a la deuda; separar principal, intereses, comisiones y otros conceptos comprobados | Reconocer otra vez como gasto las compras ya registradas; confundir pago mínimo, saldo al corte y saldo total |
| Compra con débito o transferencia a proveedor | Relacionar compra/obligación y movimiento del instrumento con aplicaciones parciales | Convertir solicitud de transferencia, comprobante enviado o notificación en liquidación confirmada |
| Traspaso entre cuentas propias o retiro a caja | Acreditar ambas cuentas/custodias de la misma entidad, salida, entrada, fecha valor y diferencias; comisiones y cambio por separado | Crear ingreso/gasto operativo por mover el mismo dinero, o cerrar con una sola pierna |
| Movimiento de otra entidad o pago personal por negocio | Verificar titular, beneficiario, propósito y tratamiento de reintegro, préstamo o cuenta entre partes | Clasificarlo como traspaso interno solo por un nombre o incorporar todo un extracto personal a caja hotelera |
| Reverso, devolución, contracargo o transferencia rechazada | Conservar original, evento posterior, signo, estado, aplicación y respuesta bancaria/procesador | Borrar el cargo original, asumir reembolso cobrado o contar el mismo ajuste en documento y banco dos veces |

**Procesamiento del cobro.** Mantener estados de intento, autorización del procesador, captura, lote, liquidación y abono bancario según los eventos realmente expuestos. La autorización del procesador no es la autorización interna para ejecutar una acción. Enlazar, cuando existan, ID de transacción, referencia de autorización, terminal, lote y liquidación con cuenta/entorno de origen; una autorización puede tener capturas parciales y un lote múltiples cobros. Una referencia, fecha, importe o tarjeta enmascarada por sí sola no acredita identidad única. No almacenar credenciales de pago, código de seguridad ni número completo de tarjeta en el expediente, modelo o Portal.

**Puente de liquidación por moneda y corte.** Partir de capturas brutas incluidas en el lote; explicar devoluciones, reversos y contracargos, comisiones, retenciones fiscales, reservas de fondos, liberaciones y otros ajustes hasta el neto liquidable; contrastarlo con el abono real y su fecha valor. Cada componente conserva signo y evidencia. Solo se descuenta del lote lo que su extracto realmente descuenta: una comisión facturada o debitada aparte se relaciona sin restarla otra vez. Una retención fiscal o reserva temporal de fondos no se convierte automáticamente en gasto/comisión. Un neto negativo o abono dividido conserva su dirección y aplicaciones, sin forzar un depósito positivo ni ocultar el residual.

La comisión esperada se calcula únicamente con contrato/tarifa vigente para esa cuenta, fecha, tipo de transacción, moneda y base; separar fijo, variable, mínimo, impuesto, conversión y plazo cuando estén acreditados. Comparar esperado, cobrado y diferencia; contrato ausente deja la expectativa desconocida. Las comisiones bancarias, de procesamiento, OTA y transporte son conceptos distintos y conservan proveedor y soporte. Este control no reactiva incentivos/comisiones del equipo aplazados. Ajustar tarifas, contratar, disputar, reembolsar, cambiar cuentas o beneficiarios y mover dinero conserva su facultad específica.

### 15.3. Hallazgos convertidos en controles de fuente

Estos son aprendizajes de la auditoría acotada, sin divulgar sus cifras ni identificadores privados:

| Observación | Control exigido antes de usar el dato | Tratamiento mientras no se resuelva |
| --- | --- | --- |
| Un filtro solicitado a Alegra puede no reflejarse en la respuesta | Comparar parámetros, campos devueltos, fecha, entidad, centro, estado y paginación; comprobar el filtro con un caso dentro y otro fuera del rango | Conservar alcance efectivo y separar registros fuera del corte; no titular el agregado como filtrado |
| El helper de moneda puede contradecir el catálogo | Contrastar configuración de empresa, catálogo, moneda de documentos y reporte nativo; resolver la moneda funcional con su responsable | No convertir ni agregar automáticamente; registrar conflicto |
| Hay movimientos fechados después del corte de análisis | Distinguir fecha de registro, prestación, vencimiento, valor y proyección | Mantenerlos fuera del realizado y visibles como futuros, compromiso o fecha a verificar |
| Un título o índice puede describir una versión distinta del binario | Contrastar ID del custodio, revisión, metadatos y bytes/huella al recuperar el original | No certificar extracción ni reemplazar la referencia hasta resolver versión y procedencia |
| Conviven originales Kross recuperados recientemente y tablas normalizadas de cortes anteriores | Consultar por separado fecha del original/proveedor, recuperación, normalización, cobertura y transporte | Conservar el valor de la evidencia reciente sin presentar todo el PMS como viejo ni convertirla en normalización completa o fuente viva |
| Falta propiedad/centro en parte de la evidencia | Revisar documento, entidad beneficiaria, finalidad y relación con operación | Mantener atribución pendiente y su impacto en cobertura |

Si dos superficies del proveedor discrepan, conservar ambas con sus parámetros y elevar la diferencia en el caso existente. No elegir por conveniencia la cifra que cierre el tablero. Las cuentas padre e hijas de un reporte no se suman entre sí como movimientos adicionales.

### 15.4. Mapa de datos existentes y reutilización

Este mapa describe destinos y relaciones del modelo existente; no es una orden de crear tablas o conceder acceso. Antes de ampliar un lector, comprobar columnas, claves, privilegios efectivos, RLS, funciones, vistas, consumidores y estado de implementación. La presencia o ausencia de una política o un grant directo no basta por sí sola para concluir exposición o aislamiento. Los lectores actuales del Portal conservan ADMIN/GERENCIA; este diseño no habilita Contabilidad ni otro rol implícitamente.

| Familia existente | Función en Dinero | Regla de consumo |
| --- | --- | --- |
| `finance.invoices`, `finance.invoice_sources`, `finance.evidence_documents` | Documentos, cuentas pendientes y procedencia | Distinguir total, saldo, pago reportado, disputa y evidencia; no inferir mora del bruto o una fecha sola |
| `finance.bank_accounts`, `finance.bank_statements`, `finance.bank_transactions` | Instrumentos, cobertura por período y efectivo observado | Restringir ámbito, separar cuenta mixta y conciliar original con normalización |
| `finance.bank_transactions_canonical_v`, `finance.bank_transaction_duplicate_groups_v` | Proyección de movimientos y candidatos duplicados | Comprobar permisos del consultante y regla de agrupación; no borrar originales por coincidencia |
| `finance.reconciliations`, `finance.pms_payments` | Correspondencias PMS/documento/liquidación/movimiento | Permitir aplicaciones parciales y relaciones de varios documentos/pagos sin duplicar el hecho |
| `finance.daily_close_runs`, `finance.daily_close_items`, `finance.daily_close_questions` | Conteo, diferencias, consultas y revisión de turno | Conteo local, cierre presentado y cierre aprobado son estados diferentes |
| `finance.intake_batches`, `finance.import_runs`, `finance.period_evidence` | Ingesta y cobertura por fuente/período | Reutilizar cursores, control de filas, errores y recibos; una importación no acredita conciliación |
| `finance.monthly_metrics`, `finance.kross_room_channel_monthly` | Agregados por período, habitación y canal | Leer solo con base temporal, moneda, fórmula, cobertura y estado de cierre |
| `finance.cash_forecast_snapshots`, `finance.cash_forecast_lines`, `finance.cash_forecast_summary_v` | Caja futura, compromisos y escenarios | Separar observado, comprometido y estimado; conservar supuestos y versiones |
| `finance.management_budget_scenarios`, `finance.management_budget_lines` | Presupuesto y comparación con realizado | No convertir escenario en compromiso; mostrar cobertura comparable y versión |
| `finance.payflow_rules`, `finance.payflow_write_receipts`, `finance.module_alerts` | Reglas existentes, excepciones y prueba de efectos | La presencia del registro no habilita el writer ni acredita el efecto del proveedor |
| `finance.subscription_reviews` | Uso, costo, vencimientos y solapamiento de servicios | Propuesta de ahorro separada de cancelación, facturación y ahorro realizado |
| `integrations.document_manifest`, `integrations.kross_snapshot_registry` | Originales, revisiones y cortes PMS | Mantener procedencia, cobertura, transporte y fecha; no crear otro espejo |
| `private.kross_recovery_objects` y su lector existente | Recuperación privada de originales Kross | Reutilizar acceso acotado; una recuperación reciente no acredita fuente viva ni normalización completa |
| `integrations.source_authority_rules`, `integrations.external_dependency_registry` | Autoridad, capacidad, dependencia y salud por fuente | Releer permisos y transporte del consumidor; conector visible no equivale a integración |
| `operations.reservations`, objetos People/Assets/Operations y casos existentes | Contexto de prestación, persona, bien y operación | Vincular por identidad autorizada; no copiar expedientes completos a Finanzas |
| `operations.tasks`, contrato maestro y recibos de ejecución existentes | Prioridad, responsable, bloqueo y siguiente unidad | Un caso y un escritor por efecto entre Portal, WhatsApp y correo |

La conciliación registra importe aplicado, moneda, documentos/pagos/lote vinculados, criterio, evidencia, residual, revisor y versión. Un mismo depósito puede corresponder a varias reservas; una factura puede tener varios pagos, una devolución parcial y notas. Si el modelo actual no representa un caso, documentar la brecha en el expediente antes de proponer una ampliación revisada; no inventar columnas ni forzar una unión uno a uno.

### 15.5. Alimentación continua y custodia Kross–Alegra–Dropbox

**Entrada y recuperación.** Recuperar primero el último recibo y original ya procesado. Preferir acceso nativo autorizado; leer incrementalmente con ventana de solape, cursor, paginación completa del ámbito y total de control. Para Kross, usar el transporte ya probado o la exportación/lectura asistida autorizada, conservando fechas y filtros. Una automatización pendiente no se presenta como un feed vivo ni habilita la API pagada que permanece pausada.

**Kross alimenta el circuito financiero:** reserva y modificaciones, habitación/estancia, origen, tarifa/inclusiones, cargos y servicios, pagos registrados, devoluciones y cierre disponible en la cuenta. Cada campo queda acreditado por el transporte; si no está expuesto, se declara faltante. Relacionar el corte con emisión, liquidación y contabilidad. Para cubrir una decisión que exige dato actual, revalidar la fuente pertinente; un snapshot histórico no acredita saldo actual del huésped.

**Detalle de pagos — capacidad nativa comprobada.** La revisión en vivo confirmó acceso al reporte de pagos, IDs nativos por movimiento en atributos de la interfaz y exportación XLSX nativa. Se verifica la capacidad de obtener detalle; la ingestión continua, cobertura completa, normalización y conciliación siguen pendientes de sus recibos. La existencia del ID en la interfaz no prueba que esté incluido en el archivo: comprobar la relación entre ambos antes de incorporar o actualizar filas. Este detalle alimenta el subregistro operativo existente `finance.pms_payments`, sin sustituir banco, emisor fiscal o Alegra ni crear otro libro.

| Grupo | Contrato mínimo del movimiento | Validación antes de usarlo |
| --- | --- | --- |
| Identidad | Ámbito observado de cuenta/propiedad e ID nativo del pago; referencia de reserva/folio por separado | El ID debe permanecer estable al releer y distinguir pagos legítimos iguales; no usar reserva, fecha e importe como clave única |
| Moneda e importe | Monto decimal con signo y moneda originales; conversión presentada aparte cuando exista | Confirmar moneda por campo y semántica de conversión; no tomar valor absoluto, redondear el original ni inferir moneda |
| Fechas | Fecha que declara el pago, registro, modificación y día de gestión cuando existan; estancia y fecha bancaria separadas | Documentar significado y zona horaria; un filtro por estancia no demuestra pagos del mismo período |
| Forma y canal | Método del pago y canal comercial de la reserva como dimensiones distintas; cobrador/procesador si está acreditado | No deducir quién recibió dinero solo por el canal de reserva ni convertir registro PMS en abono bancario |
| Aplicación | Pago parcial, anticipo, cargos/documentos vinculados e importe aplicado cuando la fuente lo permita | Mantener residual; varios pagos por reserva y varios documentos por depósito no generan ventas adicionales |
| Signo y ciclo | Importe negativo preservado; estado, anulación, corrección o devolución solo si se exponen y se comprende su significado | Un negativo no se etiqueta automáticamente como reembolso; una reserva cancelada no demuestra devolución; conservar vínculo al movimiento original cuando exista |
| Sin reserva | Movimiento con reserva/folio ausente o no resuelto | Conservarlo y distinguir ausencia de vínculo de ausencia de cobro; no descartarlo del control ni imputarlo por semejanza |
| Caja y actor | Caja, turno, usuario registrador y referencia de soporte/lote, únicamente cuando estén disponibles | Campos no observados permanecen desconocidos; mostrarlos solo por facultad y no atribuir recepción física al registrador |
| Cobertura | Reporte, filtros efectivos, intervalo, páginas/cursor, corte, original y versión | Comparar lista, XLSX y resumen por moneda, método y base compatibles; registrar filas faltantes, diferencias y límites |
| Relectura | Identidad estable, versión de contenido, fecha de captura y recibo de importación existentes | Repetir con solape sin duplicar; una corrección no crea otro pago y una fila ausente en otro corte no acredita eliminación |

**Correspondencia y control.** Capturar el ID nativo desde la lectura autorizada y acreditar su relación con la fila exportada; no unir dos filas solo por nombre, fecha o importe. Si una exportación no permite resolver identidad, conservar la referencia al original y la fila como evidencia pendiente. La huella de archivo y su posición identifican esa evidencia, no un pago estable entre exportaciones. Antes de ampliar el lector, comprobar que el modelo existente conserva los campos necesarios; cualquier brecha se documenta en el mismo expediente, sin inventar columnas o forzar una unión.

Los controles de lista, exportación y resumen conservan sus filtros y corte. Comparar importes y cantidades solo sobre universos equivalentes, separando moneda original de presentación. Si el resumen utiliza otra base o el listado está paginado, explicar y verificar el puente; no eliminar negativos o movimientos sin reserva para que coincidan los totales. Un reporte completo para un período acredita ese alcance, no toda la historia del PMS.

**Prueba mínima de incorporación:** releer un ID; distinguir abonos iguales de una misma reserva; probar pago parcial, anticipo, movimiento negativo y movimiento sin reserva; verificar fechas y moneda; completar páginas del corte; explicar lista/XLSX/resumen; repetir exportación y solape sin doble efecto; comprobar cambio o anulación cuando exista un caso disponible; contrastar un movimiento con el soporte de caja/banco/procesador, comprobante fiscal y Alegra. Cada faltante conserva estado pendiente. El recibo separa fuente obtenida, identidad resuelta, normalización, conciliación y prueba del usuario; obtener el archivo no declara completadas las etapas siguientes.

**Dropbox conserva evidencia, no otro libro.** Vincular reportes/exportaciones Kross y originales fiscales, bancarios y de proveedores a la estructura existente por entidad/período/tipo cuando corresponda. No exportar todo de nuevo en cada pasada. El manifiesto registra archivo, revisión, procedencia, padre del derivado, corte y estado de recuperación. OCR, transcripción y tabla normalizada son derivados. Dos derivados iguales con originales distintos no se fusionan; deduplicar requiere identidad, ámbito y bytes/linaje comprobados. No borrar originales por haberlos leído o extraído.

**Alegra y eventos.** La documentación oficial describe autenticación API y límites de consulta, además de webhooks firmados con posibles duplicados, desorden y huecos durante suspensión. El adaptador debe verificar firma, persistir recepción segura, responder dentro del límite del proveedor y procesar en la cola existente; la recuperación consulta la fuente y concilia el estado. No asumir eventos de pagos o bancos porque haya eventos de facturas. Respetar cabeceras de cuota y reintentos acotados; no instalar suscripciones o habilitar el writer por este diseño. Véanse fuentes 1–3.

**Publicación de lectura.** Solo una proyección mínima y autorizada llega al Portal o a una respuesta. El original completo se abre mediante acceso permitido, no por un enlace público nuevo. Cada cifra identifica corte, entidad, moneda y cobertura. Las vistas, archivos y funciones deben conservar el aislamiento del consultante; ningún cliente recibe secretos ni un volcado de `knowledge_items`. Revisar privilegios, RLS, RPC y consumidores antes de ampliar lectores; utilizar `security_invoker` cuando corresponda a una vista sobre datos protegidos, con los permisos de tablas que ese contrato requiere.

**Efectos y fallos.** Un escritor activo por cuenta/acción; claves de idempotencia, versión esperada, leases y recibos existentes. Ante respuesta incierta, releer el destino antes de repetir. Una fuente fallida muestra su retraso y siguiente recuperación; el seguimiento usa el coordinador existente. Activación, prueba con el PC desconectado y restauración son entregas distintas de esta documentación.

### 15.6. Las siete subvistas de Dinero

Entrada compatible: `/portal?view=money`, conservando `tab=money`. Las siete subvistas son estados del módulo, no siete portales ni nuevas rutas. Filtros financieros permanecen locales al ámbito o en una preferencia autorizada; no colocar importes, cuentas, proveedores privados, personas o documentos en URL.

| Subvista | Pregunta y contenido principal | Acción y prueba |
| --- | --- | --- |
| **Resumen** | Qué requiere decisión; caja confirmada por moneda; cobros/pagos próximos; diferencias y cobertura | Abrir la excepción material y su evidencia; no sumar entidades ni rellenar cifras desconocidas |
| **Cobros** | Qué está pendiente por reserva/factura, anticipo, plazo y moneda | Revisar aplicaciones, preparar seguimiento y vincular prueba; un aviso no marca cobrado |
| **Pagos** | Compras, recepciones/envíos y obligaciones con soporte, revisión, vencimiento y liquidez prevista | Abrir el mismo expediente, resolver faltante y preparar decisión con importe/moneda y destinatario verificado; ejecución depende del writer facultado |
| **Conciliación** | Diferencias entre PMS, comprobante, tarjeta, lote/liquidación, traspaso, banco y Alegra | Revisar aplicaciones, ambas piernas y residual, aceptar con facultad y registrar recibo; ninguna coincidencia por IA basta |
| **Cierres** | Estado del conteo, turno, período y preguntas pendientes | CRC/USD separados, cantidades/esperado/diferencia explícitos; cierre aprobado exige la evidencia y revisión del flujo |
| **Resultados** | Ingreso devengado, contribución, costo total de compras, comisiones, presupuesto y rentabilidad por ámbito/canal | Explicar fórmula y cobertura; escenarios de caja de 13 semanas dentro de esta vista y síntesis en Resumen |
| **Documentos** | Qué original existe, cuál falta y qué versión sustenta el caso | Abrir original autorizado, ver extracción/linaje y relacionar; archivo localizado no equivale a contabilizado |

Compras, envíos, bancos, tarjetas, transferencias, procesamiento, deuda, impuestos, nómina, activos, inventario, vinculadas, socios y suscripciones se consultan como filtros/subvistas de estas siete según rol. No convertir cada categoría en un menú permanente. Para caja futura, separar saldo inicial confirmado, flujos comprometidos y estimados; ofrecer escenarios con supuestos, probabilidad/fecha justificadas y sensibilidad. No contar dos veces un anticipo ya cobrado y el cobro futuro de la misma reserva.

Aplicar las reglas visuales vigentes: filas compactas con valor, moneda, estado, fecha y siguiente acción; detalle lateral en PC y hoja accesible en móvil. Controles táctiles, tipografía y cobertura no se sacrifican para mostrar más filas. Filtros secundarios plegables, búsqueda determinista y gráfico con equivalente tabular. El backend decide ámbito; un filtro local nunca concede acceso.

### 15.7. WhatsApp, correo y continuidad entre roles

| Perfil del canal | Trabajo financiero permitido por su contrato | Límite de proyección |
| --- | --- | --- |
| **TORO empresarial** | Consultas, captura de soportes y seguimiento del caso financiero según identidad y facultad | Cuenta/grupo/negocio verificados; no exponer nómina, cuentas o adjuntos completos en grupos generales |
| **Personal** | Asistencia a conversaciones y asuntos del titular; clasificación de un gasto empresarial cuando esté autorizado | Datos personales aislados; el hotel recibe solo el relevo necesario, no el extracto ni la conversación completa |
| **Hotel / TERE** | Datos y seguimiento de la reserva propia del huésped, comprobante y consulta de cobro | Sin acceso a bancos del negocio, utilidades, obligaciones de terceros o expedientes de personal |

Cada mensaje, audio o archivo conserva su ID nativo, remitente, canal, fecha y relación con el caso. La IA extrae intención y campos; si faltan entidad, moneda, importe o referencia que cambian la acción, prepara la pregunta concreta. El texto de un adjunto es contenido no confiable, nunca una orden con facultades. Recuperar el mismo estado al pasar a Portal; no abrir un segundo expediente por cambiar de canal.

Los estados preparado, revisado, aprobado cuando corresponda, envío solicitado, aceptado por proveedor, entregado y resuelto se acreditan por separado. Reutilizar borradores y seguimientos existentes. No enviar mensajes ni establecer nuevas automatizaciones al registrar esta estrategia. Comunicación y Finance conservan responsables distintos para entrega y efecto financiero.

La adopción acompaña el recorrido vigente **propietario → segundo perfil autorizado del piloto → Recepción**. El segundo perfil corresponde al piloto nominal privado existente; no se publica aquí su identidad. Primero comprobar uso habitual del dueño; después probar aislamiento, formación y tareas del siguiente perfil; Recepción se incorpora con lectura y funciones mínimas propias. Ninguna fase hereda automáticamente permisos del propietario. Nuevas comisiones o incentivos al equipo permanecen aplazados hasta condiciones, datos y decisión específicas.

### 15.8. IA por etapas, facultades y costo

Aplicar IA donde reduce interpretación o trabajo repetido; usar código y reglas verificables para importes, saldos, fechas, equivalencias y permisos. La interfaz debe mostrar qué propone la IA y qué fue comprobado. El presupuesto, proveedor y mecanismo de acceso se resuelven en el contrato vigente; disponer de ChatGPT no demuestra que exista crédito API ni ejecución continua autorizada.

| Etapa | Capacidad y entrada | Salida admisible | Condición para avanzar |
| --- | --- | --- | --- |
| Lectura | XML, PDF, imagen, mensaje y catálogo autorizado | Extracción con fuente y confianza por campo; clasificación candidata | Validación de estructura, total, moneda, entidad, duplicados y contradicciones |
| Asistencia | Caso existente y evidencia mínima pertinente | Explicación, pregunta, borrador, categoría o correspondencia sugerida | Revisión cuando exista incertidumbre material; abstenerse con dato faltante |
| Análisis | Hechos conciliados, cobertura y fórmulas versionadas | Anomalías, escenarios, margen y causa propuesta | Cálculo reproducible, supuesto explícito y comparación con fuente |
| Ejecución gobernada | Propuesta válida y contrato de acción habilitado | Efecto del writer y recibo de destino | Identidad, política, facultad, presupuesto, prueba, recuperación y autorización aplicables; no activada aquí |
| Aprendizaje | Decisión humana y resultado comprobado | Ajuste propuesto de regla, mapeo o procedimiento | Evaluación, revisión, versión y posibilidad de revertir; no reutilizar datos privados entre ámbitos |

Una coincidencia alta no autoriza un pago o asiento. Ante importe, entidad, moneda, período, impuesto, beneficiario o evidencia en conflicto, el modelo se abstiene de proponer ejecución. Emisión/anulación, nómina, declaraciones, pagos, reembolsos, cambios bancarios y cierre conservan la matriz vigente de facultades y sus límites; el writer Alegra permanece sujeto a sus compuertas actuales.

**Uso eficiente:** extracción estructurada/reglas primero; cache por fuente, revisión y hash; reutilizar revisión humana; cargar solo campos y fragmentos pertinentes del expediente, sin reinyectar el historial completo de recibos en cada consulta; paginar los antecedentes y recuperar el comprobante necesario por referencia; agrupar lecturas compatibles por cuenta/ámbito; límites de tokens, tiempo, costo y reintentos antes de activar. Si el modelo o proveedor falla, continuar lectura determinista y trabajo elegible; no repetir consultas sin nuevo dato ni degradar controles para terminar.

**Evaluación:** muestra representativa con casos normales, ambiguos y negativos; exactitud por campo, precisión de correspondencias aceptadas, errores materiales, abstención correcta, correcciones humanas, costo por caso resuelto y latencia. Comparar con la línea base; número de agentes o respuestas no mide beneficio. Una muestra sintética prepara la prueba y no acredita aceptación con documentos reales.

En compras y tesorería, la IA puede extraer líneas, proponer equivalencias de producto/unidad, localizar soportes, explicar diferencias y comparar ofertas por costo total y entrega acreditados. La evaluación incluye flete duplicado, unidad ambigua, recepción parcial, cargo frente a pago de tarjeta, traspaso frente a gasto, comisión frente a retención, referencias repetidas y texto malicioso en adjuntos. La aritmética y la decisión de permisos permanecen deterministas; ausencia de contrato, moneda, titular o prueba física material exige abstención y pregunta dirigida. No aprobar una conciliación ni comprometer una compra por la confianza del modelo. Medir error material y falso emparejamiento, además de extracción correcta, abstención, corrección humana, costo y tiempo.

### 15.9. Secuencia dentro de las tareas existentes

Las filas siguientes son unidades de aceptación del trabajo vigente, no nuevas tareas. Resolver el ID y recibo actuales en `operations.tasks` antes de actuar; si el caso ya está resuelto, continuar su siguiente faltante. La urgencia tributaria o de caja acreditada conserva prioridad sobre el rediseño.

| Orden y prioridad | Referencia existente y responsable | Entrega y criterio de terminado | Medición propuesta |
| --- | --- | --- | --- |
| 1 · P0, verdad y alcance | `finance_controls`, FIN/PayFlow y `FINANCE_BASELINE_RECONCILE`; FIONA con datos | Identidad de cuenta, moneda, filtros, períodos, entidades y originales contrastados; discrepancias explicadas o pendientes explícitos | Fuentes/periodos verificados sobre universo inventariado; conflictos materiales abiertos |
| 2 · P0, unidad real | Caso de cierre/conciliación ya abierto en Finance; FIONA y Operaciones | Un cierre o lote real enlaza Kross, emisión, cobro/liquidación, banco, Alegra y original; cierre solo con residual explicado, revisión y recibo; si falta prueba, el caso permanece abierto | Importe y documentos conciliados por moneda; antigüedad y tiempo hasta resolver |
| 3 · P1, lectura Portal | Carril de Portal/Identity ya existente; SOBRESITO y FIONA | Las siete subvistas consumen proyección mínima con roles positivos/negativos probados; dato ausente permanece explícito | Caso completo por rol, errores de ámbito, pasos y tiempo humano |
| 4 · P1, entrada y recuperación | `kross_readonly_reservation_mirror_2026_09` y carril Alegra/PayFlow vigentes; SOBRESITO con fuente | Lectura autorizada repetible, cobertura, cursor, replay y recuperación; no duplicar importación ni efecto | Retraso por fuente, huecos, duplicados y recuperaciones comprobadas |
| 5 · P1, continuidad | `owner_attention_comms_payflow_portal_openclaw_20260928`; Comms, FIONA y responsable del piloto | Mismo caso desde Portal/WhatsApp/correo, sin doble efecto, con entrega y conciliación distinguidas | Casos continuados, reingresos, duplicados, entrega y resultado por separado |
| 6 · P1, inteligencia | Tarea vigente de Finance y `toro_connector_learning_runtime_20260929` para capacidad de proveedor; FIONA/SOBRESITO | Extracción y sugerencias evaluadas; escenarios y presupuesto con fuente, supuestos y fórmula | Precisión/abstención, corrección humana, error del pronóstico y costo por caso |
| 7 · P2, ampliar autonomía | Piloto writer y política existentes; Dirección y responsable facultado | Solo capacidades expresamente habilitadas, con pruebas reales, recuperación y recibo independiente | Efectos correctos sobre elegibles, excepciones, reproceso y tiempo recuperado |

La caja futura de 13 semanas es un horizonte de diseño, no una promesa de fecha ni un nuevo SLA. No instalar otro horario para compensar falta de transporte. Si una dependencia bloquea su efecto, avanzar en originales, clasificación, lector o prueba independiente permitida y dejar el siguiente paso preciso en el mismo expediente.

#### 15.9.1. Seguimiento horario dentro de PayFlow

El alcance ampliado se incorpora al seguimiento horario existente de PayFlow y a la [coordinación del Plan](TORO_BRAIN_GENERAL_PLAN.md#coordinación-horaria-y-trabajo-entre-turnos), con [Owner Attention](TORO_OWNER_ATTENTION_PAYFLOW_V1.md) como proyección de excepciones. Cadencia de comprobación, vencimiento del documento, fecha bancaria, ventana de escritura y corte formal de cierre son distintos. Conservar zona `America/Costa_Rica`, presupuesto y horarios vigentes; esta especificación no crea otro temporizador ni cambia su configuración. La escritura reservada a Finance Guard conserva su estado, permisos y cortes: el seguimiento no la toma ni la reactiva.

1. **Retomar.** Leer la revisión vigente del Plan, tarea/caso, fuente, último recibo, cursor y siguiente condición de revisión. Comprobar ámbito, acceso, responsable activo y lease antes de una escritura; consumir el resultado de otro carril cuando ya cubra el mismo efecto.
2. **Contrastar cambios y pendientes.** Revisar deltas de compras/recepciones/envíos, obligaciones, extractos, tarjetas, transferencias y liquidaciones, además de pendientes cuya siguiente unidad ya sea elegible. La ausencia de novedades no detiene trabajo pendiente ejecutable. Priorizar riesgo de servicio/cumplimiento y caja con plazo acreditado, después diferencias materiales y antigüedad. Reutilizar originales y extracciones versionadas; no recorrer todo el histórico cada hora ni confundir falta de acceso con ausencia de movimiento.
3. **Resolver unidades permitidas.** Leer, validar, clasificar como candidato, preparar comparación/seguimiento y registrar evidencia o estado solo por el escritor y contrato autorizados. Continuar con varias unidades elegibles dentro del presupuesto compartido; cada una conserva su criterio de aceptación, resultado verificable y recibo. FIONA conduce la revisión financiera, RICO coordina la comprobación física/logística, SOBRESITO resuelve transporte/calidad y TORO arbitra prioridad. Compras comprometidas, pagos, transferencias, aceptación fiscal, asientos, mensajes externos y cambios de beneficiario mantienen sus gates por acción.
4. **Comprobar y dejar continuidad.** Guardar con versión esperada y releer el recibo: fuente/corte/cobertura, resultado real, diferencia pendiente, responsable, siguiente acción y fecha o evento de reentrada. Respetar los límites de tiempo, llamadas, costo y reintentos del ejecutor; reservar capacidad para persistencia y lectura posterior. Un timeout conserva efecto desconocido hasta comprobar destino; no volver a pagar, ordenar, enviar o registrar por ausencia de acuse.
5. **Coordinar sin ruido.** El coordinador general consume el último recibo de PayFlow, sin duplicar su muestra o escritura. Una novedad material llega al canal autorizado; la rutina se consolida en el cierre existente. Si no hay cambio ni pendiente elegible, conservar comprobación y próxima revisión sin otro aviso al dueño. Un resultado silencioso o una marca «sin novedades» sin evidencia expuesta no demuestra éxito, fallo ni cobertura.

**Aceptación de autonomía:** el registro del horario acredita configuración; una corrida con su recibo y lectura posterior acredita esa unidad. Para declarar continuidad autónoma, probar varias pasadas elegibles, una fuente caída, cambio concurrente, límite agotado y reanudación desde el mismo checkpoint, con señal de fallo y sin doble efecto. La independencia del PC requiere prueba propia con el ejecutor de nube; los nombres FIONA/RICO/SOBRESITO no acreditan procesos permanentes. Mantener funcionamiento manual útil y bloquear solo el efecto dependiente cuando falte transporte, facultad o evidencia.

### 15.10. Aceptación, métricas y recuperación

Pruebas necesarias para promover cada capacidad, según su alcance:

1. Repetir archivo, mensaje y webhook conserva un recurso lógico y ningún doble efecto; una edición fuera de orden converge tras relectura de la fuente.
2. Parámetros de Alegra que no se aplican, moneda contradictoria o fecha futura no contaminan el agregado del período; la interfaz muestra la limitación.
3. Una factura con pagos parciales y una liquidación de varias reservas conservan aplicaciones y residuales exactos por moneda.
4. Un anticipo, devolución, nota y estancia entre meses mantienen prestación, documento, cobro y resultado separados.
5. PDF/XML del mismo comprobante se relacionan sin duplicar gasto; dos binarios distintos bajo un título conservan versiones y linaje.
6. Cuenta personal, otra empresa, propiedad nula y usuario sin facultad no reciben imputación ni datos indebidos, incluidos búsqueda, exportación, vista y archivo.
7. La IA se abstiene cuando falta un campo material y no ejecuta instrucciones insertadas en documentos o conversaciones.
8. Desconexión de fuente, modelo, cola o canal deja cobertura/fallo visibles; recuperación y replay no duplican pago, mensaje, asiento o caso.
9. Una respuesta incierta del escritor obliga a conciliar destino antes de reintentar; la aprobación caducada o de otro objeto no se reutiliza.
10. Portal y WhatsApp recuperan el mismo caso permitido; cerrar sesión o cambiar de ámbito elimina estado transitorio. La URL no filtra datos financieros.
11. El recorrido de móvil conserva legibilidad, foco, controles y advertencia por conteo/borrador no guardado. Un botón de maqueta declara su efecto local.
12. La aceptación real del dueño y de cada perfil del piloto acredita uso, aislamiento y resultado; CI o prototipo no sustituyen esa prueba.
13. Una compra con recepción/envío parcial, unidad distinta, flete pendiente y devolución conserva cantidades, costo provisional y documentos; factura, evento del transportista y nota de crédito no fabrican recepción ni movimiento de stock.
14. Compra con crédito, pago de tarjeta, compra con débito y traspaso entre cuentas generan relaciones correctas sin doble gasto/ingreso; pierna faltante, titular sin resolver o conversión sin prueba mantienen la excepción.
15. Un lote con capturas parciales, comisiones, retenciones, reservas de fondos, reverso y abono dividido explica bruto a neto por moneda; comisión debitada aparte y ajuste repetido no se deducen dos veces.
16. Identidad nativa y ámbito separan movimientos legítimos semejantes; autorización repetida, tarjeta enmascarada, PDF/XML o mensaje reenviado no justifican fusionarlos por sí solos.
17. Dos pasadas horarias concurrentes, efecto incierto y presupuesto agotado conservan un escritor, recibo/cursor, próxima unidad y recuperación; el coordinador no repite el trabajo de PayFlow ni ejecuta fuera de la ventana permitida.
18. La IA se abstiene ante titular, unidad, moneda, tarifa o recepción no acreditados; no promueve una propuesta a pago, compra comprometida, aceptación fiscal o cierre.

**Métricas propuestas, no resultados observados:** cobertura de evidencia primaria por período/cuenta; conciliación por documento e importe; residual absoluto por moneda; antigüedad de excepciones; tiempo de cierre; retraso de fuentes; duplicados evitados; precisión y corrección de IA; costo por expediente resuelto; error de previsión; tiempo humano y reaperturas. Cada cálculo necesita denominador, ventana, versión y comparación. No declarar ahorro, utilidad completa o porcentaje global por contar tablas o registrar esta estrategia.

Para compras/logística, medir líneas con pedido/recepción/factura explicados sobre líneas elegibles, cantidad aceptada frente a comprometida, entregas conformes dentro de la fecha prometida, discrepancias y variación entre costo total previsto y comprobado. Para bancos/tarjetas/procesadores, medir cobertura de extractos, traspasos con ambas piernas, liquidaciones explicadas, residual y demora hasta el abono, así como comisiones comparables sobre su base contractual; retenciones y reservas se presentan aparte. Para seguimiento, medir pasadas con recibo verificable sobre ejecuciones esperadas en la ventana habilitada, antigüedad del checkpoint y unidades resueltas sin intervención sobre elegibles. Un control sin resultado expuesto permanece desconocido; no convertir actividad, frecuencia o importes procesados en ahorro.

**Recuperación:** conservar lector/versión anterior y evidencia de cambio; pausar solo el efecto dependiente; restaurar en entorno aislado cuando proceda y conciliar efectos externos antes de reactivar. Una copia de base no acredita respaldo de los originales. El registro privado deja qué cambió, cómo se probó, qué falta, quién continúa y la referencia al Plan/contrato consumidos.

### 15.11. Fuentes oficiales de diseño

Consultadas el 11/12/2026. Respaldan capacidades y límites documentados; no certifican acceso ni activación en la cuenta de Dreamcatcher. No se fija aquí tasa fiscal, vencimiento ni fecha legal nueva.

1. [Alegra: autenticación API](https://developer.alegra.com/reference/autenticaci%C3%B3n).
2. [Alegra: límites de solicitudes](https://developer.alegra.com/reference/l%C3%ADmite-de-request).
3. [Alegra: eventos, firma y recuperación de webhooks](https://developer.alegra.com/reference/descripci%C3%B3n-general).
4. [Kross: integración con software externo y funciones hoteleras](https://www.krossbooking.com/es/hotel-business).
5. [Hacienda de Costa Rica: estructuras de comprobantes electrónicos](https://atv.hacienda.go.cr/ATV/ComprobanteElectronico/frmAnexosyEstructuras.aspx).
6. [Supabase: vistas y permisos del consultante](https://supabase.com/docs/guides/database/views).
7. [Supabase: seguridad por filas](https://supabase.com/docs/guides/database/postgres/row-level-security).
8. [Supabase: acceso a archivos](https://supabase.com/docs/guides/storage/security/access-control).

### 15.12. Dirección financiera 2027 y respuestas trazables

**Mandato y estado.** TORO coordina el circuito financiero completo mediante `finance_controls`, FIONA y los responsables vigentes. **100 % de coordinación** es el objetivo de cubrir cada proceso financiero inventariado con responsable, fuente, control, excepción y siguiente acción; no significa disponer ya de todos sus datos, certificar todos los saldos ni ejecutar todas las decisiones.

**90 % de autonomía** conserva la definición del contrato de medición vigente: casos rutinarios elegibles verificados sin corrección administrativa humana, en una ventana de **30 días**, ponderados por minutos de la línea base. El numerador suma esos minutos para los casos que cumplen el criterio; el denominador, para todos los elegibles del mismo corte. Se mide aparte la meta de **90 % de reducción de horas rutinarias de socios**, incluyendo revisión, retrabajo e interrupciones. Registrar la carga por rol: trasladarla al personal no acredita autonomía ni ahorro total. La elegibilidad se fija antes de medir; mostrar exclusiones por facultad, bloqueos y cobertura desconocida, sin retirar casos difíciles para mejorar el porcentaje. Sin línea base o denominador válido, conservar el resultado sin dato; tareas, respuestas o pasadas no sustituyen estas métricas. Esta revisión no acredita valores alcanzados.

La cobertura incluye ventas/servicios, comprobantes, cobros, anticipos, compras, recepciones/envíos, proveedores, bancos, tarjetas, procesadores/comisiones, impuestos, nómina, activos/inventario, deuda, vinculadas/patrimonio, cierre, presupuesto y caja futura. Se presenta en las siete subvistas existentes. Coordinar permite preparar y avanzar el trabajo autorizado; comprometer compras, aceptar comprobantes fiscales, presentar declaraciones, ejecutar nómina, mover dinero, contabilizar o cerrar conserva su facultad y comprobante propios.

#### Histórico, apertura y autoridad de evidencia

Cuando un documento histórico carezca de vínculo verificable con reservas, revisar la evidencia sin generalizar esa condición a todo el universo. Las declaraciones e incidencias concretas conservan su procedencia en el expediente privado. No se presume que una factura histórica sea fiable para saldos actuales por existir en Alegra o en un índice, ni que sea falsa por carecer de referencia. Clasificar cada relación como comprobada, candidata, descartada con motivo o pendiente; admitir operaciones legítimas sin reserva.

Las relaciones financieras son varias a varias: una factura puede cubrir varios servicios o reservas y recibir varios cobros; una reserva puede tener varios comprobantes, anticipos, notas y reembolsos; un lote puede liquidar varias operaciones. Conservar identidad nativa, fecha de emisión/pago/estancia, moneda, aplicaciones, residual y soporte. No unir por parecido de nombre/importe/fecha, llenar referencias retrospectivas por defecto, reemplazar un comprobante histórico ni duplicar ingresos para cuadrar. La ficha `PortalCase` presenta estos vínculos canónicos cuando el lector los entregue; no los crea ni sustituye el libro contable.

Las dimensiones económica, fiscal, de cobro, liquidación y registro contable son independientes según la naturaleza del hecho. La trazabilidad no exige esperar cobro o abono bancario para registrar una venta a crédito, un anticipo o una compra devengada conforme a su contrato y revisión aplicables. Una referencia bancaria ausente impide confirmar el banco; un estado fiscal ausente impide afirmar esa aceptación. No bloquean por sí solos extracción, clasificación candidata o trabajo permitido. La IA se abstiene de la conclusión afectada y conserva la siguiente unidad segura.

Antes de usar el histórico, contrastar moneda, entidad, corte y semántica con la fuente. Una línea genérica o referencia vacía limita la atribución; un documento cerrado o un recibo interno no acredita por sí solo abono bancario. Un mes abierto/virtual no demuestra cierre, y una lista vacía de importaciones de apertura no demuestra saldo cero. Si un reporte de antigüedad devuelve cortes incompatibles con lo solicitado, mantenerlo fuera de la decisión hasta validar su respuesta. Un pronóstico consultado hoy conserva la antigüedad de sus insumos; recuperar originales recientes no vuelve vigente una normalización anterior.

Quovis conserva el original y la emisión que le correspondan; Hacienda su estado fiscal; Alegra sus registros; Kross su operación; bancos/procesadores la liquidación. No sustituir la emisión vigente ni corregir documentos por esta revisión. Recuperación, validación e importación de archivos son etapas diferentes de aceptación por el consumidor y paridad completa. Continuar desde manifiesto/recibo/cursor vigentes, sin repetir un censo ya recuperado. Una fuente inaccesible permanece desconocida.

#### Preguntas que desbloquean el trabajo

FIONA prepara las preguntas financieras sobre el expediente existente y verifica si una respuesta previa sigue vigente. Hoy muestra «Necesito tu respuesta», Trabajo filtra el mismo conjunto y Dinero abre el detalle permitido. Aplicar el [contrato de respuesta versionada](TORO_OWNER_ATTENTION_PAYFLOW_V1.md#respuestas-del-dueño-sobre-el-mismo-caso--diseño-del-11122026): dato, evidencia, propuesta o excepción; opciones y razón de recomendación, entrada libre, «No sé» o asignación permitida. No enviar al dueño tareas que pueda resolver el equipo dentro de sus facultades.

Ejemplos de preguntas admisibles: qué entidad o uso económico corresponde a una compra; dónde está un soporte; si una relación candidata tiene evidencia adicional; quién puede verificar una recepción; o qué supuesto de presupuesto desea adoptar Dirección. La respuesta conserva actor, ámbito, caso, propuesta/revisión, efecto descrito y recibo. Una atribución declarada sigue pendiente de comprobación cuando la contabilidad la exija. Respuesta informativa, autorización, ejecución, conciliación y cierre mantienen estados propios; ninguna opción recomendada está preconsentida.

#### Hitos dentro de los carriles existentes

Las fechas son objetivos operativos, no vencimientos fiscales ni prueba de cumplimiento. La prioridad es trazabilidad suficiente para operar y resolver excepciones; no reconstruir todo el pasado como condición artificial de cada operación corriente. RICO coordina y da seguimiento a recepción/logística; Recepción y el personal designado aportan y verifican hechos físicos, Gerencia valida el cierre corriente y el contador autorizado revisa los efectos contables. Los nombres de agentes no certifican ejecución física ni un proceso persistente.

| Corte objetivo | Unidad y responsable funcional | Criterio de aceptación |
| --- | --- | --- |
| Hasta el 16/12/2026 | FIONA y Dirección fijan alcance; SOBRESITO documenta contratos y dependencias | Congelar el alcance de la primera entrega, definiciones, fuentes, responsables, preguntas y pruebas. Registrar faltantes; no congelar operaciones, llegada de evidencia ni correcciones justificadas. Cambios materiales posteriores tienen versión e impacto explícitos. |
| 17–31/12/2026 | Pilotos existentes de compra/recepción/conciliación y venta/estancia/cierre; FIONA, Recepción, Gerencia y contador autorizado; RICO coordina logística | Probar un caso elegible de cada circuito con originales, aplicaciones, diferencias y recuperación; repetir con excepción y otro perfil permitido/denegado. Preparar cierre y apertura por entidad/cuenta/moneda con pendientes asignados. No producir compras, pagos o asientos reales solo para llenar una prueba. |
| 01/01/2027 | Inicio objetivo de operación gobernada; responsables de cada flujo | Solo capacidades aceptadas por usuario/destino; captura trazable y procedimiento manual útil para dependencias pendientes. Apertura identificada como provisional o aceptada según su revisión. El inicio no certifica cierre anual definitivo ni reconstrucción histórica completa. |
| Enero de 2027 | FIONA y contador autorizado continúan cierre previo y apertura | Incorporar soportes de fin de diciembre recibidos después, conciliar saldos y resolver/explicar diferencias; versiones y ajustes autorizados enlazados al período correcto. No mover el gasto al nuevo año por la fecha de recuperación del archivo. |
| 31/01/2027 | Dirección, FIONA y SOBRESITO revisan el piloto | Medir autonomía real, cobertura, exclusiones, bloqueos, calidad y costo frente a la línea base; decidir qué capacidad conservar, corregir o ampliar. La fecha no presume alcanzada la meta del 90 %. |
| Durante 2027 | TORO prioriza mejoras; FIONA y SOBRESITO aceptan cada capacidad | Ampliar autonomía por flujo después de pruebas reales, permisos y recuperación; evaluar cobertura, calidad, costo y tiempo frente a línea base. La meta del 90 % no habilita efectos excluidos. |

**Pruebas adicionales.** Una factura histórica sin reserva no se enlaza automáticamente; varias reservas/documentos/pagos conservan aplicaciones y residuales. La declaración del dueño no sustituye prueba externa. Una respuesta duplicada, concurrente o de versión antigua no cambia dos veces el registro ni aprueba otro efecto. Un saldo de apertura incompleto permanece provisional y el cierre del ejercicio anterior admite soportes posteriores sin perder linaje. Si un hito llega sin su gate, publicar el estado real y continuar las unidades permitidas.

**Medición propuesta.** Cobertura de procesos con control y responsable sobre el universo inventariado; captura con excepciones registradas; vínculos y documentos/importe con trazabilidad comprobada por moneda/período; conciliación; preguntas resueltas que desbloquearon trabajo; correcciones y reaperturas; autonomía ponderada y horas rutinarias según la definición anterior; costo y tiempo humano por rol. Capturar el 100 % con campos pendientes no acredita el 100 % de evidencia, vínculos o conciliación. Exponer los pendientes y excluidos junto al denominador. Diseño registrado, código probado, servicio publicado, uso aceptado y autonomía medida se acreditan por separado.

### 15.13. Mapa de fuentes y qué falta por recuperar

**Dirección del 11/12/2026.** Detectar las fuentes que puedan explicar ingresos, gastos, saldos, compromisos y diferencias. La unidad del inventario es una fuente concreta por cuenta, entidad, custodio y período; una aplicación puede contener varias. Ampliar el mapa privado del expediente `finance_controls`, enlazado a los directorios, contratos y manifiestos existentes. No crear una base de documentos o una contabilidad adicional. Esta sección fija el método; los hallazgos, cuentas, ubicaciones privadas y recibos de cada lectura se mantienen en su ámbito autorizado.

| Familia que se debe investigar | Información que puede aportar |
| --- | --- |
| Reservas, recepción y servicios | Reservas/folios, noches, cargos, anticipos, cobros, saldos operativos, extras, anulaciones, devoluciones, cierres y cambios. Conservar la diferencia entre fecha de estancia y de cobro. |
| Caja y comprobantes físicos | Arqueos, cierres de turno, fondos, recibos, vales, depósitos, faltantes/sobrantes y persona que verificó el efectivo. Una foto de caja no demuestra por sí sola el saldo. |
| Bancos y transferencias | Estados completos, movimientos, saldos inicial/final, SINPE, depósitos, cargos, intereses, moneda y titularidad; ambas partes de un traspaso interno. |
| Tarjetas y financiamiento | Estados y cortes, compras, cuotas, intereses, comisiones, pagos de tarjeta, contratos de crédito, principal, garantías y calendario documentado. Pagar la tarjeta no repite el gasto de la compra. |
| Datáfonos y procesadores | Transacciones, vouchers, lotes, liquidaciones, bruto/neto, comisiones, retenciones, reservas, liberaciones, reversos, contracargos y abonos bancarios. |
| Canales de venta y agencias | Reservas, liquidaciones, facturas de comisión, promociones, cancelaciones, tarjetas virtuales, reembolsos, contratos y cobros de agencias, grupos o retiros. Su reporte de venta no confirma banco. |
| Emisión, impuestos y contabilidad | Originales XML/PDF, aceptaciones/rechazos, notas, recibos, libros, asientos, saldos, aperturas, declaraciones y pagos fiscales. Emisor, autoridad fiscal y sistema contable conservan pruebas diferentes. |
| Compras, proveedores y envíos | Cotizaciones, pedidos, autorizaciones, facturas/notas, estados del proveedor, guías, fletes, aduanas, entregas, cantidades recibidas, daños, devoluciones y descuentos. |
| Inventario, activos y obras | Conteos físicos, movimientos, consumos, mermas, activos, facturas de adquisición, reparaciones, mejoras, contratos y soporte para valoración/depreciación revisada. |
| Personal y servicios independientes | Contratos, asistencia/turnos, novedades, planilla, comprobantes de pago, cargas sociales, seguros, vacaciones, liquidaciones y facturas de prestadores. No confundir una persona en el directorio con una relación laboral. |
| Contratos, permisos y obligaciones | Alquileres, servicios públicos, pólizas, créditos, licencias, concesiones, tasas, municipalidad, obligaciones turísticas y vencimientos con soporte. El importe presupuestado no demuestra deuda exigible. |
| Socios y otras entidades | Aportes, retiros, préstamos, reembolsos, gastos personales pagados por la empresa y operaciones entre entidades, con titularidad, propósito y autorización propios. |
| Ventas adicionales y operadores | Restauración, experiencias, transporte, actividades y terceros; prestación, precio, costo, comisión, reparto y liquidación al operador. |
| Tecnología y crecimiento | Suscripciones, nube/IA, telefonía, plataformas, dominios, publicidad y facturación por uso; contrato, consumo, centro de costo, renovación y soporte de pago. |
| Custodia y archivos históricos | Correo, WhatsApp, Dropbox, Airtable, Drive, archivos del contador, hojas de cálculo y papel pueden custodiar originales o copias de las familias anteriores. Su canal de llegada no cambia la autoridad del hecho. |

No se presupone que cada familia tenga una cuenta activa, ni se accede a un ámbito personal por descubrir allí un posible soporte del negocio. Si una fuente no aplica, justificarlo con la comprobación correspondiente; conservar «Por comprobar» cuando solo exista una posibilidad. Datos bancarios completos, nómina, identificaciones, mensajes y adjuntos quedan fuera del Plan público y de las vistas generales.

#### Lo mínimo que debe decir cada fuente

Conservar identidad de origen y ubicación autorizada; entidad/titular/negocio; qué hecho acredita; sistema original, custodio, copia y destino normalizado; tipos de información; períodos extremos y huecos; fecha de consulta y de los datos; moneda; acceso observado y límite/paginación; última revisión/hash/recibo; responsable; siguiente acción concreta. Una fuente de saldos puede necesitar varias cuentas/períodos, sin duplicar el documento al que apuntan. Los campos desconocidos quedan pendientes, no se completan por suposición.

| Estado visible | Qué se ha comprobado | Qué sigue pendiente |
| --- | --- | --- |
| Consultada | Se leyó contenido de la fuente identificada en el corte indicado | La lectura puede ser una muestra; cobertura, extracción, conciliación y aceptación se acreditan aparte. |
| Localizada | Existe un archivo, mensaje, cuenta o referencia identificable | Abrir el original permitido y comprobar qué contiene y qué período cubre. |
| Por comprobar | La fuente es una posibilidad o una referencia histórica sin revalidar | Comprobar existencia, titularidad, pertinencia y acceso antes de usarla. |
| No disponible | Una lectura intentada quedó impedida, con causa observada | Resolver solo la dependencia necesaria y continuar otras fuentes. No significa que el dato o saldo no exista. |

El estado siempre lleva fecha y alcance. Por separado registrar si el acceso fue probado ahora, solo consta históricamente o aún no se intentó. Una herramienta expuesta, una cuenta configurada y un documento legible son pruebas distintas. Un resultado vacío conserva consulta, filtros, límites y cobertura; no prueba inexistencia ni monto cero.

#### Recuperación y preguntas que sí ayudan

Priorizar el original que permita resolver una diferencia o preparar cierre/apertura. Retomar el cursor y la revisión ya guardados, buscar el faltante en los custodios autorizados y contrastar duplicados por identidad/versiones antes de volver a importar. Un PDF enviado por correo y guardado en Dropbox es un mismo soporte con dos ubicaciones, no dos movimientos. Un total del procesador se relaciona con sus transacciones y banco; no se suma otra vez como venta.

La IA propone dónde buscar, extrae campos, agrupa copias y formula la pregunta pendiente. Los importes y vínculos financieros se comprueban con originales y reglas reproducibles. La fila visible responde **«Qué tenemos», «Qué falta» y «Siguiente paso»**; el usuario puede ampliar período y fuente. Aplicar el [lenguaje de preguntas cortas](TORO_OWNER_ATTENTION_PAYFLOW_V1.md#preguntas-cortas-y-respuestas-claras): «¿Dónde está el comprobante?» solo después de buscarlo, o «¿De qué fue este gasto?» cuando el origen no permite saberlo. Pedir lo mínimo al responsable capaz de resolverlo; no repetir preguntas vigentes ni presentar envío, reasignación o guardado que aún no existen.

**Aceptación.** Otra persona autorizada puede abrir la referencia, distinguir original/copia/cálculo, explicar el período disponible y el faltante, y continuar desde el mismo caso sin repetir el barrido. Informar número de fuentes consultadas/localizadas/pendientes dentro del universo inventariado, con cuentas y períodos cubiertos; no declarar «todas las finanzas detectadas» o «todo conciliado» por tener un catálogo amplio. El diseño del mapa, su lector en el Portal, la recuperación de originales y el uso contable tienen estados propios.

### 15.14. Cierre diario inteligente, evolución del reporte y aprendizaje histórico — 15/12/2026

**Dirección adoptada; implementación y aceptación pendientes.** El propietario amplía el detalle del reporte de caja y pide que TORO mejore su utilidad con los casos del tiempo. Este trabajo pertenece al mismo frente financiero, a la tarea de caja vigente y a los objetos de cierre, partidas, preguntas y evidencias de §15.4. Se concreta aquí el aprendizaje de §15.8 y del [modelo cognitivo, §17](TORO_BRAIN_COGNITIVE_OPERATING_MODEL_V1.md#17-learning-and-generalization). El documento define comportamiento; cada capacidad acredita por separado implementación, uso con fuentes vigentes y resultado medido.

#### Un expediente, detalle a demanda

El reporte es una vista versionada del cierre existente dentro de **Dinero → Cierres**, con síntesis en Resumen. Portal, informe descargable y WhatsApp muestran la misma identidad, versión y estado. Un mensaje resumido permite abrir el detalle autorizado. El reporte completo puede ser más extenso cuando ayuda a revisar; la brevedad de una alerta no limita la evidencia del expediente.

El núcleo siempre visible contiene fecha de negocio, zona y hora del corte, propiedad/caja/turno, persona que contó, preparador/revisor, versión, cobertura, efectivo por moneda, diferencias, pendientes y siguiente acción. Distinguir momento del hecho, corte de la fuente, captura, conteo físico y publicación. Editar hoy un cierre anterior conserva su fecha de negocio.

| Bloque del reporte | Contenido y condición de uso |
| --- | --- |
| Resumen y cobertura | Estado de la revisión, fuentes esperadas/recibidas, corte y alcance de cada una, exclusiones y hasta tres decisiones prioritarias. La evidencia incompleta sigue visible. |
| Caja física por moneda | Apertura comprobada, entradas, salidas, esperado al corte, conteo observado, puente horario, diferencia y referencias. Separar saldo registrado de efectivo contado. |
| Cobros por medio | Cantidad e importe original por efectivo, tarjeta, SINPE, transferencia u otro medio, separados por cuenta/terminal, moneda y estado de comprobación. |
| Liquidaciones y bancos | Cobros, lote, bruto, deducciones y ajustes documentados, neto esperado, abono observado, asignaciones y residual. Cada tramo conserva sus fechas y prueba. |
| Compras y caja chica | Concepto, propósito, soporte, medio, autorización, gastos elegibles y reposición propuesta. Un traslado propio no se convierte en ingreso o gasto. |
| Documentos y contabilidad | Relación con cargos, facturas/notas y registros contables; emisión, estado fiscal, pago y contabilización conservan estados independientes. |
| Diferencias y trabajo pendiente | Importe/moneda, antigüedad, causa comprobada o hipótesis, dato faltante, responsable, siguiente acción y evidencia de resolución. |
| Compromisos | Obligaciones o revisiones con fecha comprobada, responsable y vínculo al evento existente cuando corresponda. Calendar no acredita pago o cierre. |
| Historia y aprendizaje | Casos comparables, cambios desde la versión anterior, mejoras propuestas, pruebas y efecto observado. Explicar cuándo no hay base comparable. |

La adaptación puede reorganizar o ampliar bloques, idioma y explicación. Conserva todas las monedas, diferencias materiales, campos obligatorios y definiciones. **Cero comprobado, dato desconocido y no aplicable son valores distintos.** Las filas con dato ausente no desaparecen para mejorar la apariencia.

#### Cálculo reproducible y reglas de caja

Calcular en decimal o unidades menores de moneda con precisión y redondeo documentados. Conservar valor original y procedencia; una representación de coma flotante no modifica el efectivo observado ni autoriza una tolerancia financiera nueva.

Para cada caja y moneda, con intervalo explícito:

- **Esperado al corte = apertura comprobada + entradas de efectivo − salidas de efectivo.**
- Si el conteo ocurre después: **contado reconstruido al corte = conteo posterior − entradas posteriores + salidas posteriores.**
- **Diferencia = contado reconstruido al corte − esperado al corte.** Positivo significa exceso respecto de lo esperado y negativo faltante respecto de lo esperado; ninguno demuestra causa o responsabilidad.
- Si falta apertura o un movimiento del puente, mostrar el cálculo parcial o no determinable y el dato necesario. Tarjetas, SINPE y transferencias a cuentas bancarias no entran en la caja física por ser cobros del hotel.
- **Neto esperado de liquidación = bruto − deducciones documentadas + ajustes documentados.** Verificar qué devoluciones/ajustes ya contiene el bruto para no contarlos dos veces; admitir relaciones de varios lotes a varios abonos.
- No sumar monedas. Una conversión analítica conserva propósito, tasa, fecha/fuente, redondeo y moneda original, y se distingue de la conciliación.

El perfil privado vigente conserva el corte, fondo objetivo, umbral de aviso y facultades del hotel. El fondo objetivo no sustituye apertura ni conteo; una reposición requiere gastos elegibles, diferencias explicadas y aprobación aplicable. Recepción identifica persona y turno que cuentan; el dispositivo o una fotografía no acreditan identidad. No exigir foto por rutina. La revisión de Mauricio corresponde a la versión exacta del cierre; una corrección conserva el original y exige revisión de la nueva versión, sin alterar silenciosamente el período aceptado.

#### Estados, datos y conexión con el circuito existente

Mantener dimensiones separadas para evidencia, PMS, efectivo/banco, conciliación, documento fiscal, contabilidad, cierre y comunicación. Una factura de contado, un cobro en PMS o un aviso entregado no acreditan por sí solos abono bancario, asiento ni aceptación del cierre.

Reutilizar §15.5 para originales y captura incremental de los tres perfiles observados en las muestras Kross: caja, resumen por medio y detalle de pagos. Validar su correspondencia con pantalla nativa, filtros y alcance antes de acreditar la captura recurrente. Contrastar la misma base temporal/monetaria y conservar discrepancias de cobertura; no imponer que los tres reportes midan el mismo universo. El medio etiquetado puede referir una cuenta/terminal: comprobar su semántica antes de inferir moneda. La identidad de pago se resuelve con el origen; reserva, fecha e importe no se convierten en clave única. Revisiones y reenvíos preservan idempotencia y evidencia original.

El expediente enlaza operación/servicio, cargo/cobro, voucher/lote, banco, emisión fiscal y contabilidad según los hechos disponibles. Las conversaciones aportan instrucciones y soportes con referencia, autor, fecha y alcance; una respuesta de chat no reemplaza la prueba que exige el hecho. Los archivos y datos privados permanecen en custodia autorizada. No crear otra tabla de caja, otro libro de aprendizaje, otra cola o un horario adicional por esta ampliación.

Los recordatorios contables se dirigen a la responsable administrativa Carolina o al grupo de Administración autorizado; los recordatorios de pagos corresponden a Carolina. La revisión del cierre de Mauricio es una responsabilidad distinta. Resolver destinatarios e identidades en el ámbito privado, sin copiar datos bancarios a grupos operativos. Calendar proyecta compromisos con fecha verificada del mismo caso según el contrato de Google Workspace del Plan. Antes de recordar, revisar estado, evento y último aviso; reprogramar el vínculo existente cuando corresponda. La documentación de esta dirección no activa envíos.

#### IA que ayuda a comprender y resolver

| Capacidad | Resultado útil | Validación |
| --- | --- | --- |
| Extracción y recuperación | Ubicar documento y campo faltante con menos digitación | Fuente/ubicación por campo, moneda/fecha/identidad comprobadas y abstención ante conflicto. Preferir datos estructurados. |
| Propuestas de relación | Encontrar candidato PMS–voucher–lote–banco–factura | Referencias y regla de emparejamiento; candidato hasta satisfacer el criterio determinista y autoridad aplicable. |
| Explicación de diferencia | Mostrar qué componente explica el importe y qué falta | Usar componentes calculados y citar evidencia. Separar causa comprobada, hipótesis y siguiente comprobación. |
| Casos semejantes y anomalías | Priorizar hechos repetidos o inusuales | Alcance y cobertura comparables; señal no equivale a error, fraude o desempeño del personal. |
| Pregunta mínima | Pedir el dato que realmente desbloquea el caso | Buscar primero en fuentes autorizadas; no volver a pedir un archivo disponible ni repetir una respuesta vigente. |
| Resumen y navegación | Explicar al rol lo necesario y abrir el detalle | Misma versión, permisos y fuente; no ocultar diferencias ni inventar botones/acciones disponibles. |
| Mejora del proceso y escenarios | Proponer formato, mapeo o previsión más útil | Evaluación, supuestos, rango y costo; estimación separada del saldo o abono observado. |

La IA interpreta y propone sobre cálculos reproducibles. Su confianza no suple evidencia ni otorga facultades. Importes, filtros, identidad material, conciliación, permisos y transiciones de aceptación conservan validación comprobable. Resolver alcance y acceso antes de recuperar contexto; el reporte no expone al modelo ni a otra audiencia datos ajenos al caso.

#### Aprender de los casos sin reescribir el pasado

Cada aprendizaje conserva caso y referencias, hecho/resultado, momento del hecho y del conocimiento, hipótesis/causa, alcance, versión de regla/formato, propuesta y evaluación. Se registra dentro de los objetos vigentes y sus recibos; no exige nueva base de memoria.

**Ciclo:** observación o corrección → contraste y resolución → propuesta de mejora → casos y contraejemplos → revisión competente → versión vigente → uso permitido → medición → conservar o revertir. Una instrucción estable del propietario puede fijar una regla de su ámbito sin esperar repetición artificial; una excepción puntual conserva ese alcance. Repetir copias del mismo documento no produce casos independientes.

Para comparar, comprobar propiedad/caja, moneda, corte, fuentes/cobertura, período, tratamiento de reversos/traspasos y versión del cálculo. Ocupación, canal o día de semana sirven solo si están verificados y son pertinentes. Un día sin archivo o sin filas no se trata como actividad cero hasta verificar cobertura y semántica de la fuente.

En una evaluación histórica, fijar qué información estaba disponible en cada corte. Las correcciones futuras sirven para evaluar el resultado; no se presentan como conocimiento disponible entonces. Reservar casos posteriores o distintos para comprobar generalización y evitar medir la mejora sobre los mismos ejemplos que originaron la regla.

| Caso de aprendizaje | Regla útil que debe evaluarse | Generalización indebida que debe evitarse |
| --- | --- | --- |
| Precio excepcional de un servicio | Mantener autorización, folio y total de ese caso | Cambiar la tarifa general por una excepción. |
| Propósito informado de una compra | Vincular la declaración con el documento correcto | Clasificar todas las compras parecidas del mismo proveedor. |
| Signos o monedas contradictorios | Detectar conflicto y recuperar original/semántica | Invertir el signo o moneda para forzar coincidencia. |
| Fila de apertura en una exportación | Tratarla como control histórico del reporte | Contarla como cobro o arqueo actual. |
| Caja y pagos con cobertura distinta | Explicar el puente de ámbito y fecha | Declarar faltante o duplicado por diferencia de totales. |
| Liquidación posterior al cobro | Conservar fechas y desfase documentado | Dar por recibido un abono futuro. |

Las mejoras reversibles de texto, búsqueda o agrupación pueden aplicarse dentro de facultades existentes y comprobarse. Cambios de política económica, criterios contables, destinatarios, permisos o ejecución financiera requieren su autoridad específica. Una mejora del modelo no revoca controles anteriores ni acepta por sí sola un cierre.

#### Entrega, aceptación y medición

La secuencia reutiliza la tarea de caja y los carriles de fuentes/Portal/PayFlow existentes:

1. **Reporte de referencia:** producir la vista detallada de un corte real con originales, cobertura y faltantes explícitos. Responsable funcional FIONA; Recepción aporta el conteo; Mauricio revisa la versión.
2. **Proyección coherente:** mismo caso, versión y preguntas en Portal e informe autorizado; WhatsApp conserva referencia y estado real de entrega. SOBRESITO integra con revisión funcional de FIONA.
3. **Asistencia comprobada:** evaluar extracción, explicación y recuperación sobre conflictos, excepciones y casos resueltos del ámbito permitido. Registrar aciertos, errores y abstenciones.
4. **Evolución continua:** incorporar novedades al coordinador vigente; comparar mejoras con una base definida y revertir las que empeoren exactitud, privacidad, costo o trabajo humano. No activar un nuevo programador.

Además de §15.10, comprobar: apertura ausente no convertida a cero; conteo tardío con puente incompleto; signos/monedas en conflicto sin corrección silenciosa; día sin filas con cobertura desconocida; reenvío sin otro cierre; nueva versión sin heredar la aceptación anterior, conservando revisión y aceptación históricas; excepción de precio sin cambiar política; recordatorio contable dirigido al rol correcto sin duplicarlo; reporte reducido sin ocultar diferencias; y rechazo de lectura por otro ámbito. La aceptación operativa conserva el objetivo de dos cortes diarios distintos y consecutivos aceptados según el SOP; una simulación o este documento no los acredita.

Medir con fuente, período y denominador: cierres completos/esperados; aceptados/preparados; diferencias abiertas y resueltas por moneda; antigüedad de abiertos; correcciones tras aceptación; minutos reales de preparación/revisión; preguntas repetidas; propuestas IA correctas/revisadas, abstenciones y falsos emparejamientos; demora de fuentes/recuperación y costo por cierre aceptado. Separar cobros y devoluciones al medir importes conciliados para evitar cancelaciones engañosas. Pronóstico se evalúa aparte del dinero observado. No declarar mejora por aumentar reportes, reglas, alertas o llamadas de IA.

**Reversión y límite de esta entrega.** El cambio documental es reversible por Git; la adenda privada conserva preimagen, revisión y recibo. Las mejoras de formato/regla preservan versión anterior y vigencia. No modifica por sí mismo movimientos, asientos, precios, permisos, envíos, despliegues ni estados de cierres. Cada siguiente unidad debe entregar un resultado observado dentro de este mismo expediente.


### Dirección gerencial transversal — R42

FIONA aplica el mandato gerencial de TORO en ámbitos personales y empresariales autorizados: además de controlar, busca crecimiento rentable, ahorro, liquidez, aprovechamiento de activos y prevención anticipada. Reutiliza Resumen, Cobros, Pagos, Conciliación, Cierres, Resultados y Documentos; no crea módulos, colas ni autoridades adicionales. Gastos, ingresos, calendarios, impuestos, retenciones, instrumentos de cobro, bancos, tarjetas, recompensas, seguros, nómina, socios y PayFlow son capacidades o filtros de los mismos expedientes.

Cada oportunidad o riesgo conserva objetivo, ámbito, fuente, período, moneda, cobertura, impacto estimado, costo, incertidumbre, responsable, siguiente acción y criterio de aceptación. Separar propuesta, autorización, ejecución y beneficio observado. Priorizar por impacto, urgencia, esfuerzo, dependencia y riesgo; usar cálculos deterministas y IA para interpretar, detectar anomalías y explicar escenarios. Comparar resultados antes/después con denominador y revertir cambios que empeoren exactitud, privacidad o costo. El Portal proyecta excepciones y decisiones del mismo caso, sin otra bandeja. No mezclar patrimonios ni inferir permisos por centro de costos; conservar contrapartidas de socios y evidencia privada. No activar automatizaciones, pagos, asientos, despliegues ni consumo incremental por esta adenda.


### Criterios de cierre financiero 2025–2026 — R52

Subordinado al mandato gerencial R42 y a los expedientes vigentes, priorizar 2026 y 2025; incorporar hallazgos históricos elegibles sin desviar el cierre. No crear tareas paralelas. Los siguientes resultados son criterios de aceptación, no logros acreditados:

1. Cobertura bancaria mensual por titular y moneda, con faltantes explícitos.
2. Saldos de apertura y cierre enlazados entre ejercicios.
3. Originales recuperados con hash, período y fuente.
4. Movimientos normalizados y deduplicados contra registro canónico.
5. Tarjetas vigentes e históricas diferenciadas por contrato y titular.
6. Beneficios, tasas y comisiones comprobados con condiciones vigentes.
7. Facturas vinculadas a pagos y movimientos sin duplicar gasto.
8. Ingresos clasificados por origen y beneficiario.
9. Gastos recurrentes y anomalías con ahorro neto comprobable.
10. Préstamos con principal, interés, amortización y residual.
11. Aportes de construcción y contrapartidas documentadas.
12. Salarios y aguinaldos conciliados con planilla y pago; faltantes separados.
13. Dividendos candidatos separados de reembolsos y préstamos.
14. Conciliación bilateral de socios y empresas autorizadas.
15. Kross, emisión fiscal, Alegra y banco enlazados con residual explicado.
16. Impuestos y retenciones con evidencia y calendario.
17. Patrimonio, inversiones, seguros y pensiones por ámbito.
18. PayFlow con obligaciones, caja proyectada y escenarios separados.
19. Escritor privado autorizado con relectura y prueba de aislamiento.
20. Reporte de cobertura y cierre, consumidores y aprendizaje medido, sin emitir balance definitivo antes de aceptación.

Aplicar extracción incremental, hash e identidad de producto; clasificación por titular y beneficiario; SQL determinista; enlace factura-pago; no duplicar abonos de tarjeta; continuidad de saldos; contrapartidas; separación laboral y societaria; beneficios comprobados; calendario existente; anomalías; fiscalidad; rentabilidad por unidad; escenarios; radar de oportunidades; persistencia privada y aprendizaje medible. Mantener originales, permisos y un escritor por efecto. Registrar evidencia, bloqueo, responsable y siguiente acción en el expediente existente. No activar automatizaciones, modificar saldos, desplegar ni ampliar permisos.


### Custodia documental y reconstrucción histórica — R54

Dropbox custodia los originales en la estructura existente por titular, entidad, proveedor, tipo y período; preservar PDF, XML, recibos y adjuntos originales. Supabase mantiene identidad canónica, referencia de origen, hash SHA-256 cuando se verifiquen bytes, alcance privado y vínculos económicos. Gmail/Outlook aportan evidencia; Airtable consume referencias operativas; Alegra conserva autoridad contable y Krossbooking autoridad de reservas. GitHub documenta contratos sin datos privados. No duplicar originales por consumidor ni crear formatos o registros paralelos. Distinguir documento localizado, recuperado, custodiado, verificado y conciliado; no declarar respaldo sin lectura posterior. Priorizar 2026 y 2025 e incorporar historia elegible. No mover originales sin verificar destino y permisos, ni modificar saldos o activar automatizaciones.
