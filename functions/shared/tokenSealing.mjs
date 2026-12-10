// SEALING A SECRET THAT MUST BE STORED IN A DOCUMENT: AES-256-GCM, with the
// key from the secret store (decided by the district-platform lead,
// 2026-12-10: encrypt in the application; do not give each teacher's token a
// secret of its own, which neither scales nor is free).
//
// First use: a teacher's Google refresh and access tokens
// (teacherIntegrations/{uid}.googleTokens, functions/lib/classroom.js), behind
// a switch that is OFF (SEAL_TEACHER_TOKENS there).
//
//   seal(plain, key, keyId)   -> { sealed: 'v1', keyId, iv, tag, data }
//   open(value, keysById)     -> the plain object
//
//   - The key is 32 bytes, given as base64. `keyId` names it, so a key can
//     be replaced: records sealed under the old one still open while it is
//     listed in keysById.
//   - Each seal draws a new random 12-byte iv, so sealing the same tokens
//     twice never gives the same text.
//   - The format version and keyId are bound to the ciphertext as additional
//     data: a record whose keyId or version was altered does not open.
//   - open() of a value that is not sealed returns it unchanged, so records
//     written before sealing was switched on keep working.
//   - A wrong key, an unknown keyId, altered data, iv or tag, or a sealed
//     value of a version this does not know: open() THROWS (TokenSealingError).
//     It never returns garbage, and never falls back to the sealed text.
//
// Node only (node:crypto). Never imported by the browser.

import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

export const SEALED_VERSION = 'v1';
const ALGORITHM = 'aes-256-gcm';
const KEY_BYTES = 32;
const IV_BYTES = 12;
const TAG_BYTES = 16;
const KEY_ID = /^[A-Za-z0-9._-]{1,64}$/;
const BASE64 = /^[A-Za-z0-9+/]*={0,2}$/;

export class TokenSealingError extends Error {
  constructor(message) {
    super(message);
    this.name = 'TokenSealingError';
  }
}

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** A key from its base64 text: exactly 32 bytes, or a TokenSealingError. */
export const sealingKey = (base64) => {
  if (typeof base64 !== 'string' || !base64 || !BASE64.test(base64) || base64.length % 4 !== 0) throw new TokenSealingError('A sealing key is 32 bytes, given as base64.');
  const key = Buffer.from(base64, 'base64');
  if (key.length !== KEY_BYTES) throw new TokenSealingError('A sealing key is 32 bytes, given as base64.');
  return key;
};

const keyIdOf = (keyId) => {
  if (typeof keyId !== 'string' || !KEY_ID.test(keyId)) throw new TokenSealingError('A sealing key is named by an id of 1 to 64 letters, digits, dots, hyphens or underscores.');
  return keyId;
};

const additionalData = (keyId) => Buffer.from(`${SEALED_VERSION}:${keyId}`, 'utf8');

/** Whether a stored value is in the sealed form (of any version): `sealed` names one. */
export const isSealed = (value) => isRecord(value) && typeof value.sealed === 'string';

/** A plain object, sealed under one key. */
export const seal = (plain, key, keyId) => {
  if (!isRecord(plain)) throw new TokenSealingError('Only a plain object is sealed.');
  if (isSealed(plain)) throw new TokenSealingError('This value is sealed already.');
  const id = keyIdOf(keyId);
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, sealingKey(key), iv, { authTagLength: TAG_BYTES });
  cipher.setAAD(additionalData(id));
  const data = Buffer.concat([cipher.update(JSON.stringify(plain), 'utf8'), cipher.final()]);
  return {
    sealed: SEALED_VERSION,
    keyId: id,
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    data: data.toString('base64'),
  };
};

const bytesOf = (text, what, length = null) => {
  if (typeof text !== 'string' || !BASE64.test(text) || text.length % 4 !== 0) throw new TokenSealingError(`A sealed value's ${what} is not base64.`);
  const bytes = Buffer.from(text, 'base64');
  if (length !== null && bytes.length !== length) throw new TokenSealingError(`A sealed value's ${what} is ${bytes.length} bytes, not ${length}.`);
  return bytes;
};

/**
 * The plain object of a stored value. A value that is not sealed is returned
 * as it is. `keysById`: { keyId: base64 key }, the keys that may have sealed it.
 */
export const open = (value, keysById = {}) => {
  if (!isSealed(value)) return value;
  if (value.sealed !== SEALED_VERSION) throw new TokenSealingError(`A sealed value of version "${value.sealed}" cannot be opened here.`);
  const id = keyIdOf(value.keyId);
  if (!isRecord(keysById) || !Object.hasOwn(keysById, id)) throw new TokenSealingError(`No key "${id}" is available to open this value.`);
  const decipher = createDecipheriv(ALGORITHM, sealingKey(keysById[id]), bytesOf(value.iv, 'iv', IV_BYTES), { authTagLength: TAG_BYTES });
  decipher.setAAD(additionalData(id));
  decipher.setAuthTag(bytesOf(value.tag, 'tag', TAG_BYTES));
  let text;
  try {
    text = Buffer.concat([decipher.update(bytesOf(value.data, 'data')), decipher.final()]).toString('utf8');
  } catch {
    throw new TokenSealingError('This sealed value does not open with its key: the key is wrong or the value was altered.');
  }
  const plain = JSON.parse(text);
  if (!isRecord(plain)) throw new TokenSealingError('This sealed value does not hold a plain object.');
  return plain;
};
