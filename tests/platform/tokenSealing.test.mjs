// SEALING A STORED SECRET (functions/shared/tokenSealing.mjs): AES-256-GCM
// with a key from the secret store, for teachers' Google tokens first.
//
// Proven here: a round trip gives back the same object; every seal is
// different; a value that is not sealed comes back unchanged; and a wrong
// key, an unknown key id, or any altered part (data, iv, tag, key id,
// version) THROWS instead of returning anything.

import assert from 'node:assert/strict';
import { createCipheriv, randomBytes } from 'node:crypto';
import test from 'node:test';

import { SEALED_VERSION, TokenSealingError, isSealed, open, seal, sealingKey } from '../../functions/shared/tokenSealing.mjs';

const KEY = randomBytes(32).toString('base64');
const OTHER_KEY = randomBytes(32).toString('base64');
// Invented tokens: the shape Google's OAuth client hands back.
const TOKENS = Object.freeze({ access_token: 'ya29.invented-access', refresh_token: '1//invented-refresh', scope: 'https://www.googleapis.com/auth/classroom.courses.readonly', token_type: 'Bearer', expiry_date: 1765400000000 });

/** One part of a base64 text with one bit changed. */
const flipped = (base64) => { const bytes = Buffer.from(base64, 'base64'); bytes[0] ^= 1; return bytes.toString('base64'); };

test('a sealed value opens to the same object, and holds none of it in the clear', () => {
  const sealed = seal(TOKENS, KEY, 'key-2026-12');
  assert.deepEqual(Object.keys(sealed), ['sealed', 'keyId', 'iv', 'tag', 'data']);
  assert.equal(sealed.sealed, SEALED_VERSION);
  assert.equal(sealed.keyId, 'key-2026-12');
  assert.equal(Buffer.from(sealed.iv, 'base64').length, 12);
  assert.equal(Buffer.from(sealed.tag, 'base64').length, 16);
  const stored = JSON.stringify(sealed);
  Object.values(TOKENS).forEach((value) => assert.ok(!stored.includes(String(value)), `${value} is not stored in the clear`));
  assert.deepEqual(open(sealed, { 'key-2026-12': KEY }), TOKENS);
  assert.ok(isSealed(sealed));
});

test('every seal draws a new iv, so the same tokens never seal to the same text', () => {
  const ivs = new Set(Array.from({ length: 20 }, () => seal(TOKENS, KEY, 'k').iv));
  assert.equal(ivs.size, 20);
  assert.notEqual(seal(TOKENS, KEY, 'k').data, seal(TOKENS, KEY, 'k').data);
});

test('a value that is not sealed is returned unchanged, so records written before sealing keep working', () => {
  assert.equal(open(TOKENS, {}), TOKENS);
  assert.equal(open(null), null);
  assert.equal(open(undefined), undefined);
  assert.ok(!isSealed(TOKENS));
});

test('a wrong key throws, and never returns anything', () => {
  const sealed = seal(TOKENS, KEY, 'k');
  assert.throws(() => open(sealed, { k: OTHER_KEY }), TokenSealingError);
});

test('an unknown key id throws, naming it', () => {
  assert.throws(() => open(seal(TOKENS, KEY, 'k'), { other: KEY }), /No key "k"/);
  assert.throws(() => open(seal(TOKENS, KEY, 'k')), /No key "k"/);
});

test('altered data, iv or tag throws', () => {
  const sealed = seal(TOKENS, KEY, 'k');
  for (const part of ['data', 'iv', 'tag']) {
    assert.throws(() => open({ ...sealed, [part]: flipped(sealed[part]) }, { k: KEY }), TokenSealingError, part);
  }
  assert.throws(() => open({ ...sealed, tag: sealed.tag.slice(0, 8) }, { k: KEY }), TokenSealingError, 'a short tag');
  assert.throws(() => open({ ...sealed, data: `${sealed.data}!` }, { k: KEY }), TokenSealingError, 'not base64');
});

test('a key id or version changed on the record throws, even when the new id names the same key', () => {
  const sealed = seal(TOKENS, KEY, 'k');
  assert.throws(() => open({ ...sealed, keyId: 'k2' }, { k: KEY, k2: KEY }), TokenSealingError);
  assert.throws(() => open({ ...sealed, sealed: 'v2' }, { k: KEY }), /version "v2"/);
});

test('a key that is not 32 bytes of base64 is refused, at seal and at open', () => {
  for (const bad of ['', 'not base64!', randomBytes(16).toString('base64'), randomBytes(33).toString('base64'), null, 42]) {
    assert.throws(() => seal(TOKENS, bad, 'k'), /32 bytes, given as base64/, String(bad));
    assert.throws(() => sealingKey(bad), TokenSealingError);
  }
  assert.throws(() => open(seal(TOKENS, KEY, 'k'), { k: randomBytes(16).toString('base64') }), /32 bytes/);
});

test('only a plain object is sealed, once, under a well-formed key id', () => {
  assert.throws(() => seal('a token', KEY, 'k'), /plain object/);
  assert.throws(() => seal([TOKENS], KEY, 'k'), /plain object/);
  assert.throws(() => seal(seal(TOKENS, KEY, 'k'), KEY, 'k'), /sealed already/);
  assert.throws(() => seal(TOKENS, KEY, ''), /id of 1 to 64/);
  assert.throws(() => seal(TOKENS, KEY, 'has space'), /id of 1 to 64/);
});

test('a key can be replaced: a value sealed under the old key opens while the old key is still listed', () => {
  const old = seal(TOKENS, KEY, 'key-1');
  const fresh = seal(TOKENS, OTHER_KEY, 'key-2');
  const keys = { 'key-1': KEY, 'key-2': OTHER_KEY };
  assert.deepEqual(open(old, keys), TOKENS);
  assert.deepEqual(open(fresh, keys), TOKENS);
});

test('a key is written in one spelling, standard base64: the URL-safe spelling of the same bytes is refused', () => {
  let bytes = randomBytes(32);
  while (!/[+/]/.test(bytes.toString('base64'))) bytes = randomBytes(32);
  const urlSafe = bytes.toString('base64').replaceAll('+', '-').replaceAll('/', '_');
  assert.equal(Buffer.from(urlSafe, 'base64').length, 32, 'Node would read it as the same 32 bytes');
  assert.throws(() => sealingKey(urlSafe), /32 bytes, given as base64/);
});

test('a value sealed with an iv of another length is refused, even under the right key', () => {
  // Sealed by hand exactly as seal() does, but with a 16-byte iv, which GCM would accept.
  const iv = randomBytes(16);
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(KEY, 'base64'), iv, { authTagLength: 16 });
  cipher.setAAD(Buffer.from('v1:k', 'utf8'));
  const data = Buffer.concat([cipher.update(JSON.stringify(TOKENS), 'utf8'), cipher.final()]);
  const value = { sealed: 'v1', keyId: 'k', iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), data: data.toString('base64') };
  assert.throws(() => open(value, { k: KEY }), /iv is 16 bytes, not 12/);
});
