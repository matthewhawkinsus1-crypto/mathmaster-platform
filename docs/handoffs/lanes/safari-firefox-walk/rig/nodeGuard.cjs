// For Node programs (the emulators' own): a socket to a host that is not this machine is refused and logged.
// NODE_OPTIONS="--require <this file>". From audit three's net.cjs and the first-hour lane's localOnly.cjs.
const fs = require('node:fs'); const net = require('node:net');
const local = (host) => !host || /^(localhost|127\.\d+\.\d+\.\d+|::1|::|0\.0\.0\.0|::ffff:127\..*)$/i.test(host);
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function guardedConnect(...given) {
  const first = Array.isArray(given[0]) ? given[0][0] : given[0];
  const to = first && typeof first === 'object' ? first : { port: first, host: typeof given[1] === 'string' ? given[1] : undefined };
  if (to.path || local(to.host)) return connect.apply(this, given);
  if (process.env.RIG_NODE_LOG) fs.appendFileSync(process.env.RIG_NODE_LOG, `${JSON.stringify({ at: new Date().toISOString(), host: to.host, port: to.port, by: process.argv.slice(1, 3).join(' ').slice(-120) })}\n`);
  process.nextTick(() => this.destroy(Object.assign(new Error(`refused by the rig: ${to.host}`), { code: 'ECONNREFUSED' })));
  return this;
};
