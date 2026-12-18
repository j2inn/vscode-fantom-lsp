import * as assert from 'assert';
import { restartForConfigChange, RestartSteps } from '../configRestart';

let passed = 0;
let failed = 0;
async function test(name: string, fn: () => Promise<void>): Promise<void> {
  try { await fn(); passed++; console.log(`  ✓ ${name}`); } catch (e) {
    failed++; console.error(`  ✗ ${name}`); console.error(e);
  }
}

function steps(calls: string[], opts: { config?: string; deployOk?: boolean } = {}): RestartSteps<string> {
  return {
    stop: async () => { calls.push('stop'); },
    readConfig: async () => { calls.push('read'); return 'config' in opts ? opts.config : 'newFan'; },
    deployPod: async c => { calls.push(`deploy:${c}`); return opts.deployOk !== false; },
    start: async c => { calls.push(`start:${c}`); },
  };
}

async function main(): Promise<void> {
  await test('deploys the pod into the new installation before starting the server', async () => {
    const calls: string[] = [];
    assert.strictEqual(await restartForConfigChange(steps(calls)), true);
    assert.deepStrictEqual(calls, ['stop', 'read', 'deploy:newFan', 'start:newFan']);
  });

  await test('does not start the server when the pod cannot be deployed', async () => {
    const calls: string[] = [];
    assert.strictEqual(await restartForConfigChange(steps(calls, { deployOk: false })), false);
    assert.deepStrictEqual(calls, ['stop', 'read', 'deploy:newFan']);
  });

  await test('does not deploy or start when the configuration is missing or invalid', async () => {
    const calls: string[] = [];
    assert.strictEqual(await restartForConfigChange(steps(calls, { config: undefined })), false);
    assert.deepStrictEqual(calls, ['stop', 'read']);
  });

  await test('propagates a failing start so the caller can log it', async () => {
    const s = steps([]);
    s.start = async () => { throw new Error('boom'); };
    await assert.rejects(restartForConfigChange(s), /boom/);
  });

  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) { process.exit(1); }
}

main();
