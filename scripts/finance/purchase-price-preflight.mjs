// Pure calculation only. The caller must supply evidence already accepted by
// FIONA through the governed runtime; these inputs do not authorize a write.
const SCALE = 100000n;
const SCOPE = ['orgId', 'legalEntityId', 'propertyId'];
const PRODUCT = ['supplierId', 'sku', 'presentation', 'unit', 'currency', 'conditionsKey'];
const required = (value) => typeof value === 'string' && value.length > 0 && value === value.trim();
function requireFields(obj, fields, code) {
  if (!obj || !fields.every((key) => required(obj[key]))) throw new Error(code);
}
function amount(value) {
  if (typeof value !== 'string' || !/^\d{1,18}(?:\.\d{1,5})?$/.test(value)) throw new Error('INVALID_DECIMAL');
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole) * SCALE + BigInt(fraction.padEnd(5, '0'));
}
function fixed(value) { return `${value / SCALE}.${String(value % SCALE).padStart(5, '0')}`; }
function date(value) {
  if (!required(value) || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('INVALID_DATE');
  const d = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(d.valueOf()) || d.toISOString().slice(0, 10) !== value) throw new Error('INVALID_DATE');
}
function rational(numerator, denominator) {
  return { numerator: String(numerator), denominator: String(denominator) };
}
// Rounded display only, never used for arithmetic or comparison.
function rounded(n, d) { return fixed((n * SCALE * 2n + d) / (2n * d)); }
function verify(input, scope) {
  requireFields(scope, SCOPE, 'INVALID_SCOPE');
  requireFields(input, [...SCOPE, ...PRODUCT, 'issuerId', 'fiscalKey', 'lineNumber', 'revision', 'documentRef', 'acceptanceRef', 'description', 'issueDate'], 'MISSING_EVIDENCE');
  if (SCOPE.some((key) => input[key] !== scope[key])) throw new Error('SCOPE_MISMATCH');
  if (input.documentType !== 'purchase_invoice' || input.revisionStatus !== 'current_accepted' || input.adjustmentStatus !== 'no_adjustment_verified' || input.lineType !== 'product') throw new Error('INELIGIBLE_OBSERVATION');
  if (!/^[A-Z]{3}$/.test(input.currency) || !/^[1-9]\d*$/.test(input.lineNumber)) throw new Error('INVALID_IDENTITY');
  date(input.issueDate);
  const [quantity, price, gross, discount, net, tax, total] = ['quantity','unitGross','gross','discount','net','tax','total'].map((key) => amount(input[key]));
  if (quantity <= 0n || quantity * price !== gross * SCALE || discount > gross || gross - discount !== net || net + tax !== total) throw new Error('LINE_ARITHMETIC_MISMATCH');
  return { quantity, net, total };
}
/** Do not infer tax acceptance, settlement, receipt, stock or authorization. */
export function preparePurchasePriceObservation(input, scope) {
  const { quantity, net, total } = verify(input, scope);
  const identity = Object.fromEntries([...SCOPE, ...PRODUCT, 'issuerId', 'fiscalKey', 'lineNumber', 'revision', 'issueDate', 'documentRef', 'acceptanceRef'].map(key => [key, input[key]]));
  return {
    schemaVersion: 'purchase-price-preflight-v1', identity, description: input.description,
    quantity: fixed(quantity), unitNet: rational(net, quantity), unitWithTax: rational(total, quantity),
    displayUnitNet: rounded(net, quantity), displayUnitWithTax: rounded(total, quantity),
    logistics: 'not_allocated', costKind: 'observed_invoice_price', canPersist: false,
    canPost: false, canMoveStock: false, paymentVerified: false,
  };
}
/** Exact same-SKU comparison only, no FX, inferred conversion or cross-supplier equivalence. */
export function comparePurchasePrices(current, prior, scope) {
  const a = verify(current, scope), b = verify(prior, scope);
  if (PRODUCT.some((key) => current[key] !== prior[key]) || prior.issueDate >= current.issueDate ||
      (current.issuerId === prior.issuerId && current.fiscalKey === prior.fiscalKey)) throw new Error('NOT_COMPARABLE');
  const difference = a.net * b.quantity - b.net * a.quantity;
  const abs = difference < 0n ? -difference : difference;
  const denominator = a.quantity * b.quantity;
  return {
    direction: difference > 0n ? 'increase' : difference < 0n ? 'decrease' : 'unchanged',
    absoluteUnitDifference: rational(difference, denominator),
    // Fixed-scale inputs have matching quantity and currency scales; the
    // cross-product quotient above is already expressed in native currency.
    displayAbsoluteUnitDifference: `${difference < 0n ? '-' : ''}${rounded(abs, denominator)}`,
    relativeChange: b.net === 0n ? null : rational(difference, b.net * a.quantity),
    currentRef: current.documentRef, priorRef: prior.documentRef,
    costKind: 'observed_invoice_price', logistics: 'not_allocated', canPersist: false,
  };
}
