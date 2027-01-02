import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, chmodSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, matchesGlob } from 'node:path';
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
// Snapshot file names and bytes, not timestamps: read-only must not write Git metadata.
function snapshotGit(work) {
  const root = join(work, '.git');
  const files = {};
  function visit(dir, prefix = '') {
    for (const entry of readdirSync(dir, {withFileTypes: true})) {
      const name = prefix + entry.name;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) visit(path, name + '/');
      else if (entry.isFile()) files[name] = createHash('sha256').update(readFileSync(path)).digest('hex');
    }
  }
  visit(root);
  return files;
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
  return {work, before, advance, preflight, source};
}
test('clean current checkout verifies without moving HEAD', t => {
  const f = fixture(t);
  const metadata = snapshotGit(f.work);
  const p = f.preflight();
  assert.equal(p.status, 0, p.stdout + p.stderr);
  assert.deepEqual(snapshotGit(f.work), metadata);
  assert.match(p.stdout, new RegExp(`TORO_PREFLIGHT_OK_V2 head=${f.before} main=${f.before} branch=main mode=check observed_at=\\d{4}-\\d{2}-\\d{2}T`));
  assert.equal(git(f.work, 'rev-parse', 'HEAD'), f.before);
});
test('explicit sync fast-forwards clean main and preserves backup ref', t => {
  const f = fixture(t); const next = f.advance();
  const p = f.preflight('--sync-clean-defaults');
  assert.equal(p.status, 0, p.stdout + p.stderr);
  assert.equal(git(f.work, 'rev-parse', 'HEAD'), next);
  assert.equal(git(f.work, 'rev-parse', 'refs/backup/toro-cloud/' + f.before), f.before);
  assert.match(p.stdout, new RegExp(`TORO_PREFLIGHT_OK_V2 head=${next} main=${next} branch=main mode=sync-clean-defaults`));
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

test('nonzero outcomes never emit a fresh success receipt', t => {
  const f = fixture(t);
  for (const code of ['1','2']) {
    const p = f.preflight('--check', {TEST_VERIFY_EXIT: code});
    assert.equal(p.status, Number(code));
    assert.doesNotMatch(p.stdout, /TORO_PREFLIGHT_OK_V2/);
  }
  f.advance();
  const p = f.preflight();
  assert.equal(p.status, 1);
  assert.doesNotMatch(p.stdout, /TORO_PREFLIGHT_OK_V2/);
});
test('checkout mutation during document verification cannot emit a success receipt', t => {
  const f = fixture(t);
  writeFileSync(join(f.work, 'scripts/verify-general-plan.mjs'), "import {writeFileSync} from 'node:fs'; writeFileSync('file.txt', 'changed during verification');\n");
  git(f.work, 'switch', '-c', 'task');
  git(f.work, 'add', '.'); git(f.work, 'commit', '-m', 'fixture verifier');
  const local = git(f.work, 'rev-parse', 'HEAD');
  const p = f.preflight();
  assert.equal(p.status, 1, p.stdout + p.stderr);
  assert.doesNotMatch(p.stdout, /TORO_PREFLIGHT_OK_V2/);
  assert.equal(git(f.work, 'rev-parse', 'HEAD'), local);
  assert.equal(readFileSync(join(f.work, 'file.txt'), 'utf8'), 'changed during verification');
  assert.match(p.stderr, /Checkout cambió durante el preflight/);
});
test('remote main advancing during verification cannot emit a success receipt', t => {
  const f = fixture(t);
  writeFileSync(join(f.work, 'scripts/verify-general-plan.mjs'), "import {execFileSync} from 'node:child_process'; for (const args of [['-C',process.env.R05_SOURCE,'commit','--allow-empty','-m','race'], ['-C',process.env.R05_SOURCE,'push','origin','main']]) execFileSync('git',args);\n");
  git(f.work, 'switch', '-c', 'task');
  git(f.work, 'add', '.'); git(f.work, 'commit', '-m', 'fixture verifier');
  const local = git(f.work, 'rev-parse', 'HEAD');
  const p = f.preflight('--check', {R05_SOURCE:join(f.work,'..','source')});
  assert.equal(p.status, 1, p.stdout + p.stderr);
  assert.match(p.stderr, /Main cambió durante el preflight/);
  assert.doesNotMatch(p.stdout, /TORO_PREFLIGHT_OK_V2/);
  assert.equal(git(f.work, 'rev-parse', 'HEAD'), local);
});

test('stale read-only check neither downloads objects nor modifies Git metadata', t => {
  const f = fixture(t); const next = f.advance();
  assert.notEqual(run(f.work, 'git', ['cat-file', '-e', next + '^{commit}']).status, 0);
  const metadata = snapshotGit(f.work);
  const p = f.preflight();
  assert.equal(p.status, 1, p.stdout + p.stderr);
  assert.match(p.stderr, /Main remoto no está en los objetos locales/);
  assert.doesNotMatch(p.stdout, /TORO_PREFLIGHT_OK_V2/);
  assert.deepEqual(snapshotGit(f.work), metadata);
  assert.notEqual(run(f.work, 'git', ['cat-file', '-e', next + '^{commit}']).status, 0);
});
test('read-only check preserves dirty work and Git metadata', t => {
  const f = fixture(t);
  writeFileSync(join(f.work, 'file.txt'), 'unsaved work\n');
  const metadata = snapshotGit(f.work);
  const p = f.preflight();
  assert.equal(p.status, 1, p.stdout + p.stderr);
  assert.doesNotMatch(p.stdout, /TORO_PREFLIGHT_OK_V2/);
  assert.deepEqual(snapshotGit(f.work), metadata);
  assert.equal(readFileSync(join(f.work, 'file.txt'), 'utf8'), 'unsaved work\n');
});

const setup = fileURLToPath(new URL('../scripts/toro-cloud-setup.sh', import.meta.url));
// Real npm + local file dependency, no package registry or application install.
function provisionFixture(t) {
  const f = fixture(t);
  const at = name => join(f.source, name);
  const local = join(f.work, '..');
  const env = {...process.env, npm_config_offline:'true', npm_config_cache:join(local,'npm-cache'),
    npm_config_audit:'false', npm_config_fund:'false', npm_config_update_notifier:'false'};
  mkdirSync(at('fixture-tool'));
  writeFileSync(at('fixture-tool/package.json'), JSON.stringify({
    name:'fixture-tool', version:'1.0.0', bin:{next:'cli.js', vitest:'cli.js', eslint:'cli.js'}
  }));
  writeFileSync(at('fixture-tool/cli.js'), '#!/usr/bin/env node\n');
  chmodSync(at('fixture-tool/cli.js'), 0o755);
  const pkg = JSON.parse(readFileSync(at('package.json'), 'utf8'));
  pkg.name = 'fixture-app';
  pkg.version = '1.0.0';
  pkg.devDependencies = {'fixture-tool':'file:fixture-tool'};
  writeFileSync(at('package.json'), JSON.stringify(pkg));
  writeFileSync(at('.gitignore'), '/node_modules/\n');
  writeFileSync(at('scripts/toro-cloud-preflight.sh'), readFileSync(script));
  const lock = spawnSync('npm', ['install','--package-lock-only','--ignore-scripts','--offline'], {cwd:f.source, env, encoding:'utf8'});
  assert.equal(lock.status, 0, lock.stderr);
  const publish = () => {
    git(f.source, 'add', '.'); git(f.source, 'commit', '-m', 'fixture deps');
    git(f.source, 'push', 'origin', 'main');
    git(f.work, 'fetch', 'origin', 'main'); git(f.work, 'merge', '--ff-only', 'FETCH_HEAD');
  };
  publish();
  const ensure = (args = ['--ensure-deps']) => spawnSync('bash', [setup, ...args], {cwd:f.work, env, encoding:'utf8'});
  return {...f, ensure, publish};
}
test('explicit setup installs once, reuses after restore, invalidates on lock change or missing tool', t => {
  const f = provisionFixture(t);
  function expect(result) {
    const p = f.ensure();
    assert.equal(p.status, 0, p.stdout + p.stderr);
    assert.match(p.stdout, new RegExp('^TORO_DEPS_' + result + '$', 'm'));
  }
  expect('INSTALLED');
  writeFileSync(join(f.work,'node_modules','keep.txt'), 'cache');
  git(f.work, 'switch', '-c', 'work');
  expect('REUSED');
  assert.equal(readFileSync(join(f.work,'node_modules','keep.txt'),'utf8'), 'cache');
  rmSync(join(f.work,'node_modules','.bin','next'));
  expect('INSTALLED');
  const lock = join(f.source,'package-lock.json');
  writeFileSync(lock, readFileSync(lock,'utf8') + '\n');
  f.publish();
  expect('INSTALLED');
  expect('REUSED');
});
test('setup requires opt-in, a default clean branch and the current remote revision', t => {
  const f = provisionFixture(t);
  assert.equal(f.ensure([]).status, 2);
  git(f.work, 'switch', '-c', 'feature/keep');
  assert.equal(f.ensure().status, 2);
  git(f.work, 'switch', 'main');
  writeFileSync(join(f.work,'file.txt'), 'local edits');
  assert.equal(f.ensure().status, 2);
  assert.equal(readFileSync(join(f.work,'file.txt'),'utf8'), 'local edits');
  git(f.work, 'switch', '-c', 'work');
  git(f.work, 'add', 'file.txt'); git(f.work, 'commit', '-m', 'ahead');
  assert.equal(f.ensure().status, 2);
  assert.ok(!readdirSync(f.work).includes('node_modules'));
});

test('technical branch rule keeps existing opt-outs and excludes unrelated branches', () => {
  const rules = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).git.deploymentEnabled;
  assert.equal(rules.main, false);
  const pattern = 'codex/toro-cloud-r[0-9]*';
  assert.equal(rules[pattern], false);
  for (const suffix of ['05', '06', '11-sessionstart', '14-continuity-skill', '16-resume']) {
    assert.ok(matchesGlob('codex/toro-cloud-r' + suffix, pattern));
  }
  assert.ok(!matchesGlob('codex/toro-cloud-release', pattern));
  assert.ok(!matchesGlob('codex/app-preview', pattern));
});
