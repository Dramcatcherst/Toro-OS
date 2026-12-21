// Offline review of authorized local copies. Integrity is not authenticity or permission.
import { createHash } from 'node:crypto';
import { constants, openSync, closeSync, fstatSync, readSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { evaluateRateBatch } from '../../src/lib/revenue-rate-comparison.mjs';

class PilotError extends Error {}
function requireValue(ok, code) { if (!ok) throw new PilotError(code); }
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
function readBounded(path, max) {
  const fd = openSync(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    const stat = fstatSync(fd);
    requireValue(stat.isFile() && stat.size > 0 && stat.size <= max, 'PILOT_FILE_LIMIT');
    const data = Buffer.alloc(max + 1);
    let size = 0, count;
    while (size < data.length && (count = readSync(fd, data, size, data.length - size, null)) > 0) size += count;
    requireValue(size <= max, 'PILOT_FILE_LIMIT');
    return data.subarray(0, size);
  } finally { closeSync(fd); }
}
function evidencePath(root, path) {
  requireValue(typeof path === 'string' && path.length > 0 && path.length <= 500 &&
    !isAbsolute(path) && !/^[A-Za-z]:/.test(path) && !path.split(/[\\/]/).includes('..'), 'EVIDENCE_PATH_UNSAFE');
  const actual = realpathSync(resolve(root, path));
  const rel = relative(root, actual);
  requireValue(rel && !isAbsolute(rel) && rel !== '..' && !rel.startsWith('../') && !rel.startsWith('..\\'), 'EVIDENCE_PATH_UNSAFE');
  return actual;
}

export function prepareRatePilot(manifest, { root, now = Date.now() }) {
  requireValue(object(manifest) && manifest.version === 1 &&
    ['observed', 'synthetic'].includes(manifest.dataMode) &&
    typeof manifest.scopeKey === 'string' && manifest.scopeKey.trim().length > 0 &&
    object(manifest.reference) && Array.isArray(manifest.quotes) && manifest.quotes.length <= 12 &&
    object(manifest.policy) && Array.isArray(manifest.policy.expectedSlots) && manifest.policy.expectedSlots.length <= 3 &&
    Array.isArray(manifest.evidence) && manifest.evidence.length <= 40 &&
    Object.keys(manifest).every(k => ['version','dataMode','scopeKey','reference','quotes','policy','evidence'].includes(k)),
  'PILOT_MANIFEST_INVALID');
  requireValue(Number.isFinite(now) && Number.isFinite(new Date(now).valueOf()), 'PILOT_CLOCK_INVALID');
  const quotes = [manifest.reference, ...manifest.quotes];
  // Validate the declared boundary before reading any evidence file. It is NOT auth.
  requireValue(quotes.every(q => object(q) && q.scopeKey === manifest.scopeKey), 'PILOT_SCOPE_MISMATCH');
  requireValue(quotes.every(q => q.dataMode === manifest.dataMode), 'PILOT_DATA_MODE_MISMATCH');
  const policy = { ...manifest.policy,
    now: manifest.dataMode === 'observed' ? new Date(now).toISOString() : manifest.policy.now };
  const comparison = evaluateRateBatch(manifest.reference, manifest.quotes, policy);
  const refs = new Set();
  for (const q of quotes) {
    for (const ref of [q.source?.evidenceRef, q.mappingEvidenceRef,
      q.currency !== policy.currency ? q.fx?.sourceRef : null]) {
      if (typeof ref === 'string' && ref.length) refs.add(ref);
    }
  }
  const entries = new Map();
  for (const e of manifest.evidence) {
    requireValue(object(e) && typeof e.ref === 'string' && e.ref.length > 0 &&
      typeof e.sha256 === 'string' && /^[a-f0-9]{64}$/.test(e.sha256) &&
      typeof e.path === 'string' && !entries.has(e.ref), 'EVIDENCE_MANIFEST_INVALID');
    entries.set(e.ref, e);
  }
  const issues = [], verifiedRefs = [];
  const base = realpathSync(root);
  let bytesRead = 0;
  for (const ref of refs) {
    const e = entries.get(ref);
    if (!e) { issues.push({ code: 'EVIDENCE_MISSING', ref }); continue; }
    try {
      const data = readBounded(evidencePath(base, e.path), Math.min(5 * 1024 * 1024, 25 * 1024 * 1024 - bytesRead));
      bytesRead += data.length;
      if (createHash('sha256').update(data).digest('hex') !== e.sha256)
        issues.push({ code: 'EVIDENCE_DIGEST_MISMATCH', ref });
      else verifiedRefs.push(ref);
    } catch (error) {
      issues.push({ code: error instanceof PilotError ? error.message : 'EVIDENCE_UNREADABLE', ref });
    }
  }
  if (comparison.status !== 'COMPARISON_PREPARED') issues.push({ code: 'COMPARISON_INCOMPLETE' });
  return {
    version: 1, status: issues.length ? 'REVIEW_INCOMPLETE' : 'READY_FOR_SOURCE_REVIEW',
    dataMode: manifest.dataMode, evaluatedAt: policy.now,
    evidence: { required: refs.size, verified: verifiedRefs.length, issues }, comparison,
    authorizationVerified: false, sourceAuthenticityVerified: false,
    canPersist: false, canPublish: false, canExecute: false,
    remainingGates: ['AUTHORIZED_CONSUMER', 'SOURCE_AUTHENTICITY_AND_MAPPING', 'AUTHORIZED_PERSISTENCE_READBACK'],
  };
}

const help = 'node scripts/revenue/prepare-rate-pilot.mjs --manifest <private-package/pilot.json> --out <private-report.json>\nOffline copies only; never grants permission or writes to a provider.\n';
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const { values } = parseArgs({ options: { manifest: { type: 'string' }, out: { type: 'string' }, help: { type: 'boolean' } } });
    if (values.help) console.log(help);
    else {
      requireValue(values.manifest && values.out, 'PILOT_PATHS_REQUIRED');
      const path = realpathSync(values.manifest);
      const manifest = JSON.parse(readBounded(path, 2 * 1024 * 1024).toString('utf8'));
      const report = prepareRatePilot(manifest, { root: dirname(path) });
      // New private local artifact only. Existing files and symlinks are never overwritten.
      writeFileSync(values.out, JSON.stringify(report, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
      console.log(JSON.stringify({ status: report.status, dataMode: report.dataMode,
        evidenceRequired: report.evidence.required, evidenceVerified: report.evidence.verified,
        issueCount: report.evidence.issues.length, canExecute: false }));
      process.exitCode = report.status === 'READY_FOR_SOURCE_REVIEW' ? 0 : 1;
    }
  } catch (error) {
    console.error(error instanceof PilotError ? error.message : 'PILOT_INPUT_OR_IO_ERROR');
    process.exitCode = 2;
  }
}
