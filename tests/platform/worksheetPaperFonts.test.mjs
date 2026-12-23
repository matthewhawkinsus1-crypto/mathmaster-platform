/*
 * THE FONTS THE WORKSHEET'S PDF CARRIES: made from the MathLive that is
 * installed, under names of our own, with their licence beside them.
 * When the first test goes red after a MathLive update, run
 * scripts/make-worksheet-fonts.py.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

const FOLDER = new URL('../../src/platform/resources/worksheetFonts/', import.meta.url);
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const sources = JSON.parse(readFileSync(new URL('sources.json', FOLDER), 'utf8'));
const files = readdirSync(FOLDER).filter((name) => name.endsWith('.ttf'));

test('the formula fonts were made from the ones the installed MathLive draws with', () => {
  const math = Object.values(sources).filter(({ from }) => from.startsWith('KaTeX_'));
  assert.equal(math.length, 9);
  math.forEach(({ from, fromSha256 }) => assert.equal(sha256(readFileSync(new URL(`../../node_modules/mathlive/fonts/${from}`, import.meta.url))), fromSha256, from));
});

test('every font file is the one its record says, and none is missing', () => {
  assert.deepEqual(files.map((name) => name.replace('.ttf', '')).sort(), Object.keys(sources).sort());
  files.forEach((name) => assert.equal(sha256(readFileSync(new URL(name, FOLDER))), sources[name.replace('.ttf', '')].sha256, name));
});

test('the licence and both copyright notices are beside the fonts and inside each one', () => {
  const licence = readFileSync(new URL('OFL.txt', FOLDER), 'utf8');
  ['SIL OPEN FONT LICENSE Version 1.1', 'Red Hat, Inc.', 'Khan Academy', 'Design Science', 'PERMISSION & CONDITIONS', 'DISCLAIMER'].forEach((words) => assert.ok(licence.includes(words), words));
  files.forEach((name) => {
    const text = readFileSync(new URL(name, FOLDER)).toString('utf16le') + readFileSync(new URL(name, FOLDER)).swap16().toString('utf16le') + readFileSync(new URL(name, FOLDER)).subarray(1, -1).toString('latin1').replaceAll('\0', '');
    assert.match(text, /scripts\.sil\.org\/OFL/, name);
    assert.match(text, /Copyright|copyright/, name);
  });
});

test('no font calls itself by a name its licence keeps', () => {
  files.forEach((name) => {
    const bytes = readFileSync(new URL(name, FOLDER));
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
    const at = Array.from({ length: view.getUint16(4) }, (_, index) => 12 + index * 16).find((record) => bytes.toString('latin1', record, record + 4) === 'name');
    const table = view.getUint32(at + 8);
    const strings = table + view.getUint16(table + 4);
    const named = Array.from({ length: view.getUint16(table + 2) }, (_, index) => table + 6 + index * 12)
      .filter((record) => [1, 3, 4, 6, 16].includes(view.getUint16(record + 6)))
      .map((record) => bytes.toString('latin1', strings + view.getUint16(record + 10), strings + view.getUint16(record + 10) + view.getUint16(record + 8)).replaceAll('\0', ''));
    assert.ok(named.length >= 3, name);
    named.forEach((text) => assert.equal(text, name.replace('.ttf', '')));
  });
});
