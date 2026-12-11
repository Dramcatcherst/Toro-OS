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
| **Pagos** | Qué obligación tiene soporte, revisión, vencimiento y liquidez prevista | Preparar decisión con importe/moneda, destinatario verificado y evidencia; ejecución depende del writer facultado |
| **Conciliación** | Qué diferencia queda entre PMS, comprobante, liquidación, banco y Alegra | Revisar candidatos y residual, aceptar con facultad y registrar recibo; ninguna coincidencia por IA basta |
| **Cierres** | Estado del conteo, turno, período y preguntas pendientes | CRC/USD separados, cantidades/esperado/diferencia explícitos; cierre aprobado exige la evidencia y revisión del flujo |
| **Resultados** | Ingreso devengado, contribución, costos, presupuesto y rentabilidad por ámbito/canal | Explicar fórmula y cobertura; escenarios de caja de 13 semanas dentro de esta vista y síntesis en Resumen |
| **Documentos** | Qué original existe, cuál falta y qué versión sustenta el caso | Abrir original autorizado, ver extracción/linaje y relacionar; archivo localizado no equivale a contabilizado |

Deuda, impuestos, nómina, activos, inventario, vinculadas, socios y suscripciones se consultan como filtros/subvistas de estas siete según rol. No convertir cada categoría en un menú permanente. Para caja futura, separar saldo inicial confirmado, flujos comprometidos y estimados; ofrecer escenarios con supuestos, probabilidad/fecha justificadas y sensibilidad. No contar dos veces un anticipo ya cobrado y el cobro futuro de la misma reserva.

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

**Métricas propuestas, no resultados observados:** cobertura de evidencia primaria por período/cuenta; conciliación por documento e importe; residual absoluto por moneda; antigüedad de excepciones; tiempo de cierre; retraso de fuentes; duplicados evitados; precisión y corrección de IA; costo por expediente resuelto; error de previsión; tiempo humano y reaperturas. Cada cálculo necesita denominador, ventana, versión y comparación. No declarar ahorro, utilidad completa o porcentaje global por contar tablas o registrar esta estrategia.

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

