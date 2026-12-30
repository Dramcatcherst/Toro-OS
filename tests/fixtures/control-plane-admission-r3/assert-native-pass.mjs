// Fail closed if a filtered PostgreSQL run did not execute its one required case.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const resultPath=process.argv[2];
assert.ok(resultPath,'Provide the TAP result produced by the native PostgreSQL run');
const result=readFileSync(resultPath,'utf8');
assert.match(result,/^ok \d+ - TORO R3 synthetic admission and one PostgreSQL receipt$/m,
  'The required native case must pass; a skipped or unmatched case is not evidence');
assert.match(result,/^# pass 1$/m,'Exactly one new native canary must pass');
assert.match(result,/^# fail 0$/m,'The native run must have no failures');
assert.match(result,/^# cancelled 0$/m,'A cancelled native run is not acceptance');
console.log('R03 native PostgreSQL case executed and passed; production acceptance remains separate.');
