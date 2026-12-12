// A preload for tests/integration/support/backendRefusal.mjs: notes, one JSON
// line each in BACKEND_REFUSAL_LOG, every Firebase Admin app initialised and
// every credential looked up, and
// refuses (and notes) every connection or name lookup that is not to this
// machine, so a tool that wrongly opened a real project could not reach it.
import dns from 'node:dns';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import Module, { syncBuiltinESMExports } from 'node:module';
import net from 'node:net';
import tls from 'node:tls';

const LOG = process.env.BACKEND_REFUSAL_LOG;
const note = (kind, detail) => {
  if (LOG) fs.appendFileSync(LOG, `${JSON.stringify({ kind, detail })}\n`);
};
const LOCAL = new Set(['127.0.0.1', 'localhost', '::1', '0.0.0.0']);
const hostOf = (args) => {
  const first = Array.isArray(args[0]) ? args[0][0] : args[0];
  if (first && typeof first === 'object') return first.path ? 'localhost' : String(first.host ?? 'localhost');
  return typeof args[1] === 'string' ? args[1] : 'localhost';
};

const guard = (kind, original) => function guarded(...args) {
  const host = kind === 'dns' ? String(args[0] ?? '') : hostOf(args);
  if (!LOCAL.has(host)) {
    note(kind, host);
    throw new Error(`backend refusal preload: ${kind} to ${host} refused`);
  }
  return Reflect.apply(original, this, args);
};
net.Socket.prototype.connect = guard('network', net.Socket.prototype.connect);
net.connect = guard('network', net.connect);
net.createConnection = guard('network', net.createConnection);
tls.connect = guard('network', tls.connect);
dns.lookup = guard('dns', dns.lookup);
// An HTTP request is checked by the host it names, not the socket it opens: through a proxy on this machine,
// a request for the metadata server would otherwise pass as a loopback connection.
const requestHost = (args) => {
  const first = args[0];
  if (typeof first === 'string' || first instanceof URL) return new URL(String(first)).hostname;
  return String(first?.hostname ?? first?.host ?? 'localhost').replace(/:\d+$/, '');
};
for (const [module, name] of [[http, 'request'], [http, 'get'], [https, 'request'], [https, 'get']]) {
  const original = module[name];
  module[name] = function checkedRequest(...args) {
    const host = requestHost(args);
    if (!LOCAL.has(host.replace(/^\[|\]$/g, ''))) {
      note('http', host);
      throw new Error(`backend refusal preload: an HTTP request to ${host} refused`);
    }
    return Reflect.apply(original, this, args);
  };
}
dns.promises.lookup = guard('dns', dns.promises.lookup);

// Loading the SDK's modules is not opening anything (a tool may load server
// code that requires them); initialising an app or looking up a credential is.
const load = Module._load;
Module._load = function noteFirebaseAdmin(request, ...rest) {
  const loaded = Reflect.apply(load, this, [request, ...rest]);
  if (request === 'firebase-admin/app' || request === 'firebase-admin') {
    return {
      ...loaded,
      initializeApp: (...args) => { note('initializeApp', args[0]?.projectId ?? null); return loaded.initializeApp(...args); },
      applicationDefault: (...args) => { note('credential', null); return loaded.applicationDefault(...args); },
      ...(loaded.credential ? { credential: { ...loaded.credential, applicationDefault: (...args) => { note('credential', null); return loaded.credential.applicationDefault(...args); } } } : {}),
    };
  }
  return loaded;
};
syncBuiltinESMExports();
