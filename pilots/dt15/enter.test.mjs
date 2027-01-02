import test from 'node:test'
import assert from 'node:assert/strict'
import { createEmailAccess } from './enter.mjs'

globalThis.location = { origin: 'https://toro.dreamcatcherhotel.com' }
const fixtureEmail = 'existing@example.test'
const fixtureCode = '123456'
const fixtureHash = 'synthetic_token_hash_123456'
const verifyURL = 'https://abtyrbqlqbsastmridzp.supabase.co/functions/v1/toro-access-v1'

function fixture(overrides = {}) {
  const calls = [], factor = { id: 'factor-totp', status: 'verified' }
  let requestOptions, config
  const client = { auth: {
    signInWithOtp: async params => { calls.push(['begin', params]); if (overrides.beginThrow) throw Error('fixture'); return {error:overrides.beginError} },
    verifyOtp: async params => { calls.push(['email', params]); return overrides.emailError ? {error:true} : { data: {session:{access_token:'fixture-aal1'}} } },
    mfa: {
      listFactors: async () => { calls.push(['factors']); return overrides.factorError ? {error:true} : { data: { totp: overrides.factors ?? [factor], phone:[{id:'phone',status:'verified'}] } } },
      challengeAndVerify: async params => { calls.push(['totp',params]); if (overrides.deferTotp) await overrides.deferTotp; return { error: overrides.totpError } },
      getAuthenticatorAssuranceLevel: async () => { calls.push(['aal']); return { data:{currentLevel:overrides.level ?? 'aal2'} } }
    },
    getSession: async () => { calls.push(['getSession']); return overrides.missingToken ? {data:{session:null}} : {data:{session:{access_token:'fixture-aal2'}}} },
    signOut: async params => { calls.push(['close',params]); if(overrides.signOutError) throw Error('fixture') }
  } }
  const flow = createEmailAccess({ publicKey:'test-key', createClient:(url,key,options)=>{config={url,key,options};return client},
    request:async(url,opts)=>{ calls.push(['edge']);requestOptions={url,opts};if(overrides.networkError) throw Error('fixture');return Response.json({state:overrides.verdict??'verified'},{status:overrides.status??200})}
  })
  return { flow, client, calls, config, getRequest:()=>requestOptions }
}

async function enterOtp(f) {
  assert.equal((await f.flow.requestEmail(fixtureEmail)).state,'check_email')
  return f.flow.confirmEmailOtp(fixtureCode)
}
function assertNoEdge(f){ assert.equal(f.calls.some(([kind])=>kind==='edge'),false) }

test('create is inert and isolated; invalid email has no send', async () => {
 const f=fixture()
 assert.equal(f.flow.state,'ready')
 assert.deepEqual(f.calls,[])
 assert.deepEqual(f.config.options.auth,{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,flowType:'pkce'})
 assert.equal((await f.flow.requestEmail('bad')).state,'invalid_email')
 assert.deepEqual(f.calls,[])
})
test('exact email OTP request, no automatic signup, no second send',async()=>{
 const f=fixture()
 assert.equal((await f.flow.requestEmail(fixtureEmail)).state,'check_email')
 assert.deepEqual(f.calls,[['begin',{email:fixtureEmail,options:{shouldCreateUser:false,emailRedirectTo:'https://toro.dreamcatcherhotel.com/ingreso-piloto/confirm'}}]])
 assert.equal((await f.flow.requestEmail(fixtureEmail)).state,'invalid_state')
 assert.equal(f.calls.length,1)
})
test('owner-facing email request response does not distinguish errors',async()=>{
 for(const opts of [{beginError:true},{beginThrow:true}]){
  const f=fixture(opts)
  assert.deepEqual(await f.flow.requestEmail(fixtureEmail),{state:'check_email'})
  assertNoEdge(f)
 }
})
test('OTP requires initiated email and six digits',async()=>{
 const f=fixture()
 assert.equal((await f.flow.confirmEmailOtp(fixtureCode)).state,'invalid_state')
 await f.flow.requestEmail(fixtureEmail)
 assert.equal((await f.flow.confirmEmailOtp('x')).state,'invalid_code')
 assert.equal(f.calls.filter(([kind])=>kind==='email').length,0)
})
test('OTP verifier failure clears local client; no edge',async()=>{
 const f=fixture({emailError:true,signOutError:true})
 assert.deepEqual(await enterOtp(f),{state:'sign_in'})
 assert.deepEqual(f.calls.at(-1),['close',{scope:'local'}])
 assertNoEdge(f)
 assert.equal((await f.flow.confirmEmailOtp(fixtureCode)).state,'closed')
})
test('email OTP only reaches second factor and uses canonical verification type',async()=>{
 const f=fixture({factors:[{id:'factor-totp',status:'verified'},{id:'pending',status:'unverified'}]})
 assert.deepEqual(await enterOtp(f),{state:'second_factor_required',factorIds:['factor-totp']})
 assert.deepEqual(f.calls.find(([kind])=>kind==='email'),['email',{email:fixtureEmail,token:fixtureCode,type:'email'}])
 assert.equal(f.calls.some(([kind])=>kind==='totp'),false)
 assertNoEdge(f)
})
test('magic link hash goes through same verification gate without initiating send',async()=>{
 const f=fixture()
 assert.equal((await f.flow.confirmMagicLink('https://example.test')).state,'invalid_link')
 assert.deepEqual(await f.flow.confirmMagicLink(fixtureHash),{state:'second_factor_required',factorIds:['factor-totp']})
 assert.deepEqual(f.calls.find(([kind])=>kind==='email'),['email',{token_hash:fixtureHash,type:'email'}])
 assert.equal(f.calls.some(([kind])=>kind==='begin'),false)
 assertNoEdge(f)
})
test('first factor cannot proceed without preverified TOTP; no automatic enrollment',async()=>{
 for(const factors of [[],[{id:'pending',status:'unverified'}]]){
  const f=fixture({factors})
  assert.deepEqual(await enterOtp(f),{state:'second_factor_setup_required'})
  assert.deepEqual(f.calls.at(-1),['close',{scope:'local'}])
  assertNoEdge(f)
 }
})
test('factor lookup failure fails closed',async()=>{
 const f=fixture({factorError:true})
 assert.equal((await enterOtp(f)).state,'unavailable')
 assertNoEdge(f)
})
test('wrong factor, phone factor, and malformed TOTP rejected before SDK',async()=>{
 const f=fixture()
 await enterOtp(f)
 assert.equal((await f.flow.verifyTotp('other',fixtureCode)).state,'invalid_factor_or_code')
 assert.equal((await f.flow.verifyTotp('phone',fixtureCode)).state,'invalid_factor_or_code')
 assert.equal((await f.flow.verifyTotp('factor-totp','x')).state,'invalid_factor_or_code')
 assert.equal(f.calls.some(([kind])=>kind==='totp'),false)
 assertNoEdge(f)
})
test('TOTP before email is invalid',async()=>{
 const f=fixture()
 assert.equal((await f.flow.verifyTotp('factor-totp',fixtureCode)).state,'invalid_state')
 assert.deepEqual(f.calls,[])
})
test('TOTP failure and AAL1 fail closed, even if first factor succeeded',async()=>{
 for(const opts of [{totpError:true},{level:'aal1'}]){
  const f=fixture(opts)
  await enterOtp(f)
  assert.deepEqual(await f.flow.verifyTotp('factor-totp',fixtureCode),{state:'second_factor_failed'})
  assertNoEdge(f)
  assert.deepEqual(f.calls.at(-1),['close',{scope:'local'}])
 }
})
test('missing updated session does not call server',async()=>{
 const f=fixture({missingToken:true})
 await enterOtp(f)
 assert.deepEqual(await f.flow.verifyTotp('factor-totp',fixtureCode),{state:'sign_in'})
 assertNoEdge(f)
})
test('server must explicitly verify; failures cannot expose client',async()=>{
 for(const opts of [{status:403},{verdict:'denied'},{networkError:true}]){
  const f=fixture(opts)
  await enterOtp(f)
  const actual=await f.flow.verifyTotp('factor-totp',fixtureCode)
  assert.equal(actual.state,opts.networkError?'unavailable':'denied')
  assert.equal(actual.client,undefined)
  assert.deepEqual(f.calls.at(-1),['close',{scope:'local'}])
 }
})
test('success transports only updated AAL2 token to fixed verifier and then returns client',async()=>{
 const f=fixture()
 await enterOtp(f)
 const actual=await f.flow.verifyTotp('factor-totp',fixtureCode)
 assert.equal(actual.state,'verified')
 assert.equal(actual.client,f.client)
 assert.deepEqual(f.calls.find(([kind])=>kind==='totp'),['totp',{factorId:'factor-totp',code:fixtureCode}])
 const call=f.getRequest()
 assert.equal(call.url,verifyURL)
 assert.equal(call.opts.headers.Authorization,'Bearer fixture-aal2')
 assert.equal(call.opts.headers.apikey,'test-key')
 assert.equal(call.opts.method,'POST')
 assert.equal(call.opts.body,undefined)
 assert.equal(call.opts.redirect,'error')
 assert.equal(call.opts.credentials,'omit')
 assert.equal(call.opts.cache,'no-store')
 assert.equal(f.calls.some(([kind])=>kind==='close'),false)
 assert.deepEqual(await f.flow.verifyTotp('factor-totp',fixtureCode),{state:'closed'})
 assert.equal(f.calls.filter(([kind])=>kind==='edge').length,1)
})
test('simultaneous and cancelled TOTP cannot return a verified client',async()=>{
 let release
 const pending=new Promise(resolve=>{release=resolve})
 const f=fixture({deferTotp:pending})
 await enterOtp(f)
 const inFlight=f.flow.verifyTotp('factor-totp',fixtureCode)
 assert.equal((await f.flow.verifyTotp('factor-totp',fixtureCode)).state,'busy')
 assert.equal((await f.flow.cancel()).state,'cancelling')
 release()
 assert.deepEqual(await inFlight,{state:'cancelled'})
 assertNoEdge(f)
 assert.equal(f.calls.filter(([kind])=>kind==='close').length,1)
})
test('cancel after first factor never grants access',async()=>{
 const f=fixture()
 await enterOtp(f)
 assert.deepEqual(await f.flow.cancel(),{state:'cancelled'})
 assert.deepEqual(await f.flow.verifyTotp('factor-totp',fixtureCode),{state:'closed'})
 assertNoEdge(f)
})
test('unrelated origin rejected before creating client',async()=>{
 globalThis.location={origin:'https://example.org'}
 try { assert.deepEqual(createEmailAccess({createClient:()=>{throw Error('must not initialize')}}),{state:'wrong_origin'}) }
 finally {globalThis.location={origin:'https://toro.dreamcatcherhotel.com'}}
})
