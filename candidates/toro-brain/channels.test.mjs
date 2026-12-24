import test from 'node:test';
import assert from 'node:assert/strict';
import { createChannelBridge } from './channels.mjs';

test('all supported channels use the same consult function and verified session', async () => {
  const calls = [];
  const authenticators = Object.fromEntries(['portal','whatsapp','chrome'].map(channel => [channel, async () => ({channel, session: {actor:'verified'}})]));
  const bridge = createChannelBridge({authenticators, consult: async input => {calls.push(input); return {status:'ok'};}});
  for (const channel of Object.keys(authenticators)) assert.equal((await bridge({channel,session:{actor:'untrusted'},query:'consulta'})).status,'ok');
  assert.deepEqual(calls, Array.from({length:3},()=>({query:'consulta',session:{actor:'verified'}})));
});
test('rejects cross-channel authentication before consultation', async () => {
  const bridge = createChannelBridge({authenticators:{portal:async()=>({channel:'whatsapp',session:{actor:'x'}})},consult:async()=>assert.fail('unexpected consult')});
  assert.equal((await bridge({channel:'portal',query:'consulta'})).status,'denied');
});
test('rejects unregistered channels even with an authenticator', async () => {
  const bridge = createChannelBridge({authenticators:{facebook:async()=>assert.fail('unexpected auth')},consult:async()=>assert.fail('unexpected consult')});
  assert.equal((await bridge({channel:'facebook',query:'consulta'})).status,'denied');
});
test('fails closed when authentication fails', async () => {
  const bridge = createChannelBridge({authenticators:{whatsapp:async()=>{throw Error('private');}},consult:async()=>assert.fail('unexpected consult')});
  assert.deepEqual(await bridge({channel:'whatsapp',query:'consulta'}),{status:'unavailable'});
});
