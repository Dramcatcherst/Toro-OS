import test from 'node:test';
import assert from 'node:assert/strict';
import {createChannelBridge} from './channels.mjs';
const setup = () => {
 const calls=[];
 const bridge=createChannelBridge({consult:async x=>{calls.push(x);return {status:'answered'};},authenticators:{portal:async s=>s==='valid'?{channel:'portal',session:{id:'server-a'}}:null,whatsapp:async s=>s==='valid'?{channel:'whatsapp',session:{id:'server-b'}}:null,chrome:async()=>({channel:'portal',session:{id:'wrong'}})}});
 return {bridge,calls};
};
test('natural query uses verified server session',async()=>{const {bridge,calls}=setup();assert.equal((await bridge({channel:'portal',session:'valid',query:'Dame el reporte'})).status,'answered');assert.deepEqual(calls,[{query:'Dame el reporte',session:{id:'server-a'}}]);});
test('distinct authenticated channels retain distinct sessions',async()=>{const {bridge,calls}=setup();await bridge({channel:'portal',session:'valid',query:'uno'});await bridge({channel:'whatsapp',session:'valid',query:'dos'});assert.deepEqual(calls.map(x=>x.session.id),['server-a','server-b']);});
test('unverified session denied without consult',async()=>{const {bridge,calls}=setup();assert.equal((await bridge({channel:'portal',session:{id:'forged'},query:'hola'})).status,'denied');assert.equal(calls.length,0);});
test('channel mismatch denied',async()=>{const {bridge,calls}=setup();assert.equal((await bridge({channel:'chrome',query:'hola'})).status,'denied');assert.equal(calls.length,0);});
test('unknown channel denied',async()=>{const {bridge,calls}=setup();assert.equal((await bridge({channel:'other',query:'hola'})).status,'denied');assert.equal(calls.length,0);});
test('invalid queries never reach consult',async()=>{const {bridge,calls}=setup();for(const query of ['', ' ', null, 'x'.repeat(5201)])assert.equal((await bridge({channel:'portal',session:'valid',query})).status,'invalid');assert.equal(calls.length,0);});
test('authentication failure is contained',async()=>{const bridge=createChannelBridge({consult:()=>assert.fail('unexpected consult'),authenticators:{portal:async()=>{throw Error('private');}}});assert.deepEqual(await bridge({channel:'portal',query:'hola'}),{status:'unavailable'});});
