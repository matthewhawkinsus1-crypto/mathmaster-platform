// No test reaches outside this machine (tests/platform/helpers/outsideConnectionsGuard.mjs).
//
// Each case below is a small test file run in its own `node --test`, as the
// suite runs one. The file tries one way out and swallows the error, as the
// Firebase SDK does. With the guard it must FAIL, the failing test must be the
// one that tried, and the output must name the host. Every target is a name
// that cannot exist (.invalid) or an address kept for documentation
// (192.0.2.0/24), so a guard that failed to refuse would still reach no one.
import net from 'node:net';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  OUTSIDE_CONNECTION_CODE, describeAttempts, isThisMachine, proxyEndpoints, refusal, tcpTarget, udpTarget,
} from './helpers/outsideConnectionsGuard.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const GUARD = path.join(REPO, 'tests/platform/helpers/outsideConnectionsGuard.mjs');
const GUARD_URL = pathToFileURL(GUARD).href;
// The guard the platform suite loads before this one (scripts/explain-test-failures.mjs puts it in NODE_OPTIONS).
const SUITE_GUARD = path.join(REPO, 'scripts/lib/testNetworkGuard.mjs');

const HEAD = `
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const fromRepo = async (name) => import(pathToFileURL(createRequire(process.env.FIXTURE_REPO + '/package.json').resolve(name)).href);
const within = (promise, ms = 4000) => Promise.race([Promise.resolve(promise).then(() => 'answered', (error) => 'error: ' + (error?.code || error?.message)), new Promise((done) => setTimeout(() => done('no answer'), ms))]);
test('before: nothing tried', () => {});
`;
const TAIL = `
test('after: nothing tried', () => {});
test('the file ends', () => { setTimeout(() => process.exit(process.exitCode || 0), 100).unref(); });
`;

// Run a fixture as the suite would. `load`: 'preload' (--import, the runner's way), 'import' (a helper's way) or 'none'.
function runFixture(body, { load = 'preload', env = {}, plain = false, tail = TAIL, suiteGuardFirst = false, suiteGuardLast = false } = {}) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'outside-guard-'));
  const file = path.join(dir, plain ? 'script.mjs' : 'fixture.test.mjs');
  writeFileSync(file, `${load === 'import' ? `import ${JSON.stringify(GUARD_URL)};\n` : ''}${plain ? body : HEAD + body + tail}`);
  const childEnv = { ...process.env, FIXTURE_REPO: REPO, ...env };
  // A test file started from inside a test file runs nothing unless this is taken out.
  delete childEnv.NODE_TEST_CONTEXT;
  delete childEnv.MATHMASTER_OUTSIDE_CONNECTIONS_LOG;
  childEnv.NODE_OPTIONS = '';
  for (const name of Object.keys(childEnv)) if (/_proxy$/i.test(name) && !(name in env)) delete childEnv[name];
  const args = [...(suiteGuardFirst ? [`--import=${SUITE_GUARD}`] : []), ...(load === 'preload' ? [`--import=${GUARD}`] : []), ...(suiteGuardLast ? [`--import=${SUITE_GUARD}`] : []), ...(plain ? [] : ['--test']), file];
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, { env: childEnv, cwd: dir });
    let out = '';
    child.stdout.on('data', (chunk) => { out += chunk; });
    child.stderr.on('data', (chunk) => { out += chunk; });
    const timer = setTimeout(() => child.kill('SIGKILL'), 60_000);
    child.on('close', (code) => { clearTimeout(timer); rmSync(dir, { recursive: true, force: true }); resolve({ code, out }); });
  });
}

const result = (out, name) => {
  const line = out.split('\n').find((text) => new RegExp(`^(not ok|ok) \\d+ - ${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`).test(text));
  return line ? line.split(' - ')[0].replace(/ \d+$/, '') : 'missing';
};

// Every way out, each tried inside a test named 'tries'. The error is always swallowed.
const WAYS_OUT = [
  ['fetch', 'outside.invalid:443', "await fetch('https://outside.invalid/read').catch(() => {});"],
  ['fetch by address', '192.0.2.10:8080', "await fetch('http://192.0.2.10:8080/read').catch(() => {});"],
  ['http.request, which XMLHttpRequest comes down to', 'xhr.outside.invalid:80', "const http = await import('node:http'); await new Promise((done) => http.get('http://xhr.outside.invalid/x', done).on('error', done));"],
  ['https.request', 'tls.outside.invalid:443', "const https = await import('node:https'); await new Promise((done) => https.get('https://tls.outside.invalid/x', done).on('error', done));"],
  ['the built-in WebSocket', 'socket.outside.invalid', "await new Promise((done) => { const socket = new WebSocket('wss://socket.outside.invalid/live'); socket.onerror = done; socket.onopen = done; setTimeout(done, 3000); });"],
  ['the ws package', 'ws.outside.invalid:443', "const { default: WS } = await fromRepo('ws'); await new Promise((done) => { const socket = new (WS.WebSocket || WS)('wss://ws.outside.invalid/live'); socket.on('error', done); socket.on('open', done); });"],
  ['an HTTP/2 session, which gRPC rides on', 'grpc.outside.invalid:443', "const http2 = await import('node:http2'); await new Promise((done) => { const session = http2.connect('https://grpc.outside.invalid'); session.on('error', done); session.on('connect', done); });"],
  ['a bare TCP socket', '192.0.2.44:5000', "const net = await import('node:net'); await new Promise((done) => net.connect(5000, '192.0.2.44').on('error', done).on('connect', done));"],
  ['a TLS socket', 'direct.outside.invalid:8443', "const tls = await import('node:tls'); await new Promise((done) => tls.connect({ host: 'direct.outside.invalid', port: 8443 }).on('error', done).on('secureConnect', done));"],
  ['a name lookup', 'lookup.outside.invalid', "const dns = await import('node:dns'); await new Promise((done) => dns.lookup('lookup.outside.invalid', done));"],
  ['a name lookup imported by name', 'named.outside.invalid', "const { lookup } = await import('node:dns'); const { resolve4 } = await import('node:dns/promises'); await new Promise((done) => lookup('named.outside.invalid', done)); await resolve4('named.outside.invalid').catch(() => {});"],
  ['a name lookup with options', 'lookup4.outside.invalid', "const dns = await import('node:dns'); await new Promise((done) => dns.lookup('lookup4.outside.invalid', { family: 4 }, done));"],
  ['a name lookup by promise', 'lookup-p.outside.invalid', "const dns = await import('node:dns'); await dns.promises.lookup('lookup-p.outside.invalid').catch(() => {});"],
  ['a DNS query', 'query.outside.invalid', "const dns = await import('node:dns'); await new Promise((done) => dns.resolve4('query.outside.invalid', done));"],
  ['a DNS query through a resolver', 'resolver.outside.invalid', "const dns = await import('node:dns'); await new dns.promises.Resolver().resolveTxt('resolver.outside.invalid').catch(() => {}); await new Promise((done) => new dns.Resolver().resolve('resolver.outside.invalid', done));"],
  ['a UDP packet', '192.0.2.53:53', "const dgram = await import('node:dgram'); await new Promise((done) => { const socket = dgram.createSocket('udp4'); socket.send('x', 53, '192.0.2.53', () => { socket.close(); done(); }); });"],
  ['the Firestore client SDK', 'firestore.outside.invalid', "const { initializeApp } = await fromRepo('firebase/app'); const { initializeFirestore, doc, getDocFromServer } = await fromRepo('firebase/firestore'); const db = initializeFirestore(initializeApp({ projectId: 'guard-fixture', apiKey: 'none' }), { host: 'firestore.outside.invalid', ssl: true }); await within(getDocFromServer(doc(db, 'made-up/none')));"],
  ['the Firestore client SDK on long polling', 'poll.outside.invalid', "const { initializeApp } = await fromRepo('firebase/app'); const { initializeFirestore, doc, getDocFromServer } = await fromRepo('firebase/firestore'); const db = initializeFirestore(initializeApp({ projectId: 'guard-fixture', apiKey: 'none' }), { host: 'poll.outside.invalid', ssl: true, experimentalForceLongPolling: true }); await within(getDocFromServer(doc(db, 'made-up/none')));"],
  ['the Firebase Auth SDK', 'auth.outside.invalid:9099', "const { initializeApp } = await fromRepo('firebase/app'); const { initializeAuth, connectAuthEmulator, signInAnonymously } = await fromRepo('firebase/auth'); const auth = initializeAuth(initializeApp({ projectId: 'guard-fixture', apiKey: 'none' })); connectAuthEmulator(auth, 'http://auth.outside.invalid:9099', { disableWarnings: true }); await within(signInAnonymously(auth));"],
  ['the Realtime Database SDK', 'rtdb.outside.invalid', "const { initializeApp } = await fromRepo('firebase/app'); const { getDatabase, ref, get } = await fromRepo('firebase/database'); const db = getDatabase(initializeApp({ projectId: 'guard-fixture', apiKey: 'none' }), 'https://rtdb.outside.invalid'); await within(get(ref(db, 'made-up')), 3000);"],
  ['the Admin SDK Firestore', 'admin.outside.invalid', "const { Firestore } = await fromRepo('@google-cloud/firestore'); const db = new Firestore({ projectId: 'guard-fixture', servicePath: 'admin.outside.invalid', port: 443, credentials: { client_email: 'x@y.invalid', private_key: 'none' } }); await within(db.doc('made-up/none').get(), 3000);", { FIXTURE_REPO: path.join(REPO, 'functions') }],
];

for (const [way, host, code, env] of WAYS_OUT) {
  test(`${way}: the test that tried fails, and the host is named`, async () => {
    const { code: exit, out } = await runFixture(`test('tries', async () => { ${code} });`, { env });
    assert.notEqual(exit, 0, `the run must fail\n${out}`);
    assert.equal(result(out, 'tries'), 'not ok', `the test that tried must be the one that fails\n${out}`);
    assert.equal(result(out, 'before: nothing tried'), 'ok', out);
    assert.equal(result(out, 'after: nothing tried'), 'ok', `a quiet test after it must not be blamed\n${out}`);
    assert.ok(out.includes(host.split(':')[0]), `the output must name ${host}\n${out}`);
    assert.match(out, /Outside connections? tried and refused:/);
    assert.match(out, /A test may reach localhost and the emulators only/);
  });
}

test('with no guard the same file passes: the fault the guard is for', async () => {
  // The lookup of a name that cannot exist fails by itself, the error is swallowed, and nothing is red.
  const { code, out } = await runFixture("test('tries', async () => { await fetch('https://outside.invalid/read').catch(() => {}); });", { load: 'none' });
  assert.equal(code, 0, out);
  assert.equal(result(out, 'tries'), 'ok');
});

test('loaded the way a helper loads it (an import in the file), it fails the test as well', async () => {
  const { code, out } = await runFixture("test('tries', async () => { await fetch('https://helper.outside.invalid/read').catch(() => {}); });", { load: 'import' });
  assert.notEqual(code, 0, out);
  assert.equal(result(out, 'tries'), 'not ok', out);
  assert.ok(out.includes('helper.outside.invalid'), out);
});

test('this machine is allowed: a local server by address and by name, a pipe, and an emulator port with nothing on it', async () => {
  const { code, out } = await runFixture(`
test('local', async () => {
  const http = await import('node:http'); const net = await import('node:net'); const os = await import('node:os'); const path = await import('node:path');
  const server = http.createServer((request, response) => response.end('here')).listen(0, '127.0.0.1');
  await new Promise((done) => server.once('listening', done));
  const { port } = server.address();
  assert.equal(await (await fetch('http://127.0.0.1:' + port + '/')).text(), 'here');
  assert.equal(await (await fetch('http://localhost:' + port + '/')).text(), 'here');
  server.close(); server.closeAllConnections();
  const pipe = path.join(os.tmpdir(), 'outside-guard-' + process.pid + '.sock');
  const listener = net.createServer((socket) => socket.end('pipe')).listen(pipe);
  await new Promise((done) => listener.once('listening', done));
  assert.equal(await new Promise((done) => net.connect(pipe).on('data', (data) => done(String(data)))), 'pipe');
  listener.close();
  // Where the Firestore emulator would be: refused by the machine, not by the guard.
  const refused = await new Promise((done) => net.connect(8080, '127.0.0.1').on('error', (error) => done(error.code)).on('connect', () => done('open')));
  assert.notEqual(refused, 'EOUTSIDECONNECTION');
  const dgram = await import('node:dgram');
  await new Promise((done) => { const socket = dgram.createSocket('udp4'); socket.send('x', 9, '127.0.0.1', () => { socket.close(); done(); }); });
});`);
  assert.equal(code, 0, out);
  assert.equal(result(out, 'local'), 'ok', out);
  assert.doesNotMatch(out, /Outside connection/);
});

test('a proxy named in the environment is outside, though it listens on this machine', async () => {
  const body = "test('tries', async () => { const net = await import('node:net'); await new Promise((done) => net.connect(45291, '127.0.0.1').on('error', done).on('connect', done)); });";
  for (const name of ['HTTPS_PROXY', 'https_proxy', 'HTTP_PROXY', 'ALL_PROXY', 'grpc_proxy']) {
    const { code, out } = await runFixture(body, { env: { [name]: 'http://127.0.0.1:45291' } });
    assert.notEqual(code, 0, `${name}\n${out}`);
    assert.equal(result(out, 'tries'), 'not ok', `${name}\n${out}`);
    assert.match(out, /a connection through the proxy to 127\.0\.0\.1 \(the proxy, which leads outside\):45291/, name);
  }
  const { code, out } = await runFixture(body);
  assert.equal(code, 0, `with no proxy named, the same port is only a local port\n${out}`);
});

// The suite's other guard refuses a TCP connection and lets the test pass. Whichever of the two is asked for first,
// and when a file asks for the other one late (the harness that runs Cloud Functions imports it), that guard makes
// the refusal and the test that tried fails. Before 27 December 2026 this held only when that guard came first.
const BOTH_GUARDS = "test('tries', async () => { const net = await import('node:net'); const error = await new Promise((done) => net.connect(443, 'both-guards.outside.invalid').on('error', done).on('connect', () => done({ code: 'CONNECTED' }))); console.log('CODE ' + error.code); });";
for (const [order, options, head] of [
  ['the suite\'s guard first', { suiteGuardFirst: true }, ''],
  ['this guard first', { suiteGuardLast: true }, ''],
  ['this guard alone', {}, ''],
  ['this guard first, and the file imports the Cloud Functions harness', {}, `await import(${JSON.stringify(pathToFileURL(path.join(REPO, 'tests/platform/helpers/wrappedFunctionsHarness.mjs')).href)});\n`],
  ['a helper imports this guard, then the file imports the suite\'s', { load: 'import' }, `await import(${JSON.stringify(pathToFileURL(SUITE_GUARD).href)});\n`],
]) {
  test(`both guards, ${order}: the suite's guard makes the refusal, and the test that tried fails`, async () => {
    const { code, out } = await runFixture(head + BOTH_GUARDS, options);
    assert.match(out, /CODE ETESTNETWORK/, out);
    assert.match(out, /A test tried to connect to both-guards\.outside\.invalid\./, 'the suite guard\'s own line');
    assert.equal(result(out, 'tries'), 'not ok', out);
    assert.match(out, /Outside connection tried and refused:\n\s+a connection to both-guards\.outside\.invalid:443/);
    assert.equal(result(out, 'after: nothing tried'), 'ok', 'charged to the test that tried, and only to it');
    assert.notEqual(code, 0);
  });
}

test('loaded after the suite\'s other guard: a proxy on this machine is still refused here, since that guard would let it through', async () => {
  const body = "test('tries', async () => { const net = await import('node:net'); const error = await new Promise((done) => net.connect(45291, '127.0.0.1').on('error', done).on('connect', () => done({ code: 'CONNECTED' }))); console.log('CODE ' + error.code); });";
  const { code, out } = await runFixture(body, { suiteGuardFirst: true, env: { HTTPS_PROXY: 'http://127.0.0.1:45291' } });
  assert.match(out, new RegExp(`CODE ${OUTSIDE_CONNECTION_CODE}`), out);
  assert.equal(result(out, 'tries'), 'not ok', out);
  assert.match(out, /a connection through the proxy to 127\.0\.0\.1 \(the proxy, which leads outside\):45291/);
  assert.notEqual(code, 0);
});

test('an emulator variable that names another machine does not open the way to it', async () => {
  const { code, out } = await runFixture(
    "test('tries', async () => { const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(':'); const net = await import('node:net'); await new Promise((done) => net.connect(Number(port), host).on('error', done).on('connect', done)); });",
    { env: { FIRESTORE_EMULATOR_HOST: 'emulator.outside.invalid:8080', FIREBASE_AUTH_EMULATOR_HOST: 'emulator.outside.invalid:9099' } },
  );
  assert.notEqual(code, 0, out);
  assert.ok(out.includes('emulator.outside.invalid:8080'), out);
});

test('an attempt made after its test has ended is charged to the next test', async () => {
  const { code, out } = await runFixture("test('starts it and ends', () => { setTimeout(() => fetch('http://192.0.2.77:81/late').catch(() => {}), 150); });\ntest('waits', async () => { await new Promise((done) => setTimeout(done, 600)); });");
  assert.notEqual(code, 0, out);
  assert.equal(result(out, 'waits'), 'not ok', out);
  assert.ok(out.includes('192.0.2.77:81'), out);
});

test('an attempt made after the last test fails the file and names the host', async () => {
  const { code, out } = await runFixture("test('last', () => { setTimeout(() => fetch('http://192.0.2.78:82/late').catch(() => {}), 150); });", { tail: '' });
  assert.equal(result(out, 'last'), 'ok', 'the test itself had ended');
  assert.notEqual(code, 0, out);
  assert.ok(out.includes('192.0.2.78:82'), out);
  assert.match(out, /tried after the last test of fixture\.test\.mjs had ended/);
});

test('what a node process started by a test tries is refused there and failed here', async () => {
  const { code, out } = await runFixture(`
test('tries', async () => {
  const { spawnSync } = await import('node:child_process');
  const child = spawnSync(process.execPath, ['-e', "fetch('https://child.outside.invalid/x').then(() => console.log('REACHED'), (error) => console.log('child saw: ' + (error.cause?.code || error.message)))"], { encoding: 'utf8' });
  assert.match(child.stdout, /child saw: ETESTNETWORK/);
});`);
  assert.notEqual(code, 0, out);
  assert.equal(result(out, 'tries'), 'not ok', out);
  assert.ok(out.includes('child.outside.invalid:443'), out);
  assert.equal(result(out, 'after: nothing tried'), 'ok', out);
});

test('a node process started by a test is not taken for a test itself', async () => {
  // It inherits the test runner's own mark; it must report to its parent and print no test output of its own.
  const { code, out } = await runFixture(`
test('quiet child', async () => {
  const { spawnSync } = await import('node:child_process');
  const child = spawnSync(process.execPath, ['-e', "console.log('child ran')"], { encoding: 'utf8' });
  assert.equal(child.stdout, 'child ran\\n');
  assert.equal(child.stderr, '');
  assert.equal(child.status, 0);
});`);
  assert.equal(code, 0, out);
  assert.equal(result(out, 'quiet child'), 'ok', out);
});

test('in a process that is not a test it refuses, names the host in the error, and starts no test runner', async () => {
  const { code, out } = await runFixture("const error = await fetch('https://script.outside.invalid/x').then(() => null, (failure) => failure.cause);\nconsole.log(JSON.stringify({ code: error?.code, host: error?.host, port: error?.port, message: error?.message }));", { plain: true });
  assert.equal(code, 0, out);
  const seen = JSON.parse(out.trim().split('\n').at(-1));
  // A TCP connection is refused by the suite's guard, in its words (it names the host, not the port).
  assert.equal(seen.code, 'ETESTNETWORK');
  assert.equal(seen.host, 'script.outside.invalid');
  assert.match(seen.message, /A test tried to connect to script\.outside\.invalid\. Tests never leave this machine/);
  assert.doesNotMatch(out, /TAP version|# tests/);
});

// ---- the parts ---------------------------------------------------------------

test('only this machine counts as this machine', () => {
  for (const host of [undefined, null, '', 'localhost', 'LOCALHOST', 'localhost.', 'emulator.localhost', '127.0.0.1', '127.9.8.7', '::1', '[::1]', '::ffff:127.0.0.1', '0.0.0.0', '::']) {
    assert.equal(isThisMachine(host), true, `${host} is this machine`);
  }
  for (const host of [
    'firestore.googleapis.com', 'mathmaster-aleks.firebaseapp.com', 'example.com', '192.0.2.1', '10.0.0.5', '192.168.1.1', '169.254.169.254',
    '128.0.0.1', '1.127.0.0', '127.0.0.1.example.com', 'localhost.example.com', 'notlocalhost', '::2', 'fe80::1', '::ffff:10.0.0.1', '2001:db8::1', '0.0.0.1',
  ]) assert.equal(isThisMachine(host), false, `${host} is not this machine`);
});

test('the proxies named in an environment are read from every spelling, and nothing else is', () => {
  assert.deepEqual([...proxyEndpoints({
    HTTPS_PROXY: 'http://127.0.0.1:45291', http_proxy: 'http://user:secret@proxy.example:3128/', ALL_PROXY: 'localhost:1080', grpc_proxy: 'https://[::1]/',
    npm_config_https_proxy: 'http://127.0.0.1:7', NO_PROXY: 'localhost,127.0.0.1', HTTPS_PROXY_NOTE: 'http://127.0.0.1:1', EMPTY_PROXY: '', https_proxy: '',
  })].sort(), ['127.0.0.1:45291', '127.0.0.1:7', '::1:443', 'localhost:1080', 'proxy.example:3128']);
  assert.deepEqual([...proxyEndpoints({})], []);
});

test('where a connect call is going is read as node reads it', () => {
  assert.deepEqual(tcpTarget([{ host: 'a.example', port: 443 }]), { host: 'a.example', port: 443, path: undefined });
  assert.deepEqual(tcpTarget([[{ host: 'b.example', port: 80 }, null]]), { host: 'b.example', port: 80, path: undefined });
  assert.deepEqual(tcpTarget([8080, 'c.example']), { port: 8080, host: 'c.example' });
  assert.deepEqual(tcpTarget([8080]), { port: 8080, host: undefined });
  assert.deepEqual(tcpTarget([8080, () => {}]), { port: 8080, host: undefined });
  assert.deepEqual(tcpTarget(['8080', 'd.example']), { port: '8080', host: 'd.example' });
  assert.deepEqual(tcpTarget(['/tmp/a.sock']), { path: '/tmp/a.sock' });
  assert.deepEqual(tcpTarget([{ path: '/tmp/b.sock' }]), { host: undefined, port: undefined, path: '/tmp/b.sock' });
});

test('where a UDP packet is going is read from every form of send', () => {
  const done = () => {};
  assert.deepEqual(udpTarget(['x', 53, '192.0.2.1', done]), { port: 53, host: '192.0.2.1' });
  assert.deepEqual(udpTarget(['x', 0, 1, 53, '192.0.2.2', done]), { port: 53, host: '192.0.2.2' });
  assert.deepEqual(udpTarget(['x', 53, done]), { port: 53, host: undefined });
  assert.deepEqual(udpTarget([Buffer.from('x'), 0, 1, 53]), { port: 53, host: undefined });
});

test('the refusal and the report say who was tried, and what to do', () => {
  const error = refusal({ channel: 'a connection', host: 'firestore.googleapis.com', port: 443 });
  assert.equal(error.code, OUTSIDE_CONNECTION_CODE);
  assert.match(error.message, /a connection to firestore\.googleapis\.com:443\. It was refused\./);
  const report = describeAttempts([
    { channel: 'a name lookup', host: 'firestore.googleapis.com', port: null },
    { channel: 'a name lookup', host: 'firestore.googleapis.com', port: null },
    { channel: 'a connection', host: '192.0.2.1', port: 443, from: 'seed.mjs' },
  ]);
  assert.match(report, /^Outside connections tried and refused:\n {2}a name lookup to firestore\.googleapis\.com\n {2}a connection to 192\.0\.2\.1:443 \(from seed\.mjs\)\n/);
  assert.match(report, /an unanswered read of src\/firebase\.js goes to the live project/);
});

// ---- where it is loaded --------------------------------------------------------

test('the suite runner loads the guard into every test process', () => {
  const runner = readFileSync(path.join(REPO, 'scripts/explain-test-failures.mjs'), 'utf8');
  assert.match(runner, /const OUTSIDE_CONNECTIONS_GUARD = '--import=\.\/tests\/platform\/helpers\/outsideConnectionsGuard\.mjs';/);
  assert.match(runner, /spawn\('node', \['--test', OUTSIDE_CONNECTIONS_GUARD, \.\.\.flags, /);
  const scripts = JSON.parse(readFileSync(path.join(REPO, 'package.json'), 'utf8')).scripts;
  assert.match(scripts['test:platform'], /^node scripts\/explain-test-failures\.mjs /);
});

test('the helpers that load the app\'s own modules import the guard before anything else', () => {
  for (const helper of ['appScreens.mjs', 'componentImport.mjs', 'appModuleLoader.mjs']) {
    const source = readFileSync(path.join(REPO, 'tests/platform/helpers', helper), 'utf8');
    const firstImport = source.split('\n').find((line) => /^import\b/.test(line));
    assert.match(firstImport, /^import '\.\/outsideConnectionsGuard\.mjs';/, `${helper}: the guard is the first import`);
  }
});

test('this very run is guarded', async () => {
  // Under `npm run test:platform` the runner loaded it; run alone, the import at the top of this file did.
  const error = await fetch('https://this-run.outside.invalid/x').then(() => null, (failure) => failure.cause);
  // The refusal of a TCP connection is the suite's other guard's, which this one loads below itself; this guard
  // noted the attempt, which is what fails a test.
  assert.equal(error?.code, 'ETESTNETWORK');
  // Take the attempt off the books, or this test would fail itself.
  const noted = globalThis[Symbol.for('mathmaster.outsideConnectionsGuard')].fresh();
  assert.deepEqual(noted.map(({ channel, host, port }) => `${channel} to ${host}:${port}`), ['a connection to this-run.outside.invalid:443']);
});
