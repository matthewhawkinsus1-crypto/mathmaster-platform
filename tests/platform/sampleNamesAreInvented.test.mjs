// THE SAMPLE NAMES IN THE BOXES ARE NOBODY'S.
//
// "Create student account" showed a real person's first and last name, in grey,
// as its example. A box's example is on the screen of every administrator and
// teacher, so an example person carries one of the made-up last names below (the
// ones the test school uses), and an example address ends in ".example", which
// no one can own. This reads every placeholder in src/, so a new form is held
// to it too.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MADE_UP_LAST_NAMES = new Set(['Exampleton', 'Samplewood', 'Testerling', 'Mockingworth']);
const MADE_UP_FIRST_NAMES = new Set(['Marlowe', 'Briar', 'Rowan', 'Juniper']);

const screens = readdirSync(path.join(root, 'src'), { recursive: true })
  .filter((file) => file.endsWith('.jsx'))
  .map((file) => ({ file, source: readFileSync(path.join(root, 'src', file), 'utf8') }));

/** Each placeholder, with the text of its own tag before it (which box it is). */
const placeholders = screens.flatMap(({ file, source }) => (
  [...source.matchAll(/\bplaceholder=(?:"([^"]*)"|\{'((?:[^'\\]|\\.)*)'\})/g)].map((match) => {
    const before = source.slice(0, match.index);
    return {
      file,
      line: before.split('\n').length,
      words: (match[1] ?? match[2]).replaceAll('\\t', '\t').replaceAll('\\n', '\n'),
      box: before.slice(Math.max(before.lastIndexOf('<input'), before.lastIndexOf('<textarea'))),
    };
  })
));
// Never the name itself: a failure is read in a public log.
const at = (entry) => `${entry.file}:${entry.line} shows a name or address that is not one of the made-up ones`;

test('a box for a first or last name, or a signature, shows a made-up person', () => {
  const boxes = placeholders.filter(({ box }) => /value=\{\w+\.(firstName|lastName|signName)\}/.test(box));
  assert.ok(boxes.length >= 3, `the name boxes were found (${boxes.length})`);
  for (const entry of boxes) {
    const last = entry.words.trim().split(/\s+/).at(-1);
    const names = /value=\{\w+\.firstName\}/.test(entry.box) ? MADE_UP_FIRST_NAMES : MADE_UP_LAST_NAMES;
    assert.ok(names.has(last), at(entry));
  }
});

test('an example row of a class list names a made-up person', () => {
  const rows = placeholders.flatMap((entry) => entry.words.split('\n').filter((row) => /^\d{4,}[\t,]/.test(row)).map((row) => ({ entry, row })));
  assert.ok(rows.length >= 4, `the example rows were found (${rows.length})`);
  for (const { entry, row } of rows) {
    const named = row.split(/[\t,]/).slice(1).filter((cell) => !cell.includes('@')).join(' ').trim();
    assert.ok(MADE_UP_LAST_NAMES.has(named.split(/\s+/).at(-1)), at(entry));
  }
});

test('an example of a person\'s name or address, in any box, is a made-up person\'s', () => {
  for (const entry of placeholders) {
    for (const [, name] of entry.words.matchAll(/\b(?:Mr|Mrs|Ms|Miss|Dr|Coach)\.? ([A-Z][a-z]+)/g)) assert.ok(MADE_UP_LAST_NAMES.has(name), at(entry));
    for (const [, domain] of entry.words.matchAll(/\b[a-z]+[._][a-z]+@([a-z0-9.-]+)/gi)) assert.ok(domain.endsWith('.example'), at(entry));
  }
});
