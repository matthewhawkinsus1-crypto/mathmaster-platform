// SEAL THE GOOGLE TOKENS ALREADY STORED (functions/lib/classroom.js,
// SEAL_TEACHER_TOKENS; functions/shared/tokenSealing.mjs): the core of
// scripts/seal-teacher-tokens.mjs.
//
// Once the switch is on, every new write is sealed; records written before
// stay plain until the teacher's next token refresh. This seals them now.
//
//   dry run (default)  reads `teacherIntegrations`, field googleTokens only,
//                      and counts: no tokens, plain, sealed under the current
//                      key, sealed under another key. Writes nothing.
//   execute            seals each plain record under the current key, and
//                      re-seals one sealed under another key when that key is
//                      given (a key replaced). Each record is re-read inside
//                      its own transaction and written only if it is still
//                      what was counted, so a refresh written meanwhile is
//                      never lost. Only `googleTokens` is changed (an update,
//                      not a set: the record is not recreated).
//
// Running it again changes nothing that is already sealed under the current
// key. It never writes a plain token, and never deletes one.

import { isSealed, open, seal, sealingKey } from '../../functions/shared/tokenSealing.mjs';

export const RESEAL_COLLECTION = 'teacherIntegrations';
export const RESEAL_FIELD = 'googleTokens';

/** What one stored value is: none | plain | current | other (sealed under another key) | unknown (sealed in a form this cannot open). */
export const tokenFormOf = (value, keyId) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return 'none';
  if (!isSealed(value)) return 'plain';
  if (value.sealed !== 'v1') return 'unknown';
  return value.keyId === keyId ? 'current' : 'other';
};

/**
 *   db        the Admin SDK's Firestore (or a stand-in)
 *   keyId     the current key's id
 *   key       the current key, base64 (needed to execute)
 *   oldKeys   { keyId: base64 } of replaced keys, to re-seal what they sealed
 *   execute   false: count only
 */
export const resealTeacherTokens = async ({ db, keyId, key = '', oldKeys = {}, execute = false }) => {
  if (!db) throw new Error('The re-seal reads the database: give it one.');
  if (typeof keyId !== 'string' || !keyId) throw new Error('--key-id is needed: the id of the key records are sealed under.');
  if (execute) sealingKey(key);
  const counts = { none: 0, plain: 0, current: 0, other: 0, unknown: 0 };
  const snapshot = await db.collection(RESEAL_COLLECTION).select(RESEAL_FIELD).get();
  const todo = [];
  snapshot.docs.forEach((doc) => {
    const form = tokenFormOf(doc.data()?.[RESEAL_FIELD], keyId);
    counts[form] += 1;
    if (form === 'plain' || (form === 'other' && Object.hasOwn(oldKeys, doc.data()[RESEAL_FIELD].keyId))) todo.push(doc.ref);
  });
  const result = { counts, wouldSeal: todo.length, sealed: 0, changedMeanwhile: 0, executed: execute };
  if (!execute) return result;
  for (const ref of todo) {
    const done = await db.runTransaction(async (transaction) => {
      const current = (await transaction.get(ref)).data()?.[RESEAL_FIELD];
      const form = tokenFormOf(current, keyId);
      if (form !== 'plain' && form !== 'other') return false;
      const plain = form === 'plain' ? current : open(current, oldKeys);
      transaction.update(ref, { [RESEAL_FIELD]: seal(plain, key, keyId) });
      return true;
    });
    if (done) result.sealed += 1;
    else result.changedMeanwhile += 1;
  }
  return result;
};

/**
 * The sealing switch read from the TEXT of functions/lib/classroom.js: exactly one line
 * `const SEAL_TEACHER_TOKENS = true;` or `= false;`, else null (it cannot be read). Read as text because loading
 * classroom.js would load googleapis, a client that opens a project by itself, into an operator tool.
 */
export const sealSwitchFromText = (text) => {
  const lines = String(text ?? '').split('\n').filter((line) => /^const SEAL_TEACHER_TOKENS\b/.test(line));
  const value = lines.length === 1 ? lines[0].match(/^const SEAL_TEACHER_TOKENS = (true|false);$/)?.[1] : undefined;
  return value === undefined ? null : value === 'true';
};
