import test from 'node:test'
import assert from 'node:assert/strict'
import { enter } from './enter.mjs'
globalThis.location = { origin: 'https://toro.dreamcatcherhotel.com' }

for (const [name,status,state,expected] of [
  ['accepted',200,'verified','verified'], ['invalid payload',200,'unknown','denied'],
  ['forbidden',403,'verified','denied'], ['MFA pending',403,'second_factor_required','denied'],
  ['offline',0,null,'unavailable'], ['cancelled',-1,null,'sign_in']
]) test(name, async () => {
  let closed, config, call
  const client = { auth: {
    signInWithPasskey: async () => status < 0 ? { error: true } : { data: { session: { access_token: 'fixture' } } },
    signOut: async options => { closed = options.scope }
  } }
  const result = await enter({ publicKey: 'test',
    createClient: (_,key,options) => { config = options.auth; return client },
    request: async (url,opts) => { call = { url, opts }; return Response.json({state},{status}) }
  })
  assert.equal(config.persistSession,false)
  assert.equal(config.detectSessionInUrl,false)
  assert.equal(result.state,expected)
  assert.equal(result.client,expected === 'verified' ? client : undefined)
  assert.equal(closed,expected === 'verified' ? undefined : 'local')
  if (status < 0) assert.equal(call,undefined)
  else {
    assert.equal(call.url,'https://abtyrbqlqbsastmridzp.supabase.co/functions/v1/toro-access-v1')
    assert.equal(call.opts.redirect,'error')
    assert.equal(call.opts.body,undefined)
    assert.equal(call.opts.headers.Authorization,'Bearer fixture')
  }
})
test('reject an unrelated origin before authentication',async () => {
  globalThis.location.origin = 'https://example.org'
  assert.equal((await enter({})).state,'wrong_origin')
})
