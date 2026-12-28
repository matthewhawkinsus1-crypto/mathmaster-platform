// No test reaches the outside world: scripts/lib/testNetworkGuard.mjs refuses the connection, whichever way the code under
// test opens it. Each case runs in a child started the way the suite starts its files.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { hostOf, isThisMachine } from '../../scripts/lib/testNetworkGuard.mjs';

const GUARD = new URL('../../scripts/lib/testNetworkGuard.mjs', import.meta.url).href;
// `.invalid` is a name that can never exist (RFC 2606), so even with the guard gone these reach nobody.
const HOST = 'ai-provider.invalid';
// This guard alone, as the cases below are written: a child started with what this process inherited would also load
// the guard that fails the test that tried (tests/platform/helpers/outsideConnectionsGuard.mjs), and would report
// what it tried to this file's own tests. With both loaded the refusal is still this guard's: the last case but one.
const alone = () => {
  const env = { ...process.env };
  delete env.NODE_OPTIONS;
  delete env.MATHMASTER_OUTSIDE_CONNECTIONS_LOG;
  return env;
};
const runGuarded = (body) => spawnSync(process.execPath, ['--import', GUARD, '--input-type=module', '-e', body], { encoding: 'utf8', timeout: 30_000, env: alone() });

const WAYS = {
  'https.request, as the lesson draft\'s provider client opens it': `import https from 'node:https'; https.request('https://${HOST}/v1', { method: 'POST' }).on('error', (e) => console.log(e.code)).end('{}');`,
  'http.get': `import http from 'node:http'; http.get('http://${HOST}/').on('error', (e) => console.log(e.code));`,
  fetch: `fetch('https://${HOST}/').catch((e) => console.log(e.cause?.code ?? e.code));`,
  'tls.connect': `import tls from 'node:tls'; tls.connect({ host: '${HOST}', port: 443 }).on('error', (e) => console.log(e.code));`,
  'net.connect(port, host)': `import net from 'node:net'; net.connect(443, '${HOST}').on('error', (e) => console.log(e.code));`,
  'socket.connect(port, host)': `import net from 'node:net'; new net.Socket().on('error', (e) => console.log(e.code)).connect(443, '${HOST}');`,
  'an address written as numbers': `import net from 'node:net'; net.connect({ host: '192.0.2.1', port: 443 }).on('error', (e) => console.log(e.code));`,
};

for (const [way, body] of Object.entries(WAYS)) {
  test(`refused before an address is looked up: ${way}`, () => {
    const { stdout, stderr, status } = runGuarded(body);
    assert.equal(stdout.trim(), 'ETESTNETWORK', stderr);
    assert.match(stderr, /A test tried to connect to (ai-provider\.invalid|192\.0\.2\.1)\./);
    assert.equal(status, 0);
  });
}

test('this machine is still reachable, by fetch and by http', async () => {
  const server = http.createServer((_, response) => response.end('here'));
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  const { port } = server.address();
  try {
    assert.equal(await (await fetch(`http://127.0.0.1:${port}/`)).text(), 'here');
    assert.equal(await new Promise((resolve, reject) => {
      http.get({ host: 'localhost', port, family: 4 }, (response) => { response.on('data', (data) => resolve(String(data))); }).on('error', reject);
    }), 'here');
  } finally { server.close(); }
});

test('a name that only looks like this machine is not taken for it', () => {
  ['localhost', '127.0.0.1', '::1', '[::1]', '127.9.9.9'].forEach((host) => assert.ok(isThisMachine(host), host));
  ['localhost.example.com', '127.0.0.1.example.com', 'notlocalhost', '10.0.0.1', ''].forEach((host) => assert.ok(!isThisMachine(host), host));
  assert.equal(hostOf([{ path: '/tmp/a.sock' }]), null);
  assert.equal(hostOf([443]), 'localhost');
});

test('the suite puts the guard in every process it starts', () => {
  const folder = mkdtempSync(path.join(os.tmpdir(), 'network-guard-'));
  const file = path.join(folder, 'reaches.test.mjs');
  writeFileSync(file, `import test from 'node:test'; import https from 'node:https'; import { spawnSync } from 'node:child_process';
const reach = "require('https').get('https://${HOST}/').on('error', (e) => console.log(e.code))";
test('reaches', async () => {
  const code = await new Promise((resolve) => { https.get('https://${HOST}/').on('error', (error) => resolve(error.code)); });
  console.log('IN THE FILE ' + code);
  console.log('IN ITS CHILD ' + spawnSync(process.execPath, ['-e', reach], { encoding: 'utf8' }).stdout.trim());
});`);
  try {
    const env = alone();
    delete env.NODE_TEST_CONTEXT;
    const { stdout, status } = spawnSync(process.execPath, ['scripts/explain-test-failures.mjs', file], { encoding: 'utf8', env });
    assert.match(stdout, /IN THE FILE ETESTNETWORK/);
    assert.match(stdout, /IN ITS CHILD ETESTNETWORK/);
    // The suite loads the second guard too, and that one fails the test that tried, by name.
    assert.match(stdout, /Outside connections? tried and refused:\n\s+a connection to ai-provider\.invalid:443/);
    assert.notEqual(status, 0, 'a test that reached outside did not pass');
  } finally { rmSync(folder, { recursive: true, force: true }); }
});

test('the harness that runs Cloud Functions loads the guard too', () => {
  assert.match(readFileSync('tests/platform/helpers/wrappedFunctionsHarness.mjs', 'utf8'), /^import '\.\.\/\.\.\/\.\.\/scripts\/lib\/testNetworkGuard\.mjs';$/m);
});
