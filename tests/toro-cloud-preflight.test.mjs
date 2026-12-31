import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/toro-cloud-preflight.sh', import.meta.url));
const url = 'https://github.com/Dramcatcherst/Toro-OS.git';
const run = (cwd, cmd, args) => spawnSync(cmd, args, { cwd, encoding: 'utf8' });
function git(cwd, ...args) {
  const p = run(cwd, 'git', args);
  assert.equal(p.status, 0, p.stderr);
  return p.stdout.trim();
}
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'toro-cloud-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const remote = join(root, 'remote.git');
  const source = join(root, 'source');
  const work = join(root, 'work');
  mkdirSync(source);
  git(root, 'init', '--bare', '--initial-branch=main', remote);
  git(source, 'init', '--initial-branch=main');
  git(source, 'config', 'user.name', 'Fixture');
  git(source, 'config', 'user.email', 'fixture@example.invalid');
  mkdirSync(join(source, 'scripts'));
  writeFileSync(join(source, 'package.json'), JSON.stringify({ scripts: { 'plan:verificar': 'node scripts/verify-general-plan.mjs' } }));
  writeFileSync(join(source, 'scripts/verify-general-plan.mjs'), 'process.exit(Number(process.env.TEST_VERIFY_EXIT || 0));\n');
  writeFileSync(join(source, 'file.txt'), 'base\n');
  git(source, 'add', '.');
  git(source, 'commit', '-m', 'base');
  git(source, 'remote', 'add', 'origin', remote);
  git(source, 'push', 'origin', 'main');
  git(root, 'clone', remote, work);
  git(work, 'config', 'user.name', 'Fixture');
  git(work, 'config', 'user.email', 'fixture@example.invalid');
  git(work, 'remote', 'set-url', 'origin', url);
  // Only the isolated test repo rewrites the exact canonical URL to the local fixture.
  git(work, 'config', 'url.' + remote + '.insteadOf', url);
  const before = git(work, 'rev-parse', 'HEAD');
  const advance = () => {
    writeFileSync(join(source, 'file.txt'), 'remote advance\n');
    git(source, 'add', 'file.txt'); git(source, 'commit', '-m', 'advance');
    git(source, 'push', 'origin', 'main');
    return git(source, 'rev-parse', 'HEAD');
  };
  const preflight = (mode = '--check', env = {}) => spawnSync('bash', [script, mode], {cwd: work, encoding:'utf8', env: {...process.env, ...env}});
  return {work, before, advance, preflight};
}
test('clean current checkout verifies without moving HEAD', t => {
  const f = fixture(t);
  assert.equal(f.preflight().status, 0);
  assert.equal(git(f.work, 'rev-parse', 'HEAD'), f.before);
});
test('explicit sync fast-forwards clean main and preserves backup ref', t => {
  const f = fixture(t); const next = f.advance();
  const p = f.preflight('--sync-clean-defaults');
  assert.equal(p.status, 0, p.stdout + p.stderr);
  assert.equal(git(f.work, 'rev-parse', 'HEAD'), next);
  assert.equal(git(f.work, 'rev-parse', 'refs/backup/toro-cloud/' + f.before), f.before);
});
test('default check never fast-forwards and dirty checkout is preserved', t => {
  const f = fixture(t); f.advance();
  assert.equal(f.preflight().status, 1);
  writeFileSync(join(f.work, 'file.txt'), 'my work\n');
  assert.equal(f.preflight('--sync-clean-defaults').status, 1);
  assert.equal(git(f.work, 'rev-parse', 'HEAD'), f.before);
  assert.equal(readFileSync(join(f.work, 'file.txt'), 'utf8'), 'my work\n');
});
test('task branch and divergent local commits remain untouched', t => {
  const f = fixture(t); f.advance();
  git(f.work, 'switch', '-c', 'task-fixture');
  assert.equal(f.preflight('--sync-clean-defaults').status, 1);
  writeFileSync(join(f.work, 'my.txt'), 'mine'); git(f.work, 'add', 'my.txt'); git(f.work, 'commit', '-m', 'mine');
  const local = git(f.work, 'rev-parse', 'HEAD');
  assert.equal(f.preflight('--sync-clean-defaults').status, 1);
  assert.equal(git(f.work, 'rev-parse', 'HEAD'), local);
});
test('ahead task branch is preserved and an incorrect origin is rejected', t => {
  const f = fixture(t); git(f.work, 'switch', '-c', 'task');
  writeFileSync(join(f.work, 'my.txt'), 'mine'); git(f.work, 'add', 'my.txt'); git(f.work, 'commit', '-m', 'mine');
  const local = git(f.work, 'rev-parse', 'HEAD');
  assert.equal(f.preflight('--sync-clean-defaults').status, 0);
  assert.equal(git(f.work, 'rev-parse', 'HEAD'), local);
  git(f.work, 'remote', 'set-url', 'origin', 'https://github.com/not-toro/foreign.git');
  assert.equal(f.preflight().status, 2);
});
test('document mismatch and unavailable verification remain distinct', t => {
  const f = fixture(t);
  assert.equal(f.preflight('--check', {TEST_VERIFY_EXIT: '1'}).status, 1);
  assert.equal(f.preflight('--check', {TEST_VERIFY_EXIT: '2'}).status, 2);
});
