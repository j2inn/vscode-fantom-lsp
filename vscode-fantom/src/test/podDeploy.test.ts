import * as assert from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { hasInstalledPod, installBundledPod } from '../podDeploy';

let passed = 0;
let failed = 0;
function test(name: string, fn: (root: string) => void): void {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'poddeploy-'));
  try { fn(root); passed++; console.log(`  ✓ ${name}`); } catch (e) {
    failed++; console.error(`  ✗ ${name}`); console.error(e);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
}

function layout(root: string, bundled: { [file: string]: string }, withLibFan = true): { bundledDir: string; fanHome: string } {
  const bundledDir = path.join(root, 'bundled');
  const fanHome = path.join(root, 'fan');
  fs.mkdirSync(bundledDir, { recursive: true });
  if (withLibFan) { fs.mkdirSync(path.join(fanHome, 'lib', 'fan'), { recursive: true }); }
  for (const [f, c] of Object.entries(bundled)) { fs.writeFileSync(path.join(bundledDir, f), c); }
  return { bundledDir, fanHome };
}

test('deploys the pod into a new installation (changed fanPath)', root => {
  const { bundledDir, fanHome } = layout(root, { 'new.pod': 'v1' });
  const r = installBundledPod(bundledDir, fanHome, 'new.pod', 'old.pod');
  assert.deepStrictEqual(r.ok && r.action, 'deployed');
  assert.strictEqual(fs.readFileSync(path.join(fanHome, 'lib', 'fan', 'new.pod'), 'utf8'), 'v1');
});

test('leaves an identical pod alone', root => {
  const { bundledDir, fanHome } = layout(root, { 'new.pod': 'v1' });
  installBundledPod(bundledDir, fanHome, 'new.pod', 'old.pod');
  const r = installBundledPod(bundledDir, fanHome, 'new.pod', 'old.pod');
  assert.deepStrictEqual(r.ok && r.action, 'unchanged');
});

test('updates a different pod', root => {
  const { bundledDir, fanHome } = layout(root, { 'new.pod': 'v2' });
  fs.writeFileSync(path.join(fanHome, 'lib', 'fan', 'new.pod'), 'v1');
  const r = installBundledPod(bundledDir, fanHome, 'new.pod', 'old.pod');
  assert.deepStrictEqual(r.ok && r.action, 'updated');
  assert.strictEqual(fs.readFileSync(path.join(fanHome, 'lib', 'fan', 'new.pod'), 'utf8'), 'v2');
});

test('falls back to the legacy pod name when only that one is bundled', root => {
  const { bundledDir, fanHome } = layout(root, { 'old.pod': 'legacy' });
  const r = installBundledPod(bundledDir, fanHome, 'new.pod', 'old.pod');
  assert.ok(r.ok && r.podName === 'old.pod');
  assert.ok(fs.existsSync(path.join(fanHome, 'lib', 'fan', 'old.pod')));
});

test('reports a missing bundled pod', root => {
  const { bundledDir, fanHome } = layout(root, {});
  const r = installBundledPod(bundledDir, fanHome, 'new.pod', 'old.pod');
  assert.ok(!r.ok && r.reason === 'bundledMissing');
});

test('reports a missing lib/fan folder of the installation', root => {
  const { bundledDir, fanHome } = layout(root, { 'new.pod': 'v1' }, false);
  const r = installBundledPod(bundledDir, fanHome, 'new.pod', 'old.pod');
  assert.ok(!r.ok && r.reason === 'targetDirMissing');
});

test('reports a failing copy instead of throwing', root => {
  const { bundledDir, fanHome } = layout(root, { 'new.pod': 'v2' });
  // a directory where the pod file should go makes the copy fail
  fs.mkdirSync(path.join(fanHome, 'lib', 'fan', 'new.pod'));
  const r = installBundledPod(bundledDir, fanHome, 'new.pod', 'old.pod');
  assert.ok(!r.ok);
});

test('hasInstalledPod finds either pod name', root => {
  const { fanHome } = layout(root, {});
  assert.strictEqual(hasInstalledPod(fanHome, ['new.pod', 'old.pod']), false);
  fs.writeFileSync(path.join(fanHome, 'lib', 'fan', 'old.pod'), 'x');
  assert.strictEqual(hasInstalledPod(fanHome, ['new.pod', 'old.pod']), true);
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) { process.exit(1); }
