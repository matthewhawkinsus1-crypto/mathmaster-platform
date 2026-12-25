// NO TEST REACHES THE OUTSIDE WORLD.
//
// The platform suite runs with this file loaded into every process it starts (scripts/explain-test-failures.mjs puts it in
// NODE_OPTIONS), and the harness that runs Cloud Functions loads it too, so `node --test` on one of those files has it as well.
//
// What it defends against is an accident: a test that stands in for `fetch` while the code under test opens its own
// connection, so a made-up request goes looking for a real AI provider. It refuses every connection that is not to this
// machine, below fetch, http, https and tls, before an address is looked up. The code under test gets an ordinary connection
// error, and the test's own output names the host.
import net from 'node:net';

const LOCAL = /^(?:localhost|.+\.localhost|127(?:\.\d{1,3}){3}|::1|::ffff:127(?:\.\d{1,3}){3}|0\.0\.0\.0|::)$/i;
export const isThisMachine = (host) => LOCAL.test(String(host ?? '').replace(/^\[|\]$/g, ''));

/** Where a Socket.connect call is going: null for a socket file, and Node's own default, this machine, when none is named. */
export const hostOf = (args) => {
  const [first, second] = Array.isArray(args[0]) ? args[0] : args;
  if (first && typeof first === 'object') return first.path && !first.port ? null : first.host || 'localhost';
  if (typeof first === 'string' && !/^\d+$/.test(first)) return null;
  return typeof second === 'string' ? second : 'localhost';
};

const GUARDED = Symbol.for('mathmaster.testNetworkGuard');
if (!net.Socket.prototype[GUARDED]) {
  const connect = net.Socket.prototype.connect;
  net.Socket.prototype[GUARDED] = true;
  net.Socket.prototype.connect = function guardedConnect(...args) {
    const host = hostOf(args);
    if (host === null || isThisMachine(host)) return connect.apply(this, args);
    const message = `A test tried to connect to ${host}. Tests never leave this machine: stand in for the request (scripts/lib/testNetworkGuard.mjs).`;
    process.stderr.write(`${message}\n`);
    process.nextTick(() => this.destroy(Object.assign(new Error(message), { code: 'ETESTNETWORK', host })));
    return this;
  };
}
