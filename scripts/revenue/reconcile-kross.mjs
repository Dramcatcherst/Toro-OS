// Read-only adapter for Kross's English "OTA" table. Never perform a write or retry.
// Only the active section is proof of acknowledgement. "To send" repeats live offers.
const channelNames = { 'Booking.com': 'booking', Airbnb: 'airbnb', Expedia: 'expedia' };
function valid(ok, message) { if (!ok) throw new Error(message); }
const text = x => typeof x === 'string' && x.trim() !== '';
const key = (...parts) => JSON.stringify(parts);
const price = n => Number.isSafeInteger(n) && n > 0 && n < 1e10;
const date = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)
  && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
function timestamp(s) {
  valid(text(s) && date(s.slice(0,10)) &&
    /T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(s)
    && Number.isFinite(Date.parse(s)), 'Instante inválido');
  return Date.parse(s);
}
const unique = a => new Set(a).size === a.length;
function distinct(xs, what) {
  valid(Array.isArray(xs) && xs.length && xs.every(text) && unique(xs), what);
}
export function parseActive(table, title) {
  valid(text(title) && text(table), 'Falta tabla');
  const lines = table.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const start=lines.indexOf('Active on channels'), end=lines.indexOf('To send');
  valid(start>0 && end>start && lines.slice(0,start).includes(title+' - OTA')
    && lines.filter(x=>x==='Active on channels').length===1
    && lines.filter(x=>x==='To send').length===1, 'Campaña o tabla inesperada');
  return lines.slice(start+1,end).map(line=>{
    const row=/^(Booking\.com|Airbnb|Expedia)\s+(\d+)\s+Yes\s+\[([A-Za-z0-9_-]+)\]$/.exec(line);
    valid(row,'Fila activa no reconocida');
    return {channel:channelNames[row[1]], account:row[2], reference:row[3]};
  });
}

// One item per account, one check per unit, stay date, rate plan and required profile.
// No validation is inferred from a room minimum, a missing result, or a failed checkout.
export function reconcile(input) {
  valid(input?.source==='Kross' && text(input.property) && text(input.revision), 'Origen o corte ausente');
  const now=timestamp(input.asOf), age=input.ttlMinutes*60000;
  valid(Number.isSafeInteger(input.ttlMinutes) && input.ttlMinutes>0 && input.ttlMinutes<=1440, 'Vigencia inválida');
  const fresh = s=>s && now>=timestamp(s) && now-timestamp(s)<=age;
  const issues = new Set(), rows=[], references=new Set(), expected=new Map(), campaigns=new Set();
  valid(Array.isArray(input.campaigns)&&input.campaigns.length,'Faltan campañas');
  for(const c of input.campaigns) {
    valid(!campaigns.has(c.name)&&date(c.from)&&date(c.to)&&c.from<=c.to,'Campaña duplicada o fechas inválidas');
    campaigns.add(c.name);
    distinct(c.units,'Unidades inválidas');
    valid(Array.isArray(c.targets)&&c.targets.length,'Faltan destinos');
    const active=parseActive(c.table,c.name);
    const activeKeys=active.map(a=>key(a.channel,a.account));
    const targetKeys=c.targets.map(t=>key(t.channel,t.account));
    valid(unique(activeKeys)&&unique(targetKeys),'Cuenta duplicada');
    if(activeKeys.some(k=>!targetKeys.includes(k))) issues.add('UNEXPECTED_ACCOUNT');
    if(!fresh(c.readAt)) issues.add('STALE_CAPTURE');
    for(const t of c.targets) {
      valid(Object.values(channelNames).includes(t.channel)&&text(t.account)&&/^\d+$/.test(t.account),'Cuenta no válida');
      distinct(t.meals,'Regímenes inválidos');
      distinct(t.profiles,'Perfiles inválidos');
      valid(t.meals.every(s=>['room','breakfast'].includes(s)),'Régimen desconocido');
      const a=active.find(x=>x.channel===t.channel && x.account===t.account);
      const record={campaign:c.name,channel:t.channel,account:t.account,reference:a?.reference??null,
        state:a?'ACKNOWLEDGED':'PENDING',checked:0,verified:0,expected:0};
      rows.push(record);
      if(a) {
        const ref=key(a.channel,a.account,a.reference);
        if(references.has(ref)) issues.add('REUSED_REFERENCE');
        references.add(ref);
        if(t.previousReference && t.previousReference!==a.reference) issues.add('REFERENCE_CHANGED');
      } else issues.add('MISSING_ACK');
      const units=t.units===undefined?c.units:t.units;
      distinct(units,'Falta el alcance de la cuenta');
      valid(units.every(u=>c.units.includes(u)),'Unidad ajena a la campaña');
      if(t.units!==undefined && (t.mappingRevision!==input.revision || !fresh(t.mappedAt)))
        issues.add('MAPPING_UNVERIFIED');
      const days=(Date.parse(c.to)-Date.parse(c.from))/86400000+1;
      valid(days<=366 && days*c.units.length*t.meals.length*t.profiles.length<=100000,'Alcance excesivo');
      for(let k=0;k<days;k++) for(const unit of units) for(const meal of t.meals) for(const profile of t.profiles) {
        const arrival = new Date(Date.parse(c.from)+k*86400000).toISOString().slice(0,10);
        const id=key(c.name,t.channel,t.account,unit,meal,profile,arrival);
        expected.set(id,{c,record}); record.expected++;
      }
    }
  }
  const seen=new Set(), counts={};
  for(const q of input.quotes??[]) {
    const id=key(q.campaign,q.channel,q.account,q.unit,q.meal,q.profile,q.arrival);
    valid(!seen.has(id) && expected.has(id),'Cotización duplicada o fuera del alcance');
    seen.add(id);
    const {c,record}=expected.get(id);
    const flags=new Set();
    record.checked++;
    if(!fresh(c.readAt) || !record.reference || q.reference!==record.reference || q.property!==input.property ||
      q.revision!==input.revision || !date(q.arrival)||!date(q.departure)||q.arrival<c.from ||
      Date.parse(q.departure)-Date.parse(q.arrival)!==86400000)
      flags.add('SCOPE');
    if(!fresh(q.at)||!c.readAt||timestamp(q.at)<=timestamp(c.readAt)) flags.add('STALE_QUOTE');
    if(!price(q.webTotal)||!price(q.channelTotal)||!price(q.expectedTotal)||
        q.equivalent!==true||q.final!==true||q.stackingChecked!==true) flags.add('INCOMPLETE_TOTAL');
    if(price(q.webTotal)&&price(q.channelTotal)&&q.channelTotal<=q.webTotal) flags.add('PARITY_ALERT');
    if(price(q.channelTotal)&&price(q.expectedTotal)&&q.channelTotal!==q.expectedTotal) flags.add('DRIFT');
    if(q.selectionPassed!==true) flags.add('CHECKOUT_ALERT');
    for(const f of flags){issues.add(f);counts[f]=(counts[f]??0)+1;}
    if(flags.size===0)record.verified++;
  }
  if(seen.size<expected.size)issues.add('MISSING_QUOTES');
  // A browser failure does not establish a property-wide outage. Never use
  // cookie values as session keys. Compare the same product independently.
  const checkout = checkoutHealth(input.checkout ?? [], input.property, input.revision, fresh);
  if (checkout.failed) issues.add('CHECKOUT_ALERT');
  if (checkout.ignored) issues.add('CHECKOUT_UNVERIFIED');
  return {mode:'READ_ONLY',property:input.property,revision:input.revision,targets:rows.length,
    acknowledged:rows.filter(x=>x.reference).length,expected:expected.size,observed:seen.size,
    verified:rows.reduce((s,r)=>s+r.verified,0),failures:checkout.failed,checkout,counts,
    issues:[...issues],next:issues.size?'HOLD':'REVIEW',rows,canExecute:false,canPublish:false};
}

function checkoutHealth(observations, property, revision, fresh) {
  const products = new Map();
  let ignored = 0, passed = 0, failed = 0;
  for (const x of observations) {
    if (x.property !== property || x.revision !== revision || !fresh(x.at) ||
        ![true, false].includes(x.passed) || x.source === 'reported') {
      ignored++;
      continue;
    }
    const success = x.passed && Number.isInteger(x.httpStatus) &&
      x.httpStatus >= 200 && x.httpStatus < 400 && x.nextStepVisible === true;
    if (success) passed++;
    else failed++;
    if (!text(x.probe) || !text(x.product)) continue;
    if (!products.has(x.product)) products.set(x.product, {ok: new Set(), failed: new Set()});
    const group = products.get(x.product);
    (success ? group.ok : group.failed).add(x.probe);
  }
  const split = [...products.values()].some(g =>
    [...g.ok].some(ok => [...g.failed].some(bad => ok !== bad)));
  const result = split ? 'DIFFERS_BY_SESSION' : failed ? 'FAILURE_OBSERVED' :
    passed ? 'SUCCESS_OBSERVED' : 'UNVERIFIED';
  return {result, passed, failed, ignored};
}
