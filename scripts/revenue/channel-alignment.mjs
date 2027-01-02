// Inputs are private, normalized total prices in minor units. No I/O or authority.
const valid = (ok, msg) => { if (!ok) throw new Error(msg); };
const id = x => typeof x === 'string' && x.trim() === x && x.length > 0;
const money = x => Number.isSafeInteger(x) && x > 0 && x < 1e10;
const key = (...parts) => JSON.stringify(parts);
const date = s => id(s) && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
function time(s) {
  valid(id(s) && date(s.slice(0,10)) &&
    /T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(s)
    && Number.isFinite(Date.parse(s)), 'Invalid instant');
  return Date.parse(s);
}

// Separately check comparable audiences and the cheapest eligible offer across
// all audiences. Use exact inequalities at the boundary, round only for display.
export function compareBands(web, offers, policy) {
  const {minLeadBps:min, maxLeadBps:max, maxSpreadBps:limit} = policy;
  valid([min,max,limit].every(Number.isSafeInteger) && min>0 && min<=max &&
    max<10000 && limit>=0 && limit<10000, 'Invalid bands');
  valid(money(web) && Array.isArray(offers) && offers.length, 'Missing totals');
  const groups = new Map(), issues = new Set(), slots = new Set();
  let floor = Infinity;
  for (const {slot, audience, total} of offers) {
    valid(id(slot) && id(audience) && money(total) && !slots.has(slot), 'Invalid offer');
    slots.add(slot);
    const g = groups.get(audience) ?? {min:total, max:total, count:0};
    g.count++;
    g.min = Math.min(g.min, total);
    g.max = Math.max(g.max, total);
    groups.set(audience, g);
    floor = Math.min(floor, total);
  }
  const spread = [];
  for (const [audience,g] of groups) {
    const delta = (g.max-g.min)*10000;
    if (delta > limit*g.min) issues.add('OTA_SPREAD');
    spread.push({audience, count:g.count, bps:g.count>1 ? Math.round(delta/g.min) : null});
  }
  const low = Math.ceil(floor*(10000-max)/10000);
  const high = Math.floor(floor*(10000-min)/10000);
  if (low>high) issues.add('NO_FEASIBLE_PRICE');
  if (web>=floor) issues.add('DIRECT_NOT_CHEAPEST');
  if (web<low || web>high) issues.add('DIRECT_OUTSIDE_BAND');
  return {floor, leadBps:Math.round((floor-web)*10000/floor), low, high, spread, issues:[...issues]};
}

// Each source must be explicitly mapped to an active account and audience.
// Unit-scoped listings cannot share searches. The planner only groups reads,
// never counts them as acquired evidence, and never emits send jobs.
export function planReads(p) {
  const now = time(p.asOf), ttl = p.ttlMinutes*60000;
  valid(id(p.property) && id(p.revision) && Number.isSafeInteger(p.ttlMinutes) &&
    ttl>0 && ttl<=86400000 && Array.isArray(p.products) && p.products.length, 'Invalid snapshot');
  const recent = v => v && time(v)<=now && now-time(v)<=ttl;
  const batches = new Map(), expected = new Map(), seen = new Set(), issues = new Set();
  const products = [], observed = new Map();
  let deferred = 0;
  const productKey = x => key(x.unit,x.arrive,x.depart,x.currency,x.party,x.terms,x.meal);
  for (const item of p.products) {
    const k = productKey(item);
    valid(!seen.has(k) && [item.unit,item.party,item.terms,item.meal].every(id) &&
      /^[A-Z]{3}$/.test(item.currency) && date(item.arrive) && date(item.depart) &&
      item.arrive < item.depart && Array.isArray(item.sources), 'Invalid product');
    seen.add(k);
    const group = {product:k, slots:new Set(), offers:[], web:null, issues:new Set()};
    products.push(group);
    if (item.mappingComplete!==true || !recent(item.mappedAt) || item.mappingRevision!==p.revision)
      group.issues.add('MAPPING_UNVERIFIED');
    if (item.available!==true || item.sharedClear!==true || item.stayAllowed!==true ||
        !recent(item.inventoryAt) || item.inventoryRevision!==p.revision)
      group.issues.add('INVENTORY_UNVERIFIED');
    const aliases = new Set();
    for (const s of item.sources) {
      const alias = key(s.channel,s.account,s.audience);
      valid([s.slot,s.channel,s.account,s.audience].every(id) && !group.slots.has(s.slot)
        && !aliases.has(alias) && ['unit','account'].includes(s.batchBy), 'Duplicate or invalid source');
      group.slots.add(s.slot);
      aliases.add(alias);
      if (s.active!==true || s.mapped!==true || s.pending!==false) {
        group.issues.add('SOURCE_UNVERIFIED');
        deferred++;
        continue;
      }
      const locator = key(k,s.slot,s.channel,s.account,s.audience);
      expected.set(locator,{item,source:s,group});
    }
    if (!group.slots.has('web') || group.slots.size<2) group.issues.add('MISSING_CHANNELS');
  }
  for (const q of p.quotes??[]) {
    if (q.property!==p.property || q.revision!==p.revision || !recent(q.at)) continue;
    const k = key(productKey(q),q.slot,q.channel,q.account,q.audience);
    const target = expected.get(k);
    if (!target) { issues.add('UNPLANNED_QUOTE'); continue; }
    const {source:s,group} = target;
    if (s.changedAt!=null && time(q.at)<=time(s.changedAt)) continue;
    const complete = q.comparable===true && q.stackingChecked===true && q.final===true &&
      q.mandatoryIncluded===true && q.available===true && money(q.total) && id(q.evidenceRef) &&
      (q.slot!=='web' || q.selectionPassed===true);
    if (!complete) { group.issues.add('INCOMPLETE_QUOTE'); continue; }
    const prev = observed.get(k);
    if (prev && prev.total!==q.total) group.issues.add('CONFLICTING_QUOTES');
    else observed.set(k,q);
  }
  for (const [k,{item,source:s,group}] of expected) {
    const q=observed.get(k);
    if (q) {
      if (s.slot==='web') group.web=q.total;
      else group.offers.push({slot:s.slot,audience:s.audience,total:q.total});
      continue;
    }
    group.issues.add('MISSING_QUOTES');
    if (group.issues.has('INVENTORY_UNVERIFIED') || group.issues.has('MAPPING_UNVERIFIED')) {
      deferred++;
      continue;
    }
    const {arrive,depart,party,currency,terms,unit,meal}=item;
    const {channel,account,audience,batchBy}=s;
    const listing=batchBy==='unit'?unit:null;
    const id=key(channel,account,audience,arrive,depart,party,currency,terms,listing);
    if (!batches.has(id)) batches.set(id,{channel,account,audience,arrive,depart,party,currency,terms,listing,checks:[]});
    batches.get(id).checks.push({unit,meal,slot:s.slot});
  }
  const rows=products.map(g=>{
    const bands=g.issues.size ? null : compareBands(g.web,g.offers,p.policy);
    for (const i of bands?.issues??[]) g.issues.add(i);
    for (const i of g.issues) issues.add(i);
    return {product:g.product,issues:[...g.issues],bands};
  });
  return {mode:'READ_ONLY', canExecute:false, canPublish:false, property:p.property, revision:p.revision,
    required:products.reduce((n,g)=>n+g.slots.size,0), reused:observed.size, deferred,
    batches:[...batches.values()],rows,issues:[...issues]};
}
