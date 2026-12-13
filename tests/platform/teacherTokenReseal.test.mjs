// SEALING THE GOOGLE TOKENS ALREADY STORED (scripts/seal-teacher-tokens.mjs,
// scripts/lib/teacherTokenReseal.mjs). Never run against a real project.
//
// Proven here, against in-memory databases:
//   - a dry run reads googleTokens only, counts, and writes nothing;
//   - executing seals each plain record under the key, and the sealed record
//     opens to the same tokens; what is already sealed under the key is left;
//   - a record sealed under a replaced key is re-sealed only when that key is
//     given; anything it cannot open is left and counted;
//   - a record that changed while it ran is re-read and not overwritten;
//   - a second run seals nothing;
//   - the command refuses an unknown argument, a key on the command line, and
//     --execute without its confirmation or its key, before opening anything.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { isSealed, open, seal } from '../../functions/shared/tokenSealing.mjs';
import { resealTeacherTokens, sealSwitchFromText, tokenFormOf } from '../../scripts/lib/teacherTokenReseal.mjs';
import { readOnlyStore } from './helpers/readOnlyFirestore.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const KEY = randomBytes(32).toString('base64');
const OLD_KEY = randomBytes(32).toString('base64');
const tokens = (n) => ({ access_token: `ya29.invented-${n}`, refresh_token: `1//invented-${n}`, token_type: 'Bearer' });

/** The stored records: plain, sealed under the current key, under an old key, in an unknown form, and none. */
const stored = () => new Map([
  ['teacherIntegrations/t-plain-1', { googleTokens: tokens(1), connectionState: 'connected' }],
  ['teacherIntegrations/t-plain-2', { googleTokens: tokens(2), connectionState: 'connected', googleAccountEmail: 'a@school.example' }],
  ['teacherIntegrations/t-current', { googleTokens: seal(tokens(3), KEY, 'key-2') }],
  ['teacherIntegrations/t-old', { googleTokens: seal(tokens(4), OLD_KEY, 'key-1') }],
  ['teacherIntegrations/t-unknown', { googleTokens: { sealed: 'v9', keyId: 'key-9', data: 'AAAA' } }],
  ['teacherIntegrations/t-none', { connectionState: 'reconnect_required' }],
]);

/** A writable in-memory Firestore: collection select/get, transactions, update. `meddle` runs before each transaction's read. */
const writableStore = (documents, { meddle = () => {} } = {}) => {
  const updates = [];
  const ref = (docPath) => ({ path: docPath, id: docPath.split('/').at(-1) });
  const db = {
    collection: (name) => ({
      select: () => ({
        get: async () => ({ docs: [...documents.keys()].filter((key) => key.startsWith(`${name}/`)).sort().map((key) => ({ id: key.split('/')[1], ref: ref(key), data: () => ({ googleTokens: structuredClone(documents.get(key).googleTokens) }) })) }),
      }),
    }),
    runTransaction: async (fn) => {
      const pending = [];
      const result = await fn({
        get: async (target) => { meddle(target.path, documents); return { exists: documents.has(target.path), data: () => structuredClone(documents.get(target.path)) }; },
        update: (target, fields) => pending.push([target.path, fields]),
      });
      pending.forEach(([docPath, fields]) => { updates.push([docPath, Object.keys(fields)]); documents.set(docPath, { ...documents.get(docPath), ...fields }); });
      return result;
    },
  };
  return { db, updates };
};

test('what each stored value is', () => {
  assert.equal(tokenFormOf(undefined, 'key-2'), 'none');
  assert.equal(tokenFormOf(tokens(1), 'key-2'), 'plain');
  assert.equal(tokenFormOf(seal(tokens(1), KEY, 'key-2'), 'key-2'), 'current');
  assert.equal(tokenFormOf(seal(tokens(1), KEY, 'key-1'), 'key-2'), 'other');
  assert.equal(tokenFormOf({ sealed: 'v9' }, 'key-2'), 'unknown');
});

test('a dry run reads googleTokens only, counts, and writes nothing', async () => {
  const store = readOnlyStore(stored());
  const result = await resealTeacherTokens({ db: store.db, keyId: 'key-2' });
  assert.deepEqual(result.counts, { none: 1, plain: 2, current: 1, other: 1, unknown: 1 });
  assert.equal(result.wouldSeal, 2, 'the old key was not given, so only the two plain records');
  assert.equal(result.executed, false);
  assert.deepEqual(store.attempts, []);
  assert.deepEqual(store.masks, [['teacherIntegrations', ['googleTokens']]]);
});

test('executing seals each plain record under the key, changing googleTokens only, and they open to the same tokens', async () => {
  const documents = stored();
  const currentBefore = structuredClone(documents.get('teacherIntegrations/t-current'));
  const { db, updates } = writableStore(documents);
  const result = await resealTeacherTokens({ db, keyId: 'key-2', key: KEY, execute: true });
  assert.equal(result.sealed, 2);
  assert.deepEqual(updates, [['teacherIntegrations/t-plain-1', ['googleTokens']], ['teacherIntegrations/t-plain-2', ['googleTokens']]]);
  assert.deepEqual(open(documents.get('teacherIntegrations/t-plain-1').googleTokens, { 'key-2': KEY }), tokens(1));
  assert.equal(documents.get('teacherIntegrations/t-plain-2').googleAccountEmail, 'a@school.example', 'the rest of the record is untouched');
  assert.deepEqual(documents.get('teacherIntegrations/t-current'), currentBefore, 'already sealed under the key: not rewritten');
  assert.ok(isSealed(documents.get('teacherIntegrations/t-plain-2').googleTokens));
  assert.equal(documents.get('teacherIntegrations/t-old').googleTokens.keyId, 'key-1', 'no old key given: left as it was');
  assert.equal(documents.get('teacherIntegrations/t-unknown').googleTokens.sealed, 'v9');
});

test('a record sealed under a replaced key is re-sealed under the current one when the old key is given', async () => {
  const documents = stored();
  const before = structuredClone(documents.get('teacherIntegrations/t-current'));
  const { db } = writableStore(documents);
  const result = await resealTeacherTokens({ db, keyId: 'key-2', key: KEY, oldKeys: { 'key-1': OLD_KEY }, execute: true });
  assert.equal(result.sealed, 3);
  const moved = documents.get('teacherIntegrations/t-old').googleTokens;
  assert.equal(moved.keyId, 'key-2');
  assert.deepEqual(open(moved, { 'key-2': KEY }), tokens(4));
  assert.deepEqual(documents.get('teacherIntegrations/t-current'), before, 'already sealed under the key: not rewritten');
});

test('a second run seals nothing', async () => {
  const documents = stored();
  const { db } = writableStore(documents);
  await resealTeacherTokens({ db, keyId: 'key-2', key: KEY, execute: true });
  const { db: again, updates } = writableStore(documents);
  const result = await resealTeacherTokens({ db: again, keyId: 'key-2', key: KEY, execute: true });
  assert.equal(result.sealed, 0);
  assert.deepEqual(updates, []);
  assert.equal(result.counts.plain, 0);
});

test('a record a token refresh sealed while this ran is re-read and not overwritten', async () => {
  const documents = stored();
  const refreshed = seal({ ...tokens(1), access_token: 'ya29.refreshed' }, KEY, 'key-2');
  const { db, updates } = writableStore(documents, { meddle: (docPath, docs) => { if (docPath === 'teacherIntegrations/t-plain-1') docs.set(docPath, { ...docs.get(docPath), googleTokens: refreshed }); } });
  const result = await resealTeacherTokens({ db, keyId: 'key-2', key: KEY, execute: true });
  assert.equal(result.sealed, 1);
  assert.equal(result.changedMeanwhile, 1);
  assert.deepEqual(updates.map(([docPath]) => docPath), ['teacherIntegrations/t-plain-2']);
  assert.equal(open(documents.get('teacherIntegrations/t-plain-1').googleTokens, { 'key-2': KEY }).access_token, 'ya29.refreshed');
});

test('executing with a key that is not 32 bytes of base64 is refused before anything is read', async () => {
  const store = readOnlyStore(stored());
  await assert.rejects(resealTeacherTokens({ db: store.db, keyId: 'key-2', key: 'short', execute: true }), /32 bytes/);
  assert.deepEqual(store.reads, []);
  await assert.rejects(resealTeacherTokens({ db: store.db, keyId: '' }), /--key-id is needed/);
});

test('the command refuses, before opening anything, an unknown argument, a key typed on the command line, and --execute without its confirmation or key', () => {
  const run = (argv, env = {}) => spawnSync(process.execPath, ['scripts/seal-teacher-tokens.mjs', ...argv], { cwd: root, encoding: 'utf8', env: { PATH: process.env.PATH, ...env } });
  const cases = [
    [[], /--project <project-id> is needed/],
    [['--project', 'p', '--key-id', 'k', '--key', KEY], /Unknown argument "--key"/],
    [['--project', 'p', '--key-id', 'k', '--execute'], /--i-understand-this-rewrites-tokens, typed out/],
    [['--project', 'p', '--key-id', 'k', '--execute', '--i-understand-this-rewrites-tokens'], /TEACHER_TOKEN_SEALING_KEY/],
    [['--project', 'p', '--key-id', 'k', '--i-understand-this-rewrites-tokens'], /means nothing without --execute/],
  ];
  for (const [argv, message] of cases) {
    const result = run(argv);
    assert.equal(result.status, 2, argv.join(' '));
    assert.match(result.stderr, message);
    assert.match(result.stderr, /Nothing was read or written/);
  }
  // --execute needs the project twice, an operator and a new directory for its receipt.
  for (const [argv, message] of [
    [['--project', 'p', '--key-id', 'k', '--execute', '--i-understand-this-rewrites-tokens', '--operator', 'O', '--out', 'x'], /--execute needs --confirm-project <project-id>, the same project typed a second time/],
    [['--project', 'p', '--confirm-project', 'q', '--key-id', 'k', '--execute', '--i-understand-this-rewrites-tokens', '--operator', 'O', '--out', 'x'], /--execute needs --confirm-project/],
    [['--project', 'p', '--confirm-project', 'p', '--key-id', 'k', '--execute', '--i-understand-this-rewrites-tokens', '--out', 'x'], /--execute needs --operator/],
    [['--project', 'p', '--confirm-project', 'p', '--key-id', 'k', '--execute', '--i-understand-this-rewrites-tokens', '--operator', 'O'], /--execute needs --out <new-directory> for the receipt/],
    [['--project', 'p', '--confirm-project', 'p', '--key-id', 'k', '--execute', '--i-understand-this-rewrites-tokens', '--operator', 'O', '--out', root], /is not empty: give a new directory/],
    [['--project', 'p', '--key-id', 'k', '--operator', 'O'], /--operator means nothing without --execute/],
  ]) {
    const result = run(argv, { TEACHER_TOKEN_SEALING_KEY: KEY });
    assert.equal(result.status, 2, argv.join(' '));
    assert.match(result.stderr, message, argv.join(' '));
  }
  const badOld = run(['--project', 'p', '--key-id', 'k'], { TEACHER_TOKEN_SEALING_OLD_KEYS: 'not json' });
  assert.equal(badOld.status, 2);
  assert.match(badOld.stderr, /is not JSON/);
});

test('--execute is refused while SEAL_TEACHER_TOKENS is off, before anything is opened or written: sealed now, every teacher\'s Classroom connection would stop (audit finding 9)', () => {
  const { SEAL_TEACHER_TOKENS } = createRequire(import.meta.url)('../../functions/lib/classroom.js');
  assert.equal(SEAL_TEACHER_TOKENS, false, 'the switch is off as shipped');
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'seal-refused-'));
  const out = path.join(work, 'receipt');
  const run = (env) => spawnSync(process.execPath, ['scripts/seal-teacher-tokens.mjs', '--project', 'demo-seal', '--confirm-project', 'demo-seal', '--key-id', 'key-2',
    '--operator', 'Made Up Operator', '--out', out, '--execute', '--i-understand-this-rewrites-tokens'], { cwd: root, encoding: 'utf8', env: { PATH: process.env.PATH, TEACHER_TOKEN_SEALING_KEY: KEY, ...env } });
  const off = run({});
  assert.equal(off.status, 1, off.stdout + off.stderr);
  assert.match(off.stderr, /^REFUSED\. Nothing was read or written\.\n {2}- Sealing teachers' tokens is switched off in this checkout \(SEAL_TEACHER_TOKENS in functions\/lib\/classroom\.js\)\. Sealed now, every sealed teacher's Google Classroom connection would stop/);
  assert.doesNotMatch(off.stdout + off.stderr, /^Backend: /m, 'nothing was opened');
  assert.equal(fs.existsSync(out), false, 'no receipt, no directory');
  // The emulator stand-in is refused anywhere but the Firestore emulator with a demo- project.
  for (const env of [{ SEAL_TEACHER_TOKENS_EMULATOR: 'on' }, { SEAL_TEACHER_TOKENS_EMULATOR: 'yes', FIRESTORE_EMULATOR_HOST: '127.0.0.1:1' }]) {
    const standIn = run(env);
    assert.equal(standIn.status, 1, JSON.stringify(env));
    assert.match(standIn.stderr, /SEAL_TEACHER_TOKENS_EMULATOR=on works only against the Firestore emulator with a demo- project/);
    assert.equal(fs.existsSync(out), false);
  }
  const header = fs.readFileSync(path.join(root, 'scripts/seal-teacher-tokens.mjs'), 'utf8').split('*/')[0];
  assert.match(header, /EVERY SEALED TEACHER'S\s+\*?\s*GOOGLE CLASSROOM CONNECTION STOPS/, 'the header says what happens');
  fs.rmSync(work, { recursive: true, force: true });
});

test('the tool reads the switch from classroom.js as text, never loading it; the text says what the module says', () => {
  const classroomText = fs.readFileSync(new URL('../../functions/lib/classroom.js', import.meta.url), 'utf8');
  const { SEAL_TEACHER_TOKENS } = createRequire(import.meta.url)('../../functions/lib/classroom.js');
  assert.equal(sealSwitchFromText(classroomText), SEAL_TEACHER_TOKENS, 'the text and the module agree');
  assert.equal(sealSwitchFromText('const SEAL_TEACHER_TOKENS = true;\n'), true);
  assert.equal(sealSwitchFromText('const SEAL_TEACHER_TOKENS = false;\n'), false);
  for (const text of ['', 'const SEAL_TEACHER_TOKENS = 1;\n', 'const SEAL_TEACHER_TOKENS = true;\nconst SEAL_TEACHER_TOKENS = false;\n',
    '  const SEAL_TEACHER_TOKENS = true;\n', 'const SEAL_TEACHER_TOKENS = true; // on\n', 'const SEAL_TEACHER_TOKENSX = true;\n']) {
    assert.equal(sealSwitchFromText(text), null, JSON.stringify(text));
  }
  const tool = fs.readFileSync(new URL('../../scripts/seal-teacher-tokens.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(tool, /require\([^)]*classroom/, 'the tool never loads classroom.js');
});
