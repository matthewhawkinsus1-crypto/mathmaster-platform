// The same lock for the emulators' own Node processes (NODE_OPTIONS=--require …/localOnly.cjs):
// a socket to a host that is not this machine is refused, and logged to $LOCAL_ONLY_LOG.
const net = require('node:net');
const fs = require('node:fs');

const local = (host) => !host || /^(localhost|127\.\d+\.\d+\.\d+|::1|::|0\.0\.0\.0|::ffff:127\..*)$/i.test(host);
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function localOnlyConnect(...given) {
  const first = Array.isArray(given[0]) ? given[0][0] : given[0];
  const options = typeof first === 'object' && first ? first : { port: first, host: typeof given[1] === 'string' ? given[1] : undefined };
  if (options.path || local(options.host)) return connect.apply(this, given);
  if (process.env.LOCAL_ONLY_LOG) fs.appendFileSync(process.env.LOCAL_ONLY_LOG, `${JSON.stringify({ host: options.host, port: options.port, process: process.argv.slice(1, 3).join(' ').slice(-160) })}\n`);
  process.nextTick(() => this.destroy(Object.assign(new Error(`localOnly: ${options.host} refused`), { code: 'ECONNREFUSED' })));
  return this;
};
