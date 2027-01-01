-- FIONA · lectura privada. Parámetros psql org_id y property_id (UUID o
-- SOLO_ORGANIZACION). Un resultado vacío requiere confirmar acceso y alcance.
-- El detalle se agrupa antes de unirlo. No filtrar por fecha de movimiento:
-- una línea puede pertenecer a un extracto con corte en el mes siguiente.
WITH ambito AS (
  SELECT :'org_id'::uuid AS org_id,
         nullif(:'property_id', 'SOLO_ORGANIZACION')::uuid AS property_id
  WHERE :'property_id'::text IS NOT NULL
), cuentas AS (
  SELECT c.id, c.currency, c.status
  FROM finance.bank_accounts c JOIN ambito a ON c.org_id = a.org_id
    AND c.property_id IS NOT DISTINCT FROM a.property_id
), cortes AS (
  SELECT s.*, count(*) OVER (PARTITION BY account_id, currency, cutoff_date) AS repeticiones
  FROM finance.bank_statements s JOIN ambito a ON s.org_id = a.org_id
    AND s.property_id IS NOT DISTINCT FROM a.property_id
), detalle AS (
  SELECT t.statement_id, t.account_id, t.currency,
         count(*) AS filas,
         count(*) FILTER (WHERE direction = 'debit') AS debitos,
         count(*) FILTER (WHERE direction = 'credit') AS creditos,
         sum(amount) FILTER (WHERE direction = 'debit') AS importe_debitos,
         sum(amount) FILTER (WHERE direction = 'credit') AS importe_creditos,
         count(*) FILTER (WHERE direction IS NULL OR direction NOT IN ('credit','debit')
             OR amount IS NULL OR amount < 0 OR signed_amount IS NULL
             OR signed_amount <> CASE WHEN direction = 'debit' THEN -amount ELSE amount END) AS invalidos,
         count(*) FILTER (WHERE classification_status = 'duplicate_exact_source_row') AS duplicados_marcados,
         count(*) FILTER (WHERE classification_status IN ('needs_review','extracted_unclassified')) AS por_clasificar
  FROM finance.bank_transactions t JOIN ambito a ON t.org_id = a.org_id
    AND t.property_id IS NOT DISTINCT FROM a.property_id
  GROUP BY t.statement_id, t.account_id, t.currency
), cruce AS (
  SELECT coalesce(s.account_id,d.account_id) AS cuenta_id, coalesce(s.currency,d.currency) AS moneda,
         s.cutoff_date AS corte, s.reconciliation_status AS estado_origen,
         s.id IS NOT NULL AS hay_extracto, s.repeticiones > 1 AS corte_repetido,
         coalesce(d.filas,0) AS filas_visibles,
         s.transaction_count AS filas_registradas,
         s.debit_count + s.credit_count AS filas_declaradas,
         s.debit_count - coalesce(d.debitos,0) AS delta_debitos,
         s.credit_count - coalesce(d.creditos,0) AS delta_creditos,
         s.closing_balance = s.opening_balance + s.credit_total - s.debit_total AS cuadra_cabecera,
         s.debit_total = coalesce(d.importe_debitos,0) AND
         s.credit_total = coalesce(d.importe_creditos,0) AS cuadran_importes,
         coalesce(d.invalidos,0) AS invalidos,
         coalesce(d.duplicados_marcados,0) AS duplicados_marcados,
         coalesce(d.por_clasificar,0) AS por_clasificar
  FROM cortes s FULL JOIN detalle d ON d.statement_id = s.id
    AND d.account_id = s.account_id AND d.currency = s.currency
)
SELECT coalesce(x.cuenta_id,c.id) AS cuenta, coalesce(x.moneda,c.currency) AS divisa,
       c.status AS estado_cuenta, x.corte, x.estado_origen, x.filas_visibles, x.filas_registradas,
       x.filas_declaradas, x.delta_debitos, x.delta_creditos, x.cuadra_cabecera, x.cuadran_importes,
       x.invalidos, x.duplicados_marcados, x.por_clasificar,
       CASE
         WHEN x.hay_extracto IS NULL THEN 'cuenta_sin_extracto_visible'
         WHEN NOT x.hay_extracto THEN 'detalle_sin_extracto_en_ambito'
         WHEN c.id IS NULL THEN 'cuenta_o_moneda_sin_validar'
         WHEN x.corte IS NULL OR x.corte_repetido THEN 'revisar_corte'
         WHEN x.cuadra_cabecera IS NOT TRUE THEN 'revisar_cabecera'
         WHEN x.invalidos > 0 THEN 'revisar_signo_o_campos'
         WHEN x.filas_registradas IS DISTINCT FROM x.filas_visibles
           OR x.delta_debitos IS DISTINCT FROM 0 OR x.delta_creditos IS DISTINCT FROM 0
           OR x.cuadran_importes IS NOT TRUE THEN 'revisar_detalle'
         WHEN x.duplicados_marcados > 0 THEN 'verificar_duplicados'
         ELSE 'aritmetica_consistente'
       END AS control
FROM cruce x FULL JOIN cuentas c ON c.id = x.cuenta_id AND c.currency = x.moneda
ORDER BY cuenta, divisa, corte;
