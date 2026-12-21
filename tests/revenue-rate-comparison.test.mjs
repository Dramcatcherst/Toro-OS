import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeRateQuote as normalize, compareRateQuotes as compare, evaluateRateBatch as batch, estimateHotelContribution as contribution } from '../src/lib/revenue-rate-comparison.mjs';

export const policy = { now:'2026-10-16T12:00:00Z', maxAgeSeconds:3600, maxSkewSeconds:900, fxMaxAgeSeconds:86400, currency:'USD', mode:'own_channels' };
export function quote(overrides={}) {
  return {
    version:1, quoteId:'sample-a', scopeKey:'synthetic-tenant', dataMode:'synthetic', propertyKey:'sample-property-a', unitKey:'sample-double', category:'private-double', comparisonClass:'sample-private-double-ac', mappingEvidenceRef:'fixture:mapping-a',
    source:{slot:'direct',platform:'direct',sellerKey:'seller-a',listingId:'listing-a',offerId:'offer-a',observedAt:'2026-10-16T11:55:00Z',evidenceRef:'fixture:evidence-a',url:'https://example.invalid/offers/a'},
    availability:'available',stay:{checkIn:'2026-11-10',checkOut:'2026-11-12',allocation:[{adults:2,childAges:[],infants:0,cribs:0}]},
    currency:'USD',price:{kind:'display',amount:'90.00',basis:'unit_night',allMandatoryKnown:true,charges:[{id:'cleaning',kind:'mandatory',included:false,amount:'20.00',basis:'stay'}]},
    terms:{mealPlan:'room_only',cancellationKey:'free-until-2026-11-05-then-full',paymentKey:'pay-2026-11-05',depositKey:'none',minNights:1,eligibility:[]},...overrides
  };
}
function other(change={}) { const q=quote({quoteId:'sample-b',...change}); q.source={...q.source,slot:'booking',platform:'booking',sellerKey:'seller-b',listingId:'listing-b',offerId:'offer-b'}; return q; }
function bad(q,reason) { const r=normalize(q,policy); assert.equal(r.status,'NOT_COMPARABLE'); assert.ok(r.reasons.includes(reason),JSON.stringify(r)); assert.equal(r.presentationTotal,null); }
function modify(fn) { const q=quote(); fn(q); return q; }

test('display amount: two nights plus excluded cleaning = 200, not nightly 90',()=>{ const r=normalize(quote(),policy); assert.equal(r.status,'COMPARABLE'); assert.equal(r.nativeTotal,'200.00'); assert.equal(r.perUnitNight,'100.00'); assert.equal(r.perPersonStay,'100.00'); });
test('included tax is not added again',()=>{ const q=quote(); q.price.charges.push({id:'tax',kind:'mandatory',included:true,amount:'20.71',basis:'stay'}); assert.equal(normalize(q,policy).nativeTotal,'200.00'); });
test('guest_total already includes excluded mandatory charges',()=>{ const q=quote(); q.price.kind='guest_total';q.price.basis='stay';q.price.amount='200.00'; assert.equal(normalize(q,policy).nativeTotal,'200.00'); });
test('provider final total mismatch blocks',()=>bad(modify(q=>q.price.reportedTotal='199.00'),'TOTAL_MISMATCH'));
test('exact decimal arithmetic avoids floating-point loss',()=>{const q=quote();q.price.amount='0.10';q.price.basis='stay';q.price.charges[0].amount='0.20';assert.equal(normalize(q,policy).nativeTotal,'0.30');});
test('zero price is explicit, not a missing value',()=>{const q=quote();q.price.amount='0';q.price.charges=[];assert.equal(normalize(q,policy).nativeTotal,'0.00');});
for (const value of ['',null,undefined,NaN,Infinity,90,'1,000.00','1e3','-10','0.001','9007199254740993']) test(`reject unsafe amount ${String(value)}`,()=>bad(modify(q=>q.price.amount=value),'AMOUNT_INVALID'));
test('unknown mandatory charge blocks even if provider supplies total',()=>bad(modify(q=>{q.price.kind='guest_total';q.price.basis='stay';q.price.charges[0].amount=null;}),'MANDATORY_AMOUNT_UNKNOWN'));
test('incomplete mandatory breakdown blocks',()=>bad(modify(q=>q.price.allMandatoryKnown=false),'MANDATORY_COVERAGE_UNKNOWN'));
test('conditional fees are disclosed, not silently added',()=>{const q=quote();q.price.charges.push({id:'conditional-cleaning',kind:'conditional',included:false,amount:'35.00',basis:'stay'});const r=normalize(q,policy);assert.equal(r.nativeTotal,'200.00');assert.equal(r.status,'CONDITIONAL');assert.equal(r.extras[0].amount,'35.00');});
test('optional service is separate from required guest total',()=>{const q=quote();q.price.charges.push({id:'massage',kind:'optional',included:false,amount:'50.00',basis:'stay'});const r=normalize(q,policy);assert.equal(r.nativeTotal,'200.00');assert.equal(r.status,'COMPARABLE');assert.equal(r.extras.length,1);});
test('duplicate charge IDs block instead of doubling',()=>bad(modify(q=>q.price.charges.push({...q.price.charges[0]})),'DUPLICATE_CHARGE'));
test('included must be boolean, not string false',()=>bad(modify(q=>q.price.charges[0].included='false'),'CHARGE_INVALID'));
test('a nightly price cannot masquerade as final stay total',()=>bad(modify(q=>q.price.kind='guest_total'),'GROSS_TOTAL_BASIS_INVALID'));
test('per-person amount requires an explicit billable count',()=>bad(modify(q=>q.price.charges[0].basis='person_night'),'BILLABLE_COUNT_REQUIRED'));
test('explicit per-person charge does not assume babies pay full rate',()=>{const q=quote();q.stay.allocation[0].infants=1;q.price.charges[0]={id:'breakfast',kind:'mandatory',included:false,amount:'15',basis:'person_night',billableCount:2};assert.equal(normalize(q,policy).nativeTotal,'240.00');});
test('multi-unit quote multiplies unit-night, not stay charges',()=>{const q=quote();q.stay.allocation.push({adults:2,childAges:[],infants:0,cribs:0});assert.equal(normalize(q,policy).nativeTotal,'380.00');});
for(const [a,b] of [['2026-02-30','2026-03-02'],['2026-11-12','2026-11-10'],['2026-11-10','2026-11-10'],['2026-1-10','2026-11-10']])test(`invalid stay ${a}/${b}`,()=>bad(modify(q=>{q.stay.checkIn=a;q.stay.checkOut=b;}),'STAY_INVALID'));
test('civil dates handle leap-year stay without local timezone shifts',()=>{const q=quote();q.stay.checkIn='2028-02-28';q.stay.checkOut='2028-03-01';assert.equal(normalize(q,policy).nights,2);});
test('ages missing means incomplete party, not no children',()=>bad(modify(q=>delete q.stay.allocation[0].childAges),'ALLOCATION_INVALID'));
test('invalid age rejected',()=>bad(modify(q=>q.stay.allocation[0].childAges=[-1]),'ALLOCATION_INVALID'));
test('all-zero party rejected',()=>bad(modify(q=>q.stay.allocation[0].adults=0),'ALLOCATION_INVALID'));
test('room distribution matters even when total people match',()=>{const a=quote(),b=other();a.stay.allocation=[{adults:3,childAges:[],infants:0,cribs:0},{adults:1,childAges:[],infants:0,cribs:0}];b.stay.allocation=[{adults:2,childAges:[],infants:0,cribs:0},{adults:2,childAges:[],infants:0,cribs:0}];assert.ok(compare(a,b,policy).reasons.includes('STAY_MISMATCH'));});
test('order of identical room allocations and child ages does not matter',()=>{const a=quote(),b=other();a.stay.allocation[0].childAges=[3,8];b.stay.allocation[0].childAges=[8,3];assert.equal(compare(a,b,policy).status,'COMPARABLE');});
test('same apparent unit under another tenant blocks',()=>assert.ok(compare(quote(),other({scopeKey:'different-tenant'}),policy).reasons.includes('SCOPE_MISMATCH')));
test('observed and synthetic data never share a ranking',()=>assert.ok(compare(quote(),other({dataMode:'observed'}),policy).reasons.includes('DATA_MODE_MISMATCH')));
test('own-channel comparison requires same property',()=>assert.ok(compare(quote(),other({propertyKey:'other-property'}),policy).reasons.includes('UNIT_MISMATCH')));
test('own-channel comparison requires same unit',()=>assert.ok(compare(quote(),other({unitKey:'different-unit'}),policy).reasons.includes('UNIT_MISMATCH')));
test('competitor comparison requires matching class and evidence',()=>{const b=other({propertyKey:'competitor',unitKey:'competitor-double'});assert.equal(compare(quote(),b,{...policy,mode:'competitors'}).status,'COMPARABLE');b.comparisonClass='private-villa';assert.ok(compare(quote(),b,{...policy,mode:'competitors'}).reasons.includes('COMPARISON_CLASS_MISMATCH'));});
test('missing mapping evidence blocks',()=>bad(modify(q=>q.mappingEvidenceRef=''),'IDENTITY_INVALID'));
for(const field of ['mealPlan','cancellationKey','paymentKey','depositKey']) test(`${field} mismatch yields conditional comparison`,()=>{const b=other();b.terms[field]='different-verified-condition';assert.equal(compare(quote(),b,policy).status,'CONDITIONAL');});
test('member-only discount is not an unconditional winner',()=>{const b=other();b.terms.eligibility=['member-level-2'];b.price.amount='10';const r=compare(quote(),b,policy);assert.equal(r.status,'CONDITIONAL');assert.ok(r.reasons.includes('ELIGIBILITY_MISMATCH'));});
test('minimum stay exceeding request blocks',()=>bad(modify(q=>q.terms.minNights=3),'MIN_STAY_UNSATISFIED'));
test('unknown cancellation terms block',()=>bad(modify(q=>delete q.terms.cancellationKey),'TERMS_INCOMPLETE'));
test('stale quote cannot be current cheapest',()=>assert.equal(normalize(modify(q=>q.source.observedAt='2026-10-16T10:00:00Z'),policy).status,'STALE'));
test('future observation blocks',()=>bad(modify(q=>q.source.observedAt='2026-10-16T12:01:00Z'),'OBSERVATION_IN_FUTURE'));
test('timestamp without timezone blocks',()=>bad(modify(q=>q.source.observedAt='2026-10-16T11:55:00'),'TIMESTAMP_INVALID'));
test('comparison freshness also limits separation between observations',()=>{const b=other();b.source.observedAt='2026-10-16T11:30:00Z';assert.equal(compare(quote(),b,policy).status,'STALE');});
test('source failure differs from no offer',()=>{assert.equal(normalize(quote({availability:'blocked',price:null}),policy).status,'SOURCE_BLOCKED');assert.equal(normalize(quote({availability:'no_offer',price:null}),policy).status,'NO_OFFER_OBSERVED');});
test('no hidden currency default',()=>bad(modify(q=>delete q.currency),'CURRENCY_INVALID'));
test('CRC quote needs FX when presentation is USD',()=>bad(modify(q=>q.currency='CRC'),'FX_REQUIRED'));
test('CRC native total retained with verified directional comparison FX',()=>{const q=quote({currency:'CRC'});q.price={kind:'guest_total',amount:'102050.00',basis:'stay',allMandatoryKnown:true,charges:[]};q.fx={from:'CRC',to:'USD',rate:'0.001959823615873',asOf:'2026-10-16T10:00:00Z',sourceRef:'fixture:fx-not-a-live-rate',purpose:'comparison'};const r=normalize(q,policy);assert.equal(r.nativeTotal,'102050.00');assert.equal(r.presentationTotal,'200.00');});
test('reverse FX direction is never silently inverted',()=>{const q=quote({currency:'CRC'});q.fx={from:'USD',to:'CRC',rate:'500',asOf:policy.now,sourceRef:'fixture:fx',purpose:'comparison'};bad(q,'FX_DIRECTION_INVALID');});
test('fiscal rate cannot be smuggled as comparison FX',()=>{const q=quote({currency:'CRC'});q.fx={from:'CRC',to:'USD',rate:'0.002',asOf:policy.now,sourceRef:'fixture:fx',purpose:'fiscal'};bad(q,'FX_PURPOSE_INVALID');});
test('stale FX blocked',()=>{const q=quote({currency:'CRC'});q.fx={from:'CRC',to:'USD',rate:'0.002',asOf:'2026-10-10T00:00:00Z',sourceRef:'fixture:fx',purpose:'comparison'};bad(q,'FX_STALE');});
test('unknown currency not treated as USD',()=>bad(modify(q=>q.currency='CAD'),'CURRENCY_INVALID'));
test('credentials in source URL rejected and not echoed',()=>{const r=normalize(modify(q=>q.source.url='https://user:password@example.invalid/?token=secret'),policy);assert.equal(r.status,'NOT_COMPARABLE');assert.ok(r.reasons.includes('SOURCE_URL_UNSAFE'));assert.ok(!JSON.stringify(r).includes('password'));});
test('missing evidence blocks',()=>bad(modify(q=>delete q.source.evidenceRef),'SOURCE_INVALID'));
test('identical economic offer via metasearch counts once',()=>{const a=quote(),b=structuredClone(a);b.quoteId='metasearch-copy';b.source.slot='google';b.source.platform='google-hotels';b.source.evidenceRef='fixture:evidence-google';const r=batch(a,[a,b],{...policy,expectedSlots:['direct','google','missing']});assert.equal(r.deduplicatedCount,1);assert.equal(r.rows.length,1);assert.equal(r.coverage.receivedSlots,2);assert.deepEqual(r.coverage.missingSlots,['missing']);assert.equal(r.coverage.complete,false);});
test('same seller offer with conflicting totals is quarantined',()=>{const a=quote(),b=structuredClone(a);b.quoteId='conflict';b.price.amount='10';const r=batch(a,[a,b],{...policy,expectedSlots:['direct']});assert.equal(r.rows[0].status,'NOT_COMPARABLE');assert.ok(r.rows[0].reasons.includes('DUPLICATE_CONFLICT'));assert.deepEqual(r.lowestObservedQuoteIds,[]);});
test('equal numeric IDs on different systems never deduplicate',()=>{const a=quote(),b=other();b.source.offerId=a.source.offerId;b.source.listingId=a.source.listingId;const r=batch(a,[a,b],{...policy,expectedSlots:['direct','booking']});assert.equal(r.rows.length,2);});
test('low nightly headline loses against lower final stay price',()=>{const a=quote(),b=other();b.price.amount='95';b.price.charges=[];const r=batch(a,[a,b],{...policy,expectedSlots:['direct','booking']});assert.deepEqual(r.lowestObservedQuoteIds,['sample-b']);assert.equal(r.rows.find(x=>x.quoteId==='sample-b').differenceFromReference,'-10.00');assert.equal(r.marketBestPriceClaim,false);});
test('incomplete coverage remains visible even when a minimum exists',()=>{const a=quote();const r=batch(a,[a],{...policy,expectedSlots:['direct','booking']});assert.equal(r.coverage.complete,false);assert.equal(r.marketBestPriceClaim,false);assert.equal(r.observationCount,1);});
test('invalid reference cannot rank candidates',()=>{const a=quote();a.price.allMandatoryKnown=false;const r=batch(a,[other()],{...policy,expectedSlots:['booking']});assert.deepEqual(r.lowestObservedQuoteIds,[]);});
test('stale, no-offer and conditional candidates excluded from minimum',()=>{const a=quote(),b=other(),c=other({quoteId:'stale'}),d=other({quoteId:'none',availability:'no_offer',price:null});b.terms.eligibility=['member'];b.price.amount='1';c.source.observedAt='2026-10-10T00:00:00Z';c.source.offerId='stale-offer';d.source.offerId='none-offer';const r=batch(a,[a,b,c,d],{...policy,expectedSlots:['direct','booking']});assert.deepEqual(r.lowestObservedQuoteIds,['sample-a']);});
test('replay yields stable snapshot digest',()=>{const q=quote();assert.equal(normalize(q,policy).snapshotHash,normalize(structuredClone(q),policy).snapshotHash);});
test('input is not mutated',()=>{const q=quote(),before=JSON.stringify(q);batch(q,[q],{...policy,expectedSlots:['direct']});assert.equal(JSON.stringify(q),before);});
test('output does not echo unexpected personal/secret fields',()=>{const q=quote();q.password='DO_NOT_ECHO';q.guestName='PRIVATE_GUEST';const r=batch(q,[q],{...policy,expectedSlots:['direct']});assert.ok(!JSON.stringify(r).includes('DO_NOT_ECHO'));assert.ok(!JSON.stringify(r).includes('PRIVATE_GUEST'));});
test('negative margin is allowed and separated from gross guest total',()=>{const r=contribution({guestTotal:'200',currency:'USD',costCurrency:'USD',tax:'23',commission:'30',processing:'5',operatingCost:'160',evidenceRef:'fixture:costs'});assert.equal(r.status,'ESTIMATE_ONLY');assert.equal(r.guestTotal,'200.00');assert.equal(r.contribution,'-18.00');assert.equal(r.marginPercent,'-9.00');});
test('unknown costs do not become zero',()=>{const r=contribution({guestTotal:'200',currency:'USD',costCurrency:'USD',tax:'0',commission:'0',processing:'0',evidenceRef:'fixture:costs'});assert.equal(r.status,'UNKNOWN');assert.equal(r.contribution,null);});
test('costs in another currency cannot be subtracted silently',()=>{const r=contribution({guestTotal:'200',currency:'USD',costCurrency:'CRC',tax:'0',commission:'0',processing:'0',operatingCost:'10',evidenceRef:'fixture:costs'});assert.equal(r.status,'UNKNOWN');assert.ok(r.reasons.includes('COST_CURRENCY_MISMATCH'));});
test('invalid global policy rejects rather than disabling freshness',()=>assert.throws(()=>batch(quote(),[quote()],{...policy,maxAgeSeconds:Infinity,expectedSlots:['direct']}),/POLICY_INVALID/));
test('bounded batch prevents unlimited execution',()=>assert.throws(()=>batch(quote(),Array.from({length:501},()=>quote()),{...policy,expectedSlots:['direct']}),/BATCH_LIMIT/));

test('metasearch aliases using conflicting FX are not silently merged',()=>{const a=quote({currency:'CRC'});a.price={kind:'guest_total',amount:'100000',basis:'stay',allMandatoryKnown:true,charges:[]};a.fx={from:'CRC',to:'USD',rate:'0.002',asOf:policy.now,sourceRef:'fixture:fx',purpose:'comparison'};const b=structuredClone(a);b.quoteId='fx-alias';b.source.slot='google';b.fx.rate='0.003';const r=batch(a,[a,b],{...policy,expectedSlots:['direct','google']});assert.equal(r.conflictCount,1);assert.deepEqual(r.lowestObservedQuoteIds,[]);});
test('alias age relative to reference cannot be laundered by input ordering',()=>{const a=quote(),b=other(),c=structuredClone(b);c.quoteId='old-alias';c.source.slot='google';c.source.observedAt='2026-10-16T11:30:00Z';for(const inputs of [[b,c],[c,b]]){const r=batch(a,inputs,{...policy,expectedSlots:['booking','google']});assert.deepEqual(r.lowestObservedQuoteIds,[]);}});
test('duplicate quote ID across economic identities cannot become ambiguous winner',()=>{const a=quote(),b=other({quoteId:'sample-a'});const r=batch(a,[a,b],{...policy,expectedSlots:['direct','booking']});assert.ok(r.rows.every(x=>x.reasons.includes('QUOTE_ID_CONFLICT')));assert.deepEqual(r.lowestObservedQuoteIds,[]);});
test('source outside the declared batch cannot win',()=>{const a=quote(),b=other();b.price.amount='1';const r=batch(a,[a,b],{...policy,expectedSlots:['direct']});assert.deepEqual(r.lowestObservedQuoteIds,['sample-a']);assert.deepEqual(r.coverage.unplannedSlots,['booking']);});
test('included mandatory components cannot exceed the stated final amount',()=>bad(modify(q=>{q.price.charges=[{id:'tax',kind:'mandatory',included:true,amount:'500',basis:'stay'}];}),'COMPONENTS_EXCEED_TOTAL'));
test('cross-scope rejection does not return foreign property or price',()=>{const a=quote(),b=other({scopeKey:'other-tenant',propertyKey:'foreign-private-property'});const r=compare(a,b,policy);assert.ok(r.reasons.includes('SCOPE_MISMATCH'));assert.equal(r.presentationTotal,null);assert.ok(!JSON.stringify(r).includes('foreign-private-property'));});
test('unknown payload is rejected without runtime TypeError',()=>{for(const q of [null,undefined,[],{},true,'text'])assert.equal(normalize(q,policy).status,'NOT_COMPARABLE');});
test('session identifiers in source URLs are rejected',()=>bad(modify(q=>q.source.url='https://example.invalid/?sessionid=private-session'),'SOURCE_URL_UNSAFE'));
test('conflicting reference observation invalidates every computed difference',()=>{const a=quote(),alias=structuredClone(a),b=other();alias.quoteId='reference-conflict';alias.price.amount='10';const r=batch(a,[a,alias,b],{...policy,expectedSlots:['direct','booking']});assert.deepEqual(r.lowestObservedQuoteIds,[]);assert.equal(r.referenceStatus,'NOT_COMPARABLE');});
test('a conflicting reference alias blocks ranking even when reference is outside the candidate array',()=>{
  const a=quote(),alias=structuredClone(a),b=other();
  alias.quoteId='external-reference-conflict';alias.price.amount='10';
  for(const rows of [[alias,b],[b,alias]]) {
    const r=batch(a,rows,{...policy,expectedSlots:['direct','booking']});
    assert.equal(r.referenceStatus,'NOT_COMPARABLE');
    assert.deepEqual(r.lowestObservedQuoteIds,[]);
    assert.ok(r.rows.every(row=>row.differenceFromReference===null));
  }
});
test('reusing the external reference quote ID for another offer blocks ranking',()=>{
  const a=quote(),b=other({quoteId:a.quoteId});
  const r=batch(a,[b],{...policy,expectedSlots:['booking']});
  assert.equal(r.referenceStatus,'NOT_COMPARABLE');
  assert.deepEqual(r.lowestObservedQuoteIds,[]);
});
test('an identical external reference alias stays comparable without inflating batch coverage',()=>{
  const a=quote(),alias=structuredClone(a);alias.quoteId='reference-alias';
  alias.source.slot='google';
  const r=batch(a,[alias],{...policy,expectedSlots:['direct','google']});
  assert.equal(r.referenceStatus,'COMPARABLE');
  assert.equal(r.observationCount,1);
  assert.equal(r.uniqueOfferCount,1);
  assert.equal(r.coverage.receivedSlots,1);
  assert.deepEqual(r.coverage.missingSlots,['direct']);
  assert.equal(r.rows[0].differenceFromReference,'0.00');
});
test('different FX bases do not manufacture a same-currency price advantage',()=>{const a=quote({currency:'CRC'}),b=other({currency:'CRC'});for(const q of [a,b])q.fx={from:'CRC',to:'USD',rate:'0.002',asOf:policy.now,sourceRef:'fixture:fx',purpose:'comparison'};b.fx.rate='0.003';const r=compare(a,b,policy);assert.equal(r.status,'CONDITIONAL');assert.ok(r.reasons.includes('FX_BASIS_MISMATCH'));});

// The gate is a commercial diagnostic; even an aligned result does not grant send permission.
const promoCore = await import('../src/lib/revenue-rate-comparison.mjs');
const promoPolicy = { now:'2026-12-18T21:20:00Z', maxAgeSeconds: 3600 };
const promoBase = {
  propertyKey:'hotel-a', channel:'booking', accountKey:'account-a', nativeOfferKey:'promotion-12',
  mappingEvidenceRef:'map:authenticated-scope', observedAt:'2026-12-18T21:05:00Z', evidenceRef:'sample:receipt',
  terms:{discountBps:6000, startsOn:'2026-12-18', endsOn:'2026-12-31', leadFromMinutes:0, leadToMinutes:300, audienceKey:'public', eligibilityKey:'room-rate-scope-a', stackingKey:'none'}
};
const krossPromo = (more={}) => ({...promoBase, delivery:'sent', ...more});
const channelPromo = (more={}) => ({...promoBase, listing:'active', ...more});
const gate = (a,b) => promoCore.assessPromotionDrift(a,b,promoPolicy);

test('active destination plus no source acknowledgement means no resend', () => {
  const r=gate(krossPromo({delivery:'not_sent'}),channelPromo());
  assert.equal(r.status,'active_without_source_ack');
  assert.equal(r.canSend,false);
});
test('sent acknowledgement does not establish publication', () => {
  assert.equal(gate(krossPromo(),null).status,'destination_unverified');
  assert.equal(gate(krossPromo(),channelPromo({listing:'unknown'})).status,'destination_unverified');
});
test('matching labels cannot override confirmed property or account mismatch', () => {
  assert.equal(gate(krossPromo(),channelPromo({accountKey:'account-other'})).status,'scope_unverified');
  assert.equal(gate(krossPromo(),channelPromo({nativeOfferKey:null})).status,'scope_unverified');
});
test('stale observations cannot be labeled aligned', () => {
  assert.equal(gate(krossPromo(),channelPromo({observedAt:'2026-12-18T18:00:00Z'})).status,'destination_unverified');
  assert.equal(gate(krossPromo({observedAt:'2026-12-19T00:00:00Z'}),channelPromo()).status,'source_unverified');
});
test('discount and an unknown lead-time bound cannot be silently normalized', () => {
  const r=gate(krossPromo({terms:{...promoBase.terms,leadToMinutes:null}}),channelPromo({terms:{...promoBase.terms,discountBps:7000}}));
  assert.equal(r.status,'terms_unverified');
  assert.deepEqual(r.unknownFields,['leadToMinutes']);
  assert.deepEqual(r.differences,['discountBps']);
  assert.equal(r.canSend,false);
});
test('differing dates, eligible plans or stack rules never match', () => {
  const r=gate(krossPromo(),channelPromo({terms:{...promoBase.terms, endsOn:'2026-12-29',eligibilityKey:'room-rate-scope-b',stackingKey:'member'}}));
  assert.equal(r.status,'terms_differ');
  assert.deepEqual(r.differences,['endsOn','eligibilityKey','stackingKey']);
});
test('valid matching readbacks remain read-only', () => {
  assert.equal(gate(krossPromo(),channelPromo()).status,'aligned');
  assert.equal(gate(krossPromo(),channelPromo()).canSend,false);
});
