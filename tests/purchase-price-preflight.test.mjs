import test from 'node:test';
import assert from 'node:assert/strict';
import { preparePurchasePriceObservation, comparePurchasePrices } from '../scripts/finance/purchase-price-preflight.mjs';

const scope = { orgId: 'synthetic-org', legalEntityId: 'synthetic-entity', propertyId: 'synthetic-property' };
const line = { ...scope, supplierId: 'supplier-a', sku: 'sku-001', presentation: 'pack-1', unit: 'Unid', currency: 'CRC', conditionsKey: 'standard', issuerId: 'issuer-a', fiscalKey: 'synthetic-invoice-2', lineNumber: '1', revision: 'r1', documentRef: 'synthetic-doc-2', acceptanceRef: 'synthetic-acceptance-2', description: 'Synthetic product', issueDate: '2026-12-18', documentType: 'purchase_invoice', revisionStatus: 'current_accepted', adjustmentStatus: 'no_adjustment_verified', lineType: 'product', quantity: '3', unitGross: '10.12345', gross: '30.37035', discount: '0.37035', net: '30', tax: '3.90000', total: '33.90000' };
const prior = { ...line, fiscalKey: 'synthetic-invoice-1', documentRef: 'synthetic-doc-1', issueDate: '2026-12-10', unitGross: '9', gross: '27', discount: '0', net: '27', tax: '3.51', total: '30.51' };
test('preserves exact five-decimal arithmetic, net/tax and no effect authority', () => {
  const r = preparePurchasePriceObservation(line, scope);
  assert.equal(r.displayUnitNet, '10.00000'); assert.equal(r.displayUnitWithTax, '11.30000');
  assert.equal(r.canPersist, false); assert.equal(r.canPost, false); assert.equal(r.canMoveStock, false); assert.equal(r.paymentVerified, false);
});
test('prior comparable price change is exact and does not use rounded display', () => {
  const r = comparePurchasePrices(line, prior, scope);
  assert.equal(r.direction, 'increase'); assert.equal(r.displayAbsoluteUnitDifference, '1.00000');
  assert.equal(BigInt(r.relativeChange.numerator) * 9n, BigInt(r.relativeChange.denominator));
});
test('decrease and unchanged are distinguishable', () => {
  const date = '2026-12-19';
  assert.equal(comparePurchasePrices({...prior, issueDate:date}, line, scope).direction, 'decrease');
  assert.equal(comparePurchasePrices(line, {...line, fiscalKey: 'different', issueDate: '2026-12-10'}, scope).direction, 'unchanged');
});
for (const [name, change] of Object.entries({ otherSku: {sku:'sku-002'}, otherSupplier:{supplierId:'supplier-b'}, otherUnit:{unit:'kg'}, otherPack:{presentation:'pack-12'}, otherCurrency:{currency:'USD'}, otherConditions:{conditionsKey:'promo'}, sameDate:{issueDate:line.issueDate}, sameInvoice:{fiscalKey:line.fiscalKey} })) {
  test(`rejects noncomparable ${name}`, () => assert.throws(() => comparePurchasePrices(line, {...prior,...change},scope), /NOT_COMPARABLE/));
}
for (const [name, change] of Object.entries({ wrongScope: {orgId:'other-org'}, noReceipt:{acceptanceRef:''}, wrongTotal:{total:'33.89'}, unknownDiscount:{discount:null}, zeroQuantity:{quantity:'0'}, floatingInput:{gross:30.37035}, creditNote:{documentType:'credit_note'}, freight:{lineType:'freight'}, replaced:{revisionStatus:'superseded'}, unknownAdjustment:{adjustmentStatus:'unknown'}, invalidDate:{issueDate:'2026-02-30'} })) {
  test(`rejects ${name}`, () => assert.throws(() => preparePurchasePriceObservation({...line,...change},scope)));
}
