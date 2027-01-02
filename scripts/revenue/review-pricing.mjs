// Optional local evaluator for the existing revenue project. Pure analysis. No network or persistence.
import {reconcile} from './reconcile-kross.mjs';
import {compareBands,planReads} from './channel-alignment.mjs';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
const loadExisting=createRequire(import.meta.url);

function check(ok, why) { if (!ok) throw new Error(why); }
const cents = n => Number.isSafeInteger(n) && n >= 0 && n < 1e10;
const positive = n => cents(n) && n > 0;
const text = s => typeof s === 'string' && !!s.trim();
const ratio = (a,b) => b ? a/b : null;
const unique = a => new Set(a).size === a.length;
function date(s) {
  check(/^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s,'Fecha inválida');
  return s;
}
function time(s) {
  check(text(s) && /(Z|[+-]\d\d:\d\d)$/.test(s) && Number.isFinite(Date.parse(s)),'Falta zona horaria o instante válido');
  date(s.slice(0,10));
  return Date.parse(s);
}
export function benchmark(rows) {
  check(Array.isArray(rows) && rows.every(x=>text(x.hotel)&&positive(x.total)) && unique(rows.map(x=>x.hotel)),'Muestra inválida o duplicada');
  if(rows.length<3) return {n:rows.length, median:null, range:null};
  const a=rows.map(x=>x.total).sort((a,b)=>a-b);
  const med=x=>(x[Math.floor((x.length-1)/2)]+x[Math.floor(x.length/2)])/2;
  return {n:a.length, median:med(a),range:[med(a.slice(0,-1)),med(a.slice(1))]};
}
// A unit of analysis is a single physical room, complete stay and identical terms.
// All amounts are cents per stay, inclusive of mandatory charges in the guest total.
export function offer(q) {
  check(positive(q.total)&&['tax','commission','processing','cleaning','food','other','displaced'].every(k=>cents(q[k])),'Faltan importes o costos de la estancia');
  return q.total-q.tax-q.commission-q.processing-q.cleaning-q.food-q.other-q.displaced;
}
export function audit(input) {
  const issues=[], evidence=[], add=s=>issues.push(s);
  const {plans,inventory,policy,scope}=input;
  const now=time(input.at);
  const recent=s=>{const age=now-time(s);return age>=0 && age<=policy.ttlMinutes*60000;};
  check([scope.hotel,scope.unit,scope.currency,scope.terms,scope.party,scope.revision].every(text)&&date(scope.arrive)<date(scope.depart),'Alcance inválido');
  check(positive(policy.ttlMinutes)&&positive(policy.minAdvantage)&&positive(policy.minContribution)&&positive(policy.maxMoveBps)&&policy.maxMoveBps<=10000,'Límites incompletos');
  check(Array.isArray(policy.profiles)&&policy.profiles.length>0&&policy.profiles.every(text)&&unique(policy.profiles)&&!policy.profiles.includes('web'),'Faltan perfiles');
  const localDay=new Date(now-6*3600000).toISOString().slice(0,10);
  if(scope.arrive<localDay) add('FECHA_PASADA');
  if(!recent(inventory.at)||inventory.source!=='Kross'||inventory.revision!==scope.revision) add('INVENTARIO_DESACTUALIZADO');
  if(inventory.free!==true||inventory.blocked!==false||inventory.sharedClear!==true||inventory.stayAllowed!==true) add('INVENTARIO_NO_VALIDADO');
  if(input.freeze!==false||input.pending!==false||input.cooldownClear!==true||input.authorized!==true) add('CAMBIO_BLOQUEADO');
  if(!plans?.room||!plans?.breakfast) return {decision:'HOLD',issues:[...issues,'FALTA_PLAN'],evidence};
  for(const meal of ['room','breakfast']) {
    const plan=plans[meal], rows=plan.quotes;
    const expected=['web',...policy.profiles];
    check(Array.isArray(rows)&&rows.every(q=>text(q.profile)),'Cotizaciones inválidas');
    if(!unique(rows.map(q=>q.profile))||rows.some(q=>!expected.includes(q.profile))) add('PERFILES_AMBIGUOS');
    const web=rows.find(q=>q.profile==='web');
    if(policy.bands && web && rows.length===expected.length && unique(rows.map(q=>q.profile))) {
      const offers=rows.filter(q=>q.profile!=='web').map(q=>({
        slot:q.profile,total:q.total,audience:policy.audiences?.[q.profile]
      }));
      const result=compareBands(web.total,offers,policy.bands);
      for(const issue of result.issues) add(meal+'/'+issue);
    }
    for(const name of expected) {
      const q=rows.find(r=>r.profile===name), key=meal+'/'+name;
      if(!q){add(key+'/FALTA');continue;}
      if(q.meal!==meal||Object.keys(scope).some(k=>scope[k]!==q.scope?.[k])) add(key+'/NO_COMPARABLE');
      if(!recent(q.at)||q.final!==true||q.available!==true||q.stackingChecked!==true) add(key+'/PRECIO_INCOMPLETO');
      if(name==='web'&&q.selectionPassed!==true) add(key+'/FALLA_MOTOR');
      const net=offer(q);
      if(net<policy.minContribution) add(key+'/MARGEN');
      if(!positive(q.current)||Math.abs(q.total-q.current)*10000>q.current*policy.maxMoveBps) add(key+'/LIMITE');
      const gap=web&&name!=='web'?q.total-web.total:null;
      if(gap!==null&&gap<policy.minAdvantage) add(key+'/DIRECTA');
      evidence.push({key,total:q.total,net,gap});
    }
  }
  for(const key of ['web',...policy.profiles]){
    const a=evidence.find(r=>r.key==='room/'+key), b=evidence.find(r=>r.key==='breakfast/'+key);
    if(a&&b&&(b.total<=a.total||b.net<a.net))add(key+'/DESAYUNO_SIN_CONTRIBUCION');
  }
  return {decision:issues.length?'HOLD':'SIMULATE',issues:[...new Set(issues)],evidence};
}
// Mutually exclusive probabilities of a realized sale, including cancellation risk.
function score(state,report) {
  let prob=0,value=0;
  for(const item of report.evidence) {
    const bp=state.realizedBps?.[item.key];
    check(cents(bp)&&bp<=10000,'Probabilidad faltante o incorrecta');
    prob+=bp;value+=bp*item.net;
  }
  check(prob<=10000 && Object.keys(state.realizedBps).length===report.evidence.length,'Doble conteo de demanda');
  return value/10000;
}
export function recommend(states) {
  check(Array.isArray(states)&&states[0]?.id==='current'&&states.every(x=>text(x.id))&&unique(states.map(s=>s.id)),'Falta referencia válida');
  const first=states[0],rows=[];
  for(const s of states){
    for(const k of ['scope','inventory','policy','at','forecastVersion','freeze','pending','cooldownClear','authorized'])
      check(JSON.stringify(s[k])===JSON.stringify(first[k]),'Escenarios distintos');
    const report=audit(s);
    if(!text(s.forecastVersion))report.issues.push('SIN_MODELO_CALIBRADO');
    for(const [meal,plan] of Object.entries(s.plans??{})){
      for(const q of plan.quotes??[]){
        const ref=first.plans?.[meal]?.quotes?.find(x=>x.profile===q.profile);
        if(!ref||q.current!==ref.total)report.issues.push('BASE_DIFERENTE');
      }
    }
    // The baseline may be outside the target band. Score it only as a reference
    // if all hard checks passed. Candidates must resolve every deviation.
    const hard=report.issues.filter(i=>s!==first || !/^(room|breakfast)\/(OTA_SPREAD|DIRECT_OUTSIDE_BAND)$/.test(i));
    rows.push({id:s.id,issues:report.issues,expected:hard.length?null:score(s,report)});
  }
  let best=rows[0];
  for(const x of rows.slice(1))if(best.expected!=null&&x.expected!=null&&x.expected>best.expected)best=x;
  return {mode:'READ_ONLY',decision:best===rows[0]?'HOLD':'REVIEW',id:best.id,rows};
}
export function receipt(r){
  if(r.acknowledged!==true||!text(r.reference))return 'PENDING';
  if(!positive(r.publicTotal)||!positive(r.expected)||!positive(r.webTotal)||r.equivalent!==true||!r.observedAt||!r.sentAt||time(r.observedAt)<=time(r.sentAt))return 'UNVERIFIED';
  if(r.webTotal>=r.publicTotal)return 'PARITY_ALERT';
  if(r.publicTotal!==r.expected)return 'DRIFT';
  return r.selectionPassed===true?'VERIFIED':'CHECKOUT_ALERT';
}
export function metrics(days){
  check(days.length&&unique(days.map(x=>date(x.date))),'Fechas duplicadas o vacías');
  const keys=['available','sold','roomRevenue','contribution','direct','newBookings','cancellations'];
  const total=Object.fromEntries(keys.map(k=>[k,0]));
  for(const d of days){
    check(d.closed===true&&keys.every(k=>k==='contribution'?cents(Math.abs(d[k]))&&Number.isSafeInteger(d[k]):cents(d[k]))&&d.direct<=d.sold&&d.sold<=d.available,'Cierre inválido');
    for(const k of keys)total[k]+=d[k];
  }
  const t=total;
  return {...t,occupancy:ratio(t.sold,t.available),adr:ratio(t.roomRevenue,t.sold),revpar:ratio(t.roomRevenue,t.available),contributionPerAvailable:ratio(t.contribution,t.available),directShare:ratio(t.direct,t.sold),pickup:t.newBookings-t.cancellations};
}
export function forecastError(rows){
  check(unique(rows.map(r=>[date(r.date),r.lead].join('/'))),'Previsión duplicada');
  const groups={};
  for(const r of rows){
    check([7,30,90].includes(r.lead)&&cents(r.forecast)&&cents(r.actual)&&r.closed===true&&Date.parse(r.date)-Date.parse(date(r.asOf))===r.lead*86400000,'Cohorte inválida');
    (groups[r.lead]??=[]).push(r.forecast-r.actual);
  }
  return Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,{n:v.length,bias:v.reduce((a,b)=>a+b,0)/v.length,mae:v.reduce((a,b)=>a+Math.abs(b),0)/v.length}]));
}
export function monitor(p){
  check(p&&['alignment','pilot','distribution','pairs','receipts','days','forecasts','market','occupancy','sales','scenarios'].some(k=>p[k]),'Sin datos de evaluación');
  const seen=new Set();
  const pairs=(p.pairs??[]).map(q=>{
    check(text(q.unit)&&positive(q.room)&&positive(q.breakfast),'Par inválido');
    const k=date(q.date)+'/'+q.unit;
    check(!seen.has(k),'Unidad repetida');seen.add(k);
    return {date:q.date,unit:q.unit,room:q.room,breakfast:q.breakfast,extra:q.breakfast-q.room};
  });
  const alerts=pairs.filter(p=>p.extra<=0).map(p=>({date:p.date,unit:p.unit,code:'BREAKFAST_PRICE'}));
  const days=new Map();
  for(const x of pairs) {
    const d=days.get(x.date)??{date:x.date,count:0,room:x.room,breakfast:x.breakfast,minExtra:x.extra,maxExtra:x.extra};
    d.count++;
    d.room=Math.min(d.room,x.room);
    d.breakfast=Math.min(d.breakfast,x.breakfast);
    d.minExtra=Math.min(d.minExtra,x.extra);
    d.maxExtra=Math.max(d.maxExtra,x.extra);
    days.set(x.date,d);
  }
  const summary=[...days.values()].sort((a,b)=>a.date.localeCompare(b.date));
  const out={summary,alerts,canPublish:false,canPersist:false,canExecute:false,mode:'READ_ONLY',pairs,receipts:(p.receipts??[]).map(r=>({key:r.key,status:receipt(r)}))};
  if(p.days)out.metrics=metrics(p.days);
  if(p.forecasts)out.forecasts=forecastError(p.forecasts);
  if(p.market)out.market=p.market.map(s=>({date:date(s.date),...benchmark(s.rows)}));
  if(p.occupancy)out.occupancy=loadExisting('./compare-occupancy.mjs').compareOccupancy(p.occupancy);
  if(p.sales)out.sales=loadExisting('./review-sales.mjs').reviewSales(p.sales.baseline,p.sales.current);
  if(p.distribution) out.distribution=reconcile(p.distribution);
  if(p.alignment) out.alignment=planReads(p.alignment);
  const properties=[p.alignment?.property,p.distribution?.property,out.occupancy?.property,out.sales?.base?.propiedad,
    p.scenarios?.[0]?.scope?.hotel].filter(Boolean);
  check(new Set(properties).size<=1,'No se pueden mezclar propiedades');
  const holds=new Set(out.distribution?.issues??[]);
  for(const issue of out.alignment?.issues??[])holds.add(issue);
  if(p.alignment && p.distribution && (p.alignment.revision!==p.distribution.revision ||
    p.alignment.asOf!==p.distribution.asOf))holds.add('INCONSISTENT_CAPTURE');
  // A local comparison report can only add a hold. It never grants authority.
  if (p.pilot) {
    const report = p.pilot;
    const coverage = report.comparison?.coverage;
    if (report.version !== 1 || report.status !== 'READY_FOR_SOURCE_REVIEW' ||
        report.comparison?.status !== 'COMPARISON_PREPARED' ||
        report.evidence?.issues?.length !== 0 || !positive(report.evidence?.required) ||
        report.evidence.required !== report.evidence.verified ||
        coverage?.complete !== true || !positive(coverage.expectedSlots) ||
        coverage.expectedSlots !== coverage.usableSlots ||
        report.canPublish !== false || report.canExecute !== false || report.canPersist !== false ||
        report.dataMode !== 'observed' || report.comparison?.dataMode !== 'observed' ||
        !p.distribution || !report.evaluatedAt ||
        time(report.evaluatedAt) > time(p.distribution.asOf) ||
        time(p.distribution.asOf)-time(report.evaluatedAt) > p.distribution.ttlMinutes*60000) {
      holds.add('PILOT_UNVERIFIED');
    }
  }
  if(out.occupancy?.review.length) holds.add('OCCUPANCY_MISMATCH');
  if(out.sales&&out.sales.estado!=='ventanas_completas') holds.add('SALES_NOT_COMPARABLE');
  if(out.receipts.some(x=>x.status!=='VERIFIED')) holds.add('RECEIPT_NOT_VERIFIED');
  if(alerts.length) holds.add('BREAKFAST_PRICE');
  if(p.scenarios){
    const scope=p.scenarios[0]?.scope;
    const policy=p.scenarios[0]?.policy;
    if(!policy?.bands || !p.alignment)holds.add('MISSING_ALIGNMENT');
    else {
      const a=p.alignment;
      if(a.revision!==scope?.revision || a.asOf!==p.scenarios[0].at ||
          ['minLeadBps','maxLeadBps','maxSpreadBps'].some(k=>policy.bands[k]!==a.policy?.[k]))
        holds.add('ALIGNMENT_SCOPE');
      for(const meal of ['room','breakfast']){
        const same=x=>x.meal===meal && ['unit','currency','party','arrive','depart','terms'].every(k=>x[k]===scope?.[k]);
        const product=a.products.find(same);
        const prices=p.scenarios[0].plans?.[meal]?.quotes??[];
        // An acknowledgement for some other account, unit or audience cannot
        // stand in for this price. Monitoring-only sources still need quotes.
        for (const s of product?.sources??[]) {
          if (s.slot==='web' || !['booking','expedia','airbnb'].includes(s.channel)) continue;
          const matches=p.distribution?.quotes?.filter(q=>q.channel===s.channel && q.account===s.account &&
            q.unit===scope.unit && q.arrival===scope.arrive && q.departure===scope.depart &&
            q.meal===meal && q.profile===s.audience);
          if (matches?.length!==1 || matches[0].webTotal!==prices.find(q=>q.profile==='web')?.total ||
             matches[0].channelTotal!==prices.find(q=>q.profile===s.slot)?.total)
            holds.add('DISTRIBUTION_SCOPE');
        }
        if(!product || product.sources.length!==prices.length || product.sources.some(s=>{
          const current=prices.find(q=>q.profile===s.slot);
          return !current || (s.slot!=='web' && s.audience!==policy.audiences?.[s.slot]) ||
            !a.quotes?.some(q=>same(q)&&q.property===a.property&&q.revision===a.revision&&
              q.slot===s.slot&&q.channel===s.channel&&q.account===s.account&&q.audience===s.audience&&
              q.at===current.at&&q.total===current.total&&q.evidenceRef===current.evidenceRef&&text(q.evidenceRef));
        }))holds.add('ALIGNMENT_SCOPE');
      }
    }
    if(!p.distribution) holds.add('NO_DISTRIBUTION');
    else if(!scope || p.distribution.revision!==scope?.revision || p.distribution.asOf!==p.scenarios[0]?.at ||
      !p.distribution.campaigns.some(c=>c.units.includes(scope.unit)&&c.from<=scope.arrive&&c.to>=scope.arrive)
      || Date.parse(scope.depart)-Date.parse(scope.arrive)!==86400000) holds.add('SCOPE');
    const blockers=[...holds].filter(i=>!['DIRECT_OUTSIDE_BAND','OTA_SPREAD'].includes(i));
    out.recommendation=blockers.length?{mode:'READ_ONLY',decision:'HOLD',id:'current',issues:blockers}:recommend(p.scenarios);
  }
  out.holds=[...holds];
  return out;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const p=JSON.parse(readFileSync(process.argv[2]??0,'utf8'));
    const result = monitor(p);
    // Keep account references and amounts away from terminal logs.
    console.log(JSON.stringify({
      mode: result.mode, canExecute: false, canPublish: false, holds: result.holds,
      pairs: result.pairs.length, dates: result.summary.length,
      required:result.alignment?.required, reused:result.alignment?.reused,
      batches:result.alignment?.batches.length, deferred:result.alignment?.deferred,
      accounts: result.distribution?.targets, acknowledged: result.distribution?.acknowledged,
      verified: result.distribution?.verified, selection: result.distribution?.checkout,
      decision: result.recommendation?.decision
    }, null, 2));
  }catch(e){console.error(e instanceof SyntaxError?'JSON inválido':'No se pudo validar el corte');process.exitCode=2;}
}
