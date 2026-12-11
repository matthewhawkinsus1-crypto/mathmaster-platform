// A preload for tests/platform/operatorToolDefaults.test.mjs: run an operator
// tool with this (`node --import <this file> scripts/<tool>.mjs`) and nothing
// it does can leave the machine. Every network connection and DNS lookup is
// refused. Each refusal, each Firebase Admin app it initialises, each credential
// it looks up and each file it writes is noted, one JSON line each, in the file
// named by OPERATOR_TOOL_GUARD_LOG.
import fs from 'node:fs';
import net from 'node:net';
import tls from 'node:tls';
import dns from 'node:dns';
import Module, { syncBuiltinESMExports } from 'node:module';

const LOG = process.env.OPERATOR_TOOL_GUARD_LOG;
const appendLine = fs.appendFileSync;
const note = (kind, detail = null) => {
  if (!LOG) return;
  try {
    appendLine(LOG, `${JSON.stringify({ kind, detail })}\n`);
  } catch {
    // The note is best effort; the refusal below is not.
  }
};

const refuse = (kind) => function refused(...args) {
  note(kind, String(args[0]?.host ?? args[0]?.path ?? args[0] ?? ''));
  throw new Error(`operator tool guard: ${kind} refused`);
};
net.Socket.prototype.connect = refuse('network');
net.connect = refuse('network');
net.createConnection = refuse('network');
tls.connect = refuse('network');
dns.lookup = refuse('dns');
dns.promises.lookup = refuse('dns');

for (const name of ['writeFileSync', 'appendFileSync', 'mkdirSync', 'createWriteStream', 'renameSync', 'rmSync', 'unlinkSync', 'copyFileSync']) {
  const original = fs[name];
  fs[name] = function noted(target, ...rest) {
    if (String(target) !== LOG) note('file', `${name} ${String(target)}`);
    return Reflect.apply(original, this, [target, ...rest]);
  };
}
for (const name of ['writeFile', 'appendFile', 'mkdir', 'rm', 'unlink', 'rename']) {
  const original = fs.promises[name];
  fs.promises[name] = function noted(target, ...rest) {
    note('file', `${name} ${String(target)}`);
    return Reflect.apply(original, this, [target, ...rest]);
  };
}

const load = Module._load;
Module._load = function noteFirebase(request, parent, ...rest) {
  const loaded = Reflect.apply(load, this, [request, parent, ...rest]);
  if (request === 'firebase-admin/app' || request === 'firebase-admin') {
    return {
      ...loaded,
      initializeApp: (...args) => { note('initializeApp', args[0]?.projectId ?? null); return loaded.initializeApp(...args); },
      applicationDefault: (...args) => { note('credential'); return loaded.applicationDefault(...args); },
      ...(loaded.credential ? { credential: { ...loaded.credential, applicationDefault: (...args) => { note('credential'); return loaded.credential.applicationDefault(...args); } } } : {}),
    };
  }
  return loaded;
};
syncBuiltinESMExports();
