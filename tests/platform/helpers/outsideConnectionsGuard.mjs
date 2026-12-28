// NO TEST REACHES OUTSIDE THIS MACHINE.
//
// A test that mounts a real screen loads src/firebase.js, and that file names
// the live project. If the screen then reads and the test has not answered the
// read, the test asks the live project, and it used to pass all the same: the
// Firebase SDK takes a failed connection for being offline and carries on.
//
// With this file loaded, every connection that is not to this machine is
// refused before anything leaves, and THE TEST THAT TRIED FAILS, naming the
// host. It covers what fetch, XMLHttpRequest, WebSocket and the Firebase SDK's
// channels (gRPC, long polling, WebSocket) all come down to in node: a TCP
// socket (net.Socket.prototype.connect) and a name lookup (dns.lookup). It
// also refuses UDP (dgram) and direct DNS queries (dns.resolve*).
//
// Allowed: localhost, 127.0.0.0/8, ::1 and local pipes. The emulators run on
// localhost, so they are allowed by that and by nothing else: an emulator
// variable that names another machine does not open the way to it. A proxy
// named in the environment (HTTPS_PROXY and the like) is OUTSIDE even when it
// listens on 127.0.0.1: everything sent to it leaves.
//
// How it is loaded:
//   - `npm run test:platform` loads it into every test process
//     (scripts/explain-test-failures.mjs, `--import`);
//     beside the suite's other guard (scripts/lib/testNetworkGuard.mjs), which
//     refuses a TCP connection in its own words and lets the test pass. This
//     file loads that guard itself, first, so it is below this one in
//     whichever order the two are asked for: that guard makes the refusal of a
//     TCP connection, and this one fails the test;
//   - the helpers that load the app's own modules import it first
//     (appScreens.mjs, componentImport.mjs, appModuleLoader.mjs), so a single
//     file run with `node --test` is guarded whenever it mounts a screen;
//   - a process it is loaded in passes it on to the node processes it starts
//     (NODE_OPTIONS), and what those try is failed in the test that started them.
//
// What it cannot do: stop a program that is not node (curl, a browser), a
// child started with an environment that leaves NODE_OPTIONS out, or a Worker
// started from a string of code ({ eval: true }): that one loads neither guard
// (a Worker started from a file loads both).
// First, always: the suite's other guard. Loaded after this one it would stand in front, make the refusal and never
// call this one, and the test that tried would pass. Loaded here, it is always below.
import '../../../scripts/lib/testNetworkGuard.mjs';
import net from 'node:net';
import dns from 'node:dns';
import dgram from 'node:dgram';
import os from 'node:os';
import path from 'node:path';
import { appendFileSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { syncBuiltinESMExports } from 'node:module';

const KEY = Symbol.for('mathmaster.outsideConnectionsGuard');
export const OUTSIDE_CONNECTION_CODE = 'EOUTSIDECONNECTION';
const LOG_VARIABLE = 'MATHMASTER_OUTSIDE_CONNECTIONS_LOG';

/** Is this host this machine? Nothing else is allowed. */
export function isThisMachine(host) {
  if (host === undefined || host === null) return true; // node's default is localhost
  const name = String(host).trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (name === '' || name === 'localhost' || name.endsWith('.localhost')) return true;
  if (name === '::1' || name === '::' || name === '0.0.0.0') return true;
  const v4 = name.startsWith('::ffff:') ? name.slice(7) : name;
  return net.isIPv4(v4) && v4.split('.')[0] === '127';
}

/** The proxies named in an environment, as "host:port". Each leads outside. */
export function proxyEndpoints(env = process.env) {
  const endpoints = new Set();
  for (const [name, value] of Object.entries(env)) {
    if (!/^(https?|all|grpc|npm_config_https?|global_agent_https?)_proxy$/i.test(name) || !value) continue;
    try {
      const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `http://${value}`);
      const port = url.port || (url.protocol === 'https:' ? '443' : '80');
      endpoints.add(`${url.hostname.replace(/^\[|\]$/g, '').toLowerCase()}:${port}`);
    } catch { /* not a URL: nothing can be sent to it */ }
  }
  return endpoints;
}

/** Where a TCP connect call is going: node's own reading of (options | port, host | path). */
export function tcpTarget(args) {
  let first = args[0];
  if (Array.isArray(first)) first = first[0];
  if (first && typeof first === 'object') return { host: first.host, port: first.port, path: first.path };
  if (typeof first === 'string' && !/^\d+$/.test(first)) return { path: first };
  return { port: first, host: typeof args[1] === 'string' ? args[1] : undefined };
}

/** Where a UDP send is going: send(msg, [offset, length,] port, [address], [callback]). */
export function udpTarget(args) {
  const rest = args.slice(1).filter((arg) => typeof arg !== 'function');
  const numbers = rest.filter((arg) => typeof arg === 'number');
  return { port: numbers.length >= 3 ? numbers[2] : numbers[0], host: rest.find((arg) => typeof arg === 'string') };
}

export const refusal = ({ channel, host, port }) => Object.assign(
  new Error(`A test tried to reach outside this machine: ${channel} to ${host}${port ? `:${port}` : ''}. It was refused. A test may reach localhost and the emulators only; answer the call in the test.`),
  { code: OUTSIDE_CONNECTION_CODE, host, port, channel },
);

export const describeAttempts = (attempts) => {
  const lines = [...new Set(attempts.map(({ channel, host, port, from }) => `${channel} to ${host}${port ? `:${port}` : ''}${from ? ` (from ${from})` : ''}`))];
  return `Outside connection${lines.length === 1 ? '' : 's'} tried and refused:\n  ${lines.join('\n  ')}\nA test may reach localhost and the emulators only. Answer the call in the test: an unanswered read of src/firebase.js goes to the live project.`;
};

function install() {
  const state = { attempts: [], reported: 0, logRead: 0 };
  const proxies = proxyEndpoints();
  // A test process: one test file, run by `node --test` or by itself. The
  // processes it starts inherit NODE_TEST_CONTEXT, so that alone does not tell
  // them apart: a test process names a file for its children to report to, and
  // a process that finds that file named is a child, not a test.
  const parentLog = process.env[LOG_VARIABLE] || '';
  const isTestProcess = !parentLog && (Boolean(process.env.NODE_TEST_CONTEXT) || /\.test\.[cm]?js$/.test(process.argv[1] || ''));

  // The node processes this one starts are guarded too, and tell this one what they tried.
  const self = fileURLToPath(import.meta.url);
  if (isTestProcess) {
    state.log = path.join(os.tmpdir(), `mathmaster-outside-connections-${process.pid}-${Date.now()}.log`);
    process.env[LOG_VARIABLE] = state.log;
  }
  const flag = `--import=${self}`;
  if (!(process.env.NODE_OPTIONS || '').includes(flag)) {
    process.env.NODE_OPTIONS = `${process.env.NODE_OPTIONS || ''} ${/\s/.test(self) ? `--import="${self}"` : flag}`.trim();
  }

  const note = (channel, host, port) => {
    const attempt = { channel, host: String(host), port: port ?? null, from: isTestProcess ? null : path.basename(process.argv[1] || 'node') };
    state.attempts.push(attempt);
    if (parentLog) {
      try { appendFileSync(parentLog, `${JSON.stringify(attempt)}\n`); } catch { /* the refusal still stands */ }
    }
    return refusal(attempt);
  };

  // TCP: fetch, http and https (XMLHttpRequest), WebSocket, HTTP/2 and gRPC all open one.
  const connect = net.Socket.prototype.connect;
  // The suite's other guard is below this one, always (the first import of this file): the `connect` above is that
  // guard's. It refuses a TCP connection with its own error (ETESTNETWORK) and its own line, and by itself lets the
  // test pass. This one notes the attempt, so the test that tried fails, and hands the refusal to it, so code under
  // test meets one error whichever way the guards were loaded. A proxy on this machine is not outside to that
  // guard, so that refusal is made here.
  net.Socket.prototype.connect = function guardedConnect(...args) {
    const { host, port, path: pipe } = tcpTarget(args);
    if (pipe) return connect.apply(this, args);
    const viaProxy = proxies.has(`${String(host ?? 'localhost').toLowerCase()}:${port}`);
    if (isThisMachine(host) && !viaProxy) return connect.apply(this, args);
    const error = note(viaProxy ? 'a connection through the proxy' : 'a connection', viaProxy ? `${host} (the proxy, which leads outside)` : host, port);
    if (!viaProxy) return connect.apply(this, args);
    process.nextTick(() => this.destroy(error));
    return this;
  };

  // Name lookups: the Firebase SDK looks a name up and then connects by address,
  // so the lookup is where the host can be named, and nothing is asked of DNS.
  const guardLookup = (target, method) => {
    const real = target[method];
    target[method] = function guardedLookup(hostname, ...rest) {
      if (isThisMachine(hostname) || net.isIP(String(hostname))) return real.call(this, hostname, ...rest);
      const error = note('a name lookup', hostname, null);
      const callback = rest.find((arg) => typeof arg === 'function');
      if (!callback) return Promise.reject(error);
      process.nextTick(callback, error);
      return {};
    };
  };
  guardLookup(dns, 'lookup');
  guardLookup(dns.promises, 'lookup');

  // Direct DNS queries.
  const guardQueries = (target) => {
    for (const method of Object.getOwnPropertyNames(target)) {
      if (!/^(resolve|reverse)/.test(method) || typeof target[method] !== 'function') continue;
      const real = target[method];
      target[method] = function guardedQuery(name, ...rest) {
        if (isThisMachine(name)) return real.call(this, name, ...rest);
        const error = note('a DNS query', name, null);
        const callback = rest.find((arg) => typeof arg === 'function');
        if (!callback) return Promise.reject(error);
        process.nextTick(callback, error);
        return {};
      };
    }
  };
  for (const target of [dns, dns.promises, dns.Resolver.prototype, dns.promises.Resolver.prototype]) guardQueries(target);

  // UDP.
  const udpSend = dgram.Socket.prototype.send;
  dgram.Socket.prototype.send = function guardedSend(...args) {
    const { host, port } = udpTarget(args);
    if (isThisMachine(host)) return udpSend.apply(this, args);
    const error = note('a UDP packet', host, port);
    const callback = args.find((arg) => typeof arg === 'function');
    if (callback) process.nextTick(callback, error);
    else process.nextTick(() => this.emit('error', error));
    return undefined;
  };
  const udpConnect = dgram.Socket.prototype.connect;
  dgram.Socket.prototype.connect = function guardedUdpConnect(port, address, callback) {
    const host = typeof address === 'string' ? address : undefined;
    if (isThisMachine(host)) return udpConnect.call(this, port, address, callback);
    const error = note('a UDP connection', host, port);
    const done = typeof address === 'function' ? address : callback;
    if (done) process.nextTick(done, error);
    else process.nextTick(() => this.emit('error', error));
    return undefined;
  };

  // A module that wrote `import { lookup } from 'node:dns'` holds node's own
  // function unless the built-in modules' named exports are brought up to date.
  syncBuiltinESMExports();

  // What has been tried and not yet charged to a test: this process's own, and its children's.
  state.fresh = () => {
    const own = state.attempts.slice(state.reported);
    state.reported = state.attempts.length;
    let fromChildren = [];
    if (state.log && existsSync(state.log)) {
      const lines = readFileSync(state.log, 'utf8').split('\n').filter(Boolean);
      fromChildren = lines.slice(state.logRead).map((line) => { try { return JSON.parse(line); } catch { return null; } }).filter(Boolean);
      state.logRead = lines.length;
    }
    return [...own, ...fromChildren];
  };
  state.isTestProcess = isTestProcess;
  return state;
}

const fresh = !globalThis[KEY];
const state = globalThis[KEY] || (globalThis[KEY] = install());

/** Every outside connection tried in this process so far (refused, all of them). */
export const outsideConnectionAttempts = () => state.attempts.map((attempt) => ({ ...attempt }));

if (fresh && state.isTestProcess) {
  // The test that tried fails, by name. An attempt made after its test ended is
  // charged to the next test, and one made after the last test fails the file.
  const { afterEach } = await import('node:test');
  afterEach(() => {
    const tried = state.fresh();
    if (tried.length) throw new Error(describeAttempts(tried));
  });
  process.on('exit', () => {
    const tried = state.fresh();
    try { rmSync(state.log, { force: true }); } catch { /* a temporary file */ }
    if (!tried.length) return;
    process.stderr.write(`\n${describeAttempts(tried)}\n(tried after the last test of ${path.basename(process.argv[1] || 'this file')} had ended)\n`);
    if (!process.exitCode) process.exitCode = 1;
  });
}
