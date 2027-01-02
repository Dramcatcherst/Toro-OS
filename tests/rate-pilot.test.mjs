import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, rmSync, symlinkSync, statSync, truncateSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { prepareRatePilot } from '../scripts/revenue/prepare-rate-pilot.mjs';

const now = Date.parse('2026-12-21T12:00:00Z');
const script = resolve('scripts/revenue/prepare-rate-pilot.mjs');
function fixture(t) {
  mkdirSync('reports', { recursive: true });
  const dir = mkdtempSync(resolve('reports/pilot-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const root = join(dir, 'package'); mkdirSync(root);
  const contents = 'FICTIONAL LOCAL EVIDENCE; NOT A LIVE QUOTE';
  writeFileSync(join(root, 'evidence.txt'), contents);
  const sha256 = createHash('sha256').update(contents).digest('hex');
  const reference = {
    version: 1, quoteId: 'fixture-quote', scopeKey: 'fixture-scope', dataMode: 'synthetic',
    propertyKey: 'fixture-property', unitKey: 'fixture-unit', category: 'double',
    comparisonClass: 'double', mappingEvidenceRef: 'fixture:mapping',
    source: { slot: 'direct', platform: 'direct', sellerKey: 'fixture-seller', listingId: 'fixture-listing',
      offerId: 'fixture-offer', evidenceRef: 'fixture:source', observedAt: '2026-12-21T11:59:00Z',
      url: 'https://example.invalid/fixture' },
    availability: 'available', currency: 'USD',
    stay: { checkIn: '2027-01-10', checkOut: '2027-01-12',
      allocation: [{ adults: 2, childAges: [], infants: 0, cribs: 0 }] },
    terms: { mealPlan: 'room_only', cancellationKey: 'fixture-flexible', paymentKey: 'fixture-arrival',
      depositKey: 'none', minNights: 1, eligibility: [] },
    price: { kind: 'guest_total', basis: 'stay', amount: '100.00', allMandatoryKnown: true, charges: [] },
  };
  const manifest = { version: 1, dataMode: 'synthetic', scopeKey: reference.scopeKey,
    policy: { now: new Date(now).toISOString(), mode: 'own_channels', currency: 'USD',
      maxAgeSeconds: 3600, maxSkewSeconds: 900, fxMaxAgeSeconds: 86400, expectedSlots: ['direct'] },
    reference, quotes: [structuredClone(reference)],
    evidence: ['fixture:source','fixture:mapping'].map(ref => ({ ref, path: 'evidence.txt', sha256 })),
  };
  return { root, dir, manifest, contents, run: () => prepareRatePilot(manifest, { root, now }) };
}

test('valid local copies prepare source review without granting authority or changing inputs', t => {
  const f = fixture(t), before = JSON.stringify(f.manifest), r = f.run();
  assert.equal(r.status, 'READY_FOR_SOURCE_REVIEW');
  assert.equal(r.evidence.verified, 2);
  for (const key of ['authorizationVerified','sourceAuthenticityVerified','canExecute','canPersist','canPublish'])
    assert.equal(r[key], false);
  assert.equal(JSON.stringify(f.manifest), before);
  assert.equal(readFileSync(join(f.root, 'evidence.txt'), 'utf8'), f.contents);
  assert.ok(!JSON.stringify(r).includes(f.contents));
});
test('missing mapping evidence blocks complete review', t => {
  const f = fixture(t); f.manifest.evidence.pop();
  assert.equal(f.run().status, 'REVIEW_INCOMPLETE');
  assert.deepEqual(f.run().evidence.issues, [{ code: 'EVIDENCE_MISSING', ref: 'fixture:mapping' }]);
});
test('changed evidence is rejected even when the quote is comparable', t => {
  const f = fixture(t); writeFileSync(join(f.root, 'evidence.txt'), 'changed');
  assert.equal(f.run().comparison.status, 'COMPARISON_PREPARED');
  assert.equal(f.run().status, 'REVIEW_INCOMPLETE');
  assert.ok(f.run().evidence.issues.every(i => i.code === 'EVIDENCE_DIGEST_MISMATCH'));
});
for (const kind of ['parent','absolute','symlink']) test('rejects evidence outside the package: ' + kind, t => {
  const f = fixture(t), outside = join(f.dir, 'private.txt'); writeFileSync(outside, 'DO_NOT_READ');
  if (kind === 'symlink') symlinkSync(outside, join(f.root, 'link.txt'));
  f.manifest.evidence[0].path = kind === 'parent' ? '../private.txt' : kind === 'absolute' ? outside : 'link.txt';
  assert.equal(f.run().evidence.issues[0].code, 'EVIDENCE_PATH_UNSAFE');
  assert.ok(!JSON.stringify(f.run()).includes('DO_NOT_READ'));
});
test('rejects foreign scope before opening evidence', t => {
  const f = fixture(t); f.manifest.quotes[0].scopeKey = 'other-scope'; f.manifest.evidence[0].path = '../absent';
  assert.throws(f.run, /PILOT_SCOPE_MISMATCH/);
});
test('rejects a mixture of observed and synthetic data', t => {
  const f = fixture(t); f.manifest.quotes[0].dataMode = 'observed';
  assert.throws(f.run, /PILOT_DATA_MODE_MISMATCH/);
});
test('observed copies use the actual evaluation clock instead of the manifest clock', t => {
  const f = fixture(t); f.manifest.dataMode = 'observed';
  for (const q of [f.manifest.reference, ...f.manifest.quotes]) q.dataMode = 'observed';
  const later = now + 7200000, r = prepareRatePilot(f.manifest, { root: f.root, now: later });
  assert.equal(r.evaluatedAt, new Date(later).toISOString());
  assert.equal(r.status, 'REVIEW_INCOMPLETE');
  assert.equal(r.comparison.referenceStatus, 'STALE');
  assert.equal(f.run().authorizationVerified, false);
});
test('external reference conflicts remain blocked through the local consumer', t => {
  const f = fixture(t); f.manifest.quotes[0].quoteId = 'conflict'; f.manifest.quotes[0].price.amount = '1.00';
  assert.equal(f.run().status, 'REVIEW_INCOMPLETE');
  assert.deepEqual(f.run().comparison.lowestObservedQuoteIds, []);
});
test('FX evidence is required independently of source and mapping evidence', t => {
  const f = fixture(t);
  for (const q of [f.manifest.reference, ...f.manifest.quotes]) {
    q.currency = 'CRC'; q.fx = { from: 'CRC', to: 'USD', rate: '0.002',
      asOf: new Date(now).toISOString(), sourceRef: 'fixture:fx', purpose: 'comparison' };
  }
  assert.ok(f.run().evidence.issues.some(i => i.ref === 'fixture:fx' && i.code === 'EVIDENCE_MISSING'));
});
test('duplicate evidence identities cannot overwrite another binding', t => {
  const f = fixture(t); f.manifest.evidence.push({ ...f.manifest.evidence[0] });
  assert.throws(f.run, /EVIDENCE_MANIFEST_INVALID/);
});
test('large evidence is rejected without copying it into the report', t => {
  const f = fixture(t); truncateSync(join(f.root, 'evidence.txt'), 6 * 1024 * 1024);
  assert.equal(f.run().evidence.issues[0].code, 'PILOT_FILE_LIMIT');
});
test('caller-supplied authorization flags cannot turn this tool into an approval gate', t => {
  const f = fixture(t); f.manifest.authorized = true;
  assert.throws(f.run, /PILOT_MANIFEST_INVALID/);
});
test('pilot limits reject oversized capture plans before reading files', t => {
  const f = fixture(t); f.manifest.quotes = Array.from({ length: 13 }, () => structuredClone(f.manifest.reference));
  assert.throws(f.run, /PILOT_MANIFEST_INVALID/);
  f.manifest.quotes = []; f.manifest.policy.expectedSlots = ['a','b','c','d'];
  assert.throws(f.run, /PILOT_MANIFEST_INVALID/);
});
test('aggregate evidence reads stop at the pilot byte budget', t => {
  const f = fixture(t), contents = Buffer.alloc(5 * 1024 * 1024, 'x');
  writeFileSync(join(f.root, 'evidence.txt'), contents);
  const sha256 = createHash('sha256').update(contents).digest('hex');
  f.manifest.quotes = Array.from({ length: 3 }, (_, i) => {
    const q = structuredClone(f.manifest.reference); q.quoteId = 'copy-' + i;
    q.source.evidenceRef = 'fixture:source-' + i; q.mappingEvidenceRef = 'fixture:map-' + i;
    return q;
  });
  const refs = ['fixture:source','fixture:mapping', ...f.manifest.quotes.flatMap(q => [q.source.evidenceRef,q.mappingEvidenceRef])];
  f.manifest.evidence = refs.map(ref => ({ ref, path: 'evidence.txt', sha256 }));
  assert.equal(f.run().status, 'REVIEW_INCOMPLETE');
  assert.ok(f.run().evidence.issues.some(i => i.code === 'PILOT_FILE_LIMIT'));
});
test('CLI produces a private report, minimal stdout and refuses to overwrite existing files', t => {
  const f = fixture(t), manifest = join(f.root, 'pilot.json'), out = join(f.dir, 'report.json');
  writeFileSync(manifest, JSON.stringify(f.manifest));
  const args = [script, '--manifest', manifest, '--out', out];
  const first = spawnSync(process.execPath, args, { encoding: 'utf8' });
  assert.equal(first.status, 0, first.stderr);
  assert.equal(JSON.parse(first.stdout).canExecute, false);
  assert.ok(!first.stdout.includes('100.00') && !first.stdout.includes('fixture-scope'));
  if (process.platform !== 'win32') assert.equal(statSync(out).mode & 0o777, 0o600);
  const before = readFileSync(out, 'utf8');
  const second = spawnSync(process.execPath, args, { encoding: 'utf8' });
  assert.equal(second.status, 2); assert.equal(readFileSync(out, 'utf8'), before);
  const link = join(f.dir, 'report-link.json'); symlinkSync(join(f.root, 'evidence.txt'), link);
  assert.equal(spawnSync(process.execPath, [script, '--manifest', manifest, '--out', link]).status, 2);
  assert.equal(readFileSync(join(f.root, 'evidence.txt'), 'utf8'), f.contents);
});
test('CLI reports incomplete evidence with exit 1, and malformed input with exit 2', t => {
  const f = fixture(t), manifest = join(f.root, 'pilot.json'), out = join(f.dir, 'report.json');
  f.manifest.evidence = []; writeFileSync(manifest, JSON.stringify(f.manifest));
  assert.equal(spawnSync(process.execPath, [script, '--manifest', manifest, '--out', out]).status, 1);
  writeFileSync(manifest, '{PRIVATE_INVALID_INPUT');
  const bad = spawnSync(process.execPath, [script, '--manifest', manifest, '--out', join(f.dir, 'bad.json')], { encoding: 'utf8' });
  assert.equal(bad.status, 2); assert.ok(!bad.stderr.includes('PRIVATE_INVALID_INPUT'));
});
