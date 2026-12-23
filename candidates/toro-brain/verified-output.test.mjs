import test from 'node:test';import assert from 'node:assert/strict';import {verifiedOutput as v} from './verified-output.mjs';
const row={name:'reservas',text:'3 llegadas',freshness:'stale'};
test('reject unsupported generated claim',()=>assert.ok(!v({status:'candidate_summary',text:'100 llegadas',evidence:[row]}).text.includes('100')));
test('label stale',()=>assert.match(v({status:'evidence_only',evidence:[row]}).text,/Desactualizado/));
test('label unknown',()=>assert.match(v({status:'evidence_only',evidence:[{...row,freshness:null}]}).text,/desconocida/));
test('empty not zero',()=>assert.match(v({status:'evidence_only',evidence:[]}).text,/no equivale a cero/));
test('denied hides evidence',()=>assert.equal(v({status:'denied',evidence:[row]}).status,'unavailable'));
test('sensitive omitted',()=>assert.equal(v({status:'evidence_only',evidence:[{...row,text:'password secreto'}]}).status,'no_evidence'));
