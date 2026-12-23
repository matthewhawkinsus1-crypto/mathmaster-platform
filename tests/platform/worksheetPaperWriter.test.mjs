/*
 * THE PDF THE WORKSHEET WRITES: real words, seen and read, and nothing else.
 *
 * The writer is given a page as plain data, so it is tested here without a
 * browser and read back by a reader of its own (helpers/readPdf.mjs). That a
 * page of the app becomes the right data is the page reader's test.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { roundedBox, writeWorksheetPaper } from '../../src/platform/resources/worksheetPaperWriter.js';
import { readAloud, readPdf } from './helpers/readPdf.mjs';

const face = (name) => { const file = readFileSync(new URL(`../../src/platform/resources/worksheetFonts/${name}.ttf`, import.meta.url)); return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength); };
const FONTS = { words: face('WorksheetWords-Regular'), bold: face('WorksheetWords-Bold'), math: face('WorksheetMathMath-Italic'), mathMain: face('WorksheetMathMain-Regular') };
const BLACK = { rgb: [0.12, 0.13, 0.14], alpha: 1 };
const TREE = [
  { id: 'doc', tag: 'Document' }, { id: 'title', tag: 'H1', parent: 'doc' }, { id: 'one', tag: 'Sect', parent: 'doc' }, { id: 'ask', tag: 'P', parent: 'one' },
  { id: 'formula', tag: 'Formula', parent: 'ask', alt: 'x squared', words: ' x^2 ' }, { id: 'two', tag: 'Sect', parent: 'doc' }, { id: 'ask2', tag: 'P', parent: 'two' },
];
const words = (node, text, y, more = {}) => ({ kind: 'text', node, text, x: 60, y, size: 16, font: 'words', color: BLACK, ...more });
const page = () => ({ marks: [
  words('title', 'Warm-Up: Señora Núñez', 60, { font: 'bold', size: 26 }),
  { kind: 'shape', node: null, path: 'M50 90H766V400H50Z', stroke: BLACK, width: 1 },
  words('ask', 'Simplify ', 120), words('formula', 'x', 120, { x: 130, font: 'math' }), words('formula', '2', 112, { x: 140, font: 'mathMain', size: 11 }), words('ask', ' and say why −3 ≤ π.', 120, { x: 150 }),
  words('ask2', 'Is (a) a function?', 500),
  words(null, 'Page 1 of 1', 1030, { size: 10 }),
] });
const stencil = () => ({ width: 16, height: 8, bits: Uint8Array.from({ length: 16 }, () => 0xF0), left: 0, top: 10, scale: 1 });
const write = (over = {}) => writeWorksheetPaper({ title: 'Exponents', language: 'en-US', fonts: FONTS, tree: TREE, pages: [page()], ...over });

test('every word given is in the file, in the order given, once', async () => {
  const { text } = readPdf(await write());
  assert.equal(text, 'Warm-Up: Señora NúñezSimplify  x^2  and say why −3 ≤ π.Is (a) a function?Page 1 of 1');
});

test('every word can be SEEN: painted, in its own colour, with a letter from the font', async () => {
  // A trial of this drew a cube root as a picture and left the rest of the page
  // in the PDF's invisible mode: a search found every word and the paper was blank.
  const marks = [words('ask', 'Before', 100), words('ask', '王', 120, { stencil: stencil() }), words('ask2', 'After', 140)];
  const { pages: [sheet] } = readPdf(await write({ pages: [{ marks }] }));
  const seen = sheet.runs.filter((run) => run.visible).map((run) => run.text);
  assert.deepEqual(seen, ['Before', 'After']);
  assert.ok(sheet.drawn.some((mark) => mark.stencil && mark.ink), 'the letter with no font is drawn');
});

test('two letters that share one shape each read back as themselves', async () => {
  // A space and a no-break space, a Greek capital delta and the increment sign.
  const text = 'a b\u00A0c \u0394\u2206 \u03A9\u2126 - \u00AD';
  assert.equal(readPdf(await write({ pages: [{ marks: [words('ask', text, 100)] }] })).text, text);
});

test('turned and stretched words, as on a graph, stand where the page has them', async () => {
  // A quarter turn to the left about (40, 200), and half as large again.
  const { pages: [sheet] } = readPdf(await write({ pages: [{ marks: [words('ask', 'Height', 0, { x: 0, size: 10, matrix: [0, -1.5, 1.5, 0, 40, 200] })] }] }));
  assert.deepEqual([sheet.runs[0].x, sheet.runs[0].y, sheet.runs[0].size, sheet.runs[0].visible], [30, 642, 10, true]);
  assert.match(sheet.commands, /0 1\.125 -1\.125 0 30 642 Tm/);
});

test('letters go where the page put them, when the browser set a pair closer', async () => {
  const { pages: [sheet] } = readPdf(await write({ pages: [{ marks: [words('ask', 'Te', 100, { lefts: [0, 8] })] }] }));
  // T is 9.77 wide at 16; the e stands at 8, so it is moved back 1.77 / 16.
  assert.match(sheet.commands, /<0001>110\.\d+<0002>/);
  assert.equal(sheet.text, 'Te');
});

test('the words are placed where the page has them, and drawn at their size', async () => {
  const { pages: [sheet] } = readPdf(await write({ pages: [{ marks: [words('ask', 'Here', 200, { x: 100, size: 20 })] }] }));
  assert.deepEqual([sheet.runs[0].x, sheet.runs[0].y, sheet.runs[0].size], [75, 792 - 150, 15]);
});

test('a screen reader hears headings, questions and formulas in order, and no page furniture', async () => {
  assert.deepEqual(readAloud(readPdf(await write()).tree), [
    ['H1', 'Warm-Up: Señora Núñez'], ['P', 'Simplify and say why −3 ≤ π.'], ['Formula', 'x squared'], ['P', 'Is (a) a function?'],
  ]);
  const { tree } = readPdf(await write());
  assert.deepEqual(tree.kids.map((kid) => kid.tag), ['H1', 'Sect', 'Sect']);
  // Inside the question the formula stands between the words around it.
  assert.deepEqual(tree.kids[1].kids[0].kids.map((kid) => (typeof kid === 'string' ? kid : kid.tag)), ['Simplify ', 'Formula', ' and say why −3 ≤ π.']);
});

test('words no font can write are a picture with their real words behind it, once', async () => {
  const text = 'Name: 王小明';
  const { pages: [sheet], tree } = readPdf(await write({ pages: [{ marks: [words('ask', text, 100, { font: null, stencil: stencil() })] }] }));
  assert.equal(sheet.text, text);
  assert.equal(sheet.drawn.filter((mark) => mark.stencil).length, 1);
  assert.deepEqual(sheet.drawn.find((mark) => mark.stencil).fill, BLACK.rgb);
  assert.deepEqual(readAloud(tree), [['P', text]]);
  // The letters themselves say what they are: many readers pass over a replacement text.
  assert.doesNotMatch(sheet.commands, /ActualText/);
});

test('a picture of words stands on their line, the right way round, as wide as it was drawn', async () => {
  const { pages: [sheet] } = readPdf(await write({ pages: [{ marks: [words('ask', '王', 100, { font: null, stencil: { ...stencil(), left: 4, top: 6, scale: 2 } })] }] }));
  // 16 by 8 dots at 2 to a unit is 8 by 4 units, 6 by 3 points; its start is 4 dots in and 6 down.
  assert.match(sheet.commands, /1 0 0 1 45 717 cm 6 0 0 3 -1\.5 -0\.75 cm \/D0 Do/);
  const { dict } = sheet.drawn.find((mark) => mark.stencil);
  assert.match(dict, /\/ImageMask true\/Decode\[1 0\]/, 'a bit that is on is ink');
  // The words behind take the picture's width less its margins: 4 units of a 16-unit letter.
  assert.deepEqual(sheet.fonts.get('Behind0').widths, [250]);
  assert.equal(sheet.runs[0].spacing, 0);
});

test('the letters behind a picture stand side by side, so a name is read as one word', async () => {
  const wide = (dots) => ({ ...stencil(), width: dots, bits: Uint8Array.from({ length: (dots / 8) * 8 }, () => 0xF0) });
  const { pages: [sheet] } = readPdf(await write({ pages: [{ marks: [words('ask', '王小', 100, { stencil: wide(32) }), words('ask', '小', 130, { stencil: wide(32) })] }] }));
  // 32 units for two letters of 16: each a letter's size wide, and none spaced off.
  assert.deepEqual(sheet.fonts.get('Behind0').widths, [1000, 1000]);
  assert.deepEqual(sheet.runs.map((run) => run.spacing), [0, 0, 12], 'the same letter drawn twice as wide makes up the rest');
});

test('a sheet with no font at all, and more letters than one simple font can hold, still reads', async () => {
  const text = Array.from({ length: 600 }, (_, index) => String.fromCodePoint(0x4E00 + index)).join('');
  const file = readPdf(await write({ fonts: {}, pages: [{ marks: [words('ask', text, 100, { stencil: stencil() })] }] }));
  assert.equal(file.text, text);
  // Chrome's own reader drops a letter whose code has no shape in the built-in font.
  assert.ok(file.pages[0].runs.every((run) => run.codes.every((code) => parseInt(code, 16) >= 33 && parseInt(code, 16) <= 126)));
});

test('a letter inside a formula that is drawn as a picture leaves the formula one formula', async () => {
  const marks = [words('formula', '∛', 100, { font: null, stencil: stencil() }), words('formula', '8', 100, { x: 80, font: 'mathMain' })];
  const { pages: [sheet], tree } = readPdf(await write({ pages: [{ marks }] }));
  assert.equal(sheet.text, ' x^2 ');
  assert.deepEqual(readAloud(tree), [['Formula', 'x squared']]);
});

test('a formula drawn in two stretches, with other words between, is read once', async () => {
  const marks = [words('formula', 'x', 100, { font: 'math' }), words('ask', ' and ', 100, { x: 90 }), words('formula', '2', 92, { x: 70, font: 'mathMain' })];
  const { text, tree } = readPdf(await write({ pages: [{ marks }] }));
  assert.equal(text, ' x^2  and ');
  assert.equal(readAloud(tree).filter(([tag]) => tag === 'Formula').length, 1);
});

test('words with no font and no picture, or a blank picture, are refused, never left out', async () => {
  const refused = (more) => assert.rejects(write({ pages: [{ marks: [words('ask', '王', 100, more)] }] }), /王/);
  await refused({});
  await refused({ font: null });
  await refused({ font: 'a font that did not come' });
  await refused({ font: null, stencil: { ...stencil(), bits: new Uint8Array(16) } });
  // The caller prints that page, and only that one, as an image.
  await assert.rejects(write({ pages: [page(), page(), { marks: [words('ask', '王', 100)] }] }), (error) => error.page === 2);
});

test('with no tree given, the words are still written', async () => {
  const file = readPdf(await writeWorksheetPaper({ fonts: FONTS, pages: [{ marks: [words(null, 'Alone', 100)] }] }));
  assert.equal(file.text, 'Alone');
});

test('a page that could not be read is its image, and the pages beside it stay words', async () => {
  const image = { width: 2, height: 2, bytes: Uint8Array.from([0xFF, 0xD8, 0xFF, 0xD9]), alt: 'Page 2 is a picture.' };
  const { pages, tree } = readPdf(await write({ tree: [...TREE, { id: 'later', tag: 'P', parent: 'doc' }], pages: [page(), { image }, { marks: [words('later', 'More', 100)] }] }));
  assert.equal(pages.length, 3);
  assert.equal(pages[1].text, '');
  assert.match(pages[1].drawn[0].dict, /DCTDecode/);
  assert.equal(pages[2].text, 'More');
  // It is not passed over in silence: it is said to be a picture, in its place.
  assert.deepEqual(readAloud(tree).slice(-2), [['Figure', 'Page 2 is a picture.'], ['P', 'More']]);
});

test('the properties hold the title and the language, and nothing of the student', async () => {
  const file = readPdf(await write({ title: 'Raíces — "n"' }));
  assert.equal(file.title, 'Raíces — "n"');
  assert.equal(file.language, 'en-US');
  assert.deepEqual(file.properties.sort(), ['Producer', 'Title']);
});

test('the same page gives the same file, and writing changes nothing it was given', async () => {
  const [fonts, untouched] = [{ words: face('WorksheetWords-Regular') }, { words: face('WorksheetWords-Regular') }];
  const pages = [{ marks: [words('ask', 'The same words', 100), words('ask2', '王', 120, { stencil: stencil() })] }];
  const first = await write({ fonts, pages });
  assert.ok(Buffer.from(fonts.words).equals(Buffer.from(untouched.words)));
  assert.deepEqual(await write({ fonts, pages }), first);
  // Nor does it matter which font came first.
  const both = [{ marks: [words('ask', 'Light', 100), words('ask', 'Bold', 120, { font: 'bold' })] }];
  assert.deepEqual(await write({ fonts: { bold: FONTS.bold, words: FONTS.words }, pages: both }), await write({ fonts: { words: FONTS.words, bold: FONTS.bold }, pages: both }));
});

// The outline of each letter as [its parts' numbers taken out, its bytes], read straight from a font file.
const outlinesIn = (file) => {
  const bytes = Buffer.from(file);
  const tables = Object.fromEntries(Array.from({ length: bytes.readUInt16BE(4) }, (_, index) => 12 + index * 16).map((at) => [bytes.toString('latin1', at, at + 4), { at: bytes.readUInt32BE(at + 8), sum: bytes.readUInt32BE(at + 4), length: bytes.readUInt32BE(at + 12) }]));
  const long = bytes.readInt16BE(tables.head.at + 50) === 1;
  const place = (glyph) => (long ? bytes.readUInt32BE(tables.loca.at + glyph * 4) : bytes.readUInt16BE(tables.loca.at + glyph * 2) * 2);
  const outline = (glyph) => bytes.subarray(tables.glyf.at + place(glyph), tables.glyf.at + place(glyph + 1));
  const parts = (glyph) => { const data = outline(glyph); if (!data.length || data.readInt16BE(0) >= 0) return []; const out = []; let at = 10; let flags; do { flags = data.readUInt16BE(at); out.push(data.readUInt16BE(at + 2)); at += 4 + (flags & 1 ? 4 : 2) + (flags & 8 ? 2 : 0) + (flags & 64 ? 4 : 0) + (flags & 128 ? 8 : 0); } while (flags & 32); return out; };
  return { outline, parts, tables, bytes, size: bytes.length };
};
// An outline's length may be padded, so the source's is compared up to its own length.
const sameOutline = (cut, whole, glyph, what) => {
  const source = whole.outline(glyph);
  assert.ok(source.length > 0, `${what}: the source has an outline`);
  assert.ok(cut.outline(glyph).subarray(0, source.length).equals(source), `${what}: glyph ${glyph} is drawn as in the source`);
  whole.parts(glyph).forEach((part) => sameOutline(cut, whole, part, `${what}, a part`));
};

test('each letter is drawn with the very outline its font has, accents and all, and no other font letters travel', async () => {
  const text = 'Señ≤';
  const { pages: [sheet] } = readPdf(await write({ pages: [{ marks: [words('ask', text, 100)] }] }));
  const carried = [...sheet.fonts.values()].find(({ name }) => name.endsWith('WorksheetWords-Regular'));
  const [cut, whole] = [outlinesIn(carried.file), outlinesIn(FONTS.words)];
  assert.ok(whole.parts(carried.glyphs.readUInt16BE(6)).length > 1, 'ñ is made of parts, or this tests nothing');
  [...text].forEach((letter, index) => sameOutline(cut, whole, carried.glyphs.readUInt16BE((index + 1) * 2), letter));
  assert.ok(carried.glyphs.readUInt16BE(8) > 255, 'the last letter needs a two-byte number, or this tests half of it');
  assert.ok(cut.size < whole.size / 3, `${cut.size} of ${whole.size} bytes`);
  Object.entries(cut.tables).forEach(([name, { at, sum, length }]) => {
    let total = 0;
    for (let word = at; word < at + length; word += 4) total = (total + Buffer.concat([cut.bytes.subarray(word, Math.min(word + 4, at + length)), Buffer.alloc(4)]).readUInt32BE(0)) >>> 0;
    assert.equal(total, sum, `the check sum of ${name}`);
  });
});

test('each part of a font has a tag of its own', async () => {
  const names = async (text) => [...readPdf(await write({ pages: [{ marks: [words('ask', text, 100), words('ask', text, 120, { font: 'bold' })] }] })).pages[0].fonts.values()].map(({ name }) => name);
  const all = [...await names('ab'), ...await names('abc')];
  all.forEach((name) => assert.match(name, /^[A-Z]{6}\+Worksheet/));
  assert.equal(new Set(all.map((name) => name.slice(0, 6))).size, 4);
});

test('each letter is as wide as the page took it to be', async () => {
  const { pages: [sheet] } = readPdf(await write({ pages: [{ marks: [words('ask', 'iW', 100)] }] }));
  const { widths } = [...sheet.fonts.values()].find(({ name }) => name.endsWith('WorksheetWords-Regular'));
  // Arial's own: i is 222 thousandths, W is 944.
  assert.deepEqual(widths.map(Math.round), [222, 944]);
});

test('letters spaced apart are spaced, and the spacing is counted when a pair is moved', async () => {
  const { pages: [sheet] } = readPdf(await write({ pages: [{ marks: [words('ask', 'HOUR', 100, { spacing: 2 }), words('ask', 'Te', 120, { spacing: 2, lefts: [0, 11.77] })] }] }));
  assert.equal(sheet.runs[0].spacing, 1.5);
  // T is 9.77 wide and 2 more: the e already stands at 11.77, so nothing is moved.
  assert.doesNotMatch(sheet.runs[1].places, />[-\d.]+</);
});

test('see-through words and shapes are as see-through as on the page', async () => {
  const { pages: [sheet] } = readPdf(await write({ pages: [{ marks: [words('ask', 'Faint', 100, { color: { ...BLACK, alpha: 0.5 } }), words('ask', 'Full', 120)] }] }));
  assert.deepEqual(sheet.runs.map((run) => run.alpha), [0.5, 1]);
  const { pages: [shaded] } = readPdf(await write({ pages: [{ marks: [{ kind: 'shape', node: null, path: 'M0 0H9V9Z', fill: { rgb: [0, 0, 1], alpha: 0.25 }, stroke: { rgb: [0, 0, 1], alpha: 0.75 } }] }] }));
  assert.match(shaded.commands, /\/Af250 gs/);
  assert.match(shaded.commands, /\/As750 gs/);
});

test('a page\'s words lead back to their tag', async () => {
  const { tree, wayBack } = readPdf(await write({ pages: [{ marks: [words('title', 'A', 60)] }, { marks: [words('ask', 'B', 60), words('ask2', 'C', 90)] }] }));
  const [title, one, two] = tree.kids;
  assert.deepEqual(wayBack, [[title.id], [one.kids[0].id, two.kids[0].id]]);
});

test('a table\'s heading says what it is the heading of', async () => {
  const tree = [...TREE, { id: 'table', tag: 'Table', parent: 'one' }, { id: 'row', tag: 'TR', parent: 'table' }, { id: 'head', tag: 'TH', parent: 'row', scope: 'Column' }];
  const file = readPdf(await write({ tree, pages: [{ marks: [words('head', 'Hours', 100)] }] }));
  assert.equal(file.tree.kids[0].kids[0].kids[0].kids[0].scope, 'Column');
});

const shape = (path, more = {}) => ({ kind: 'shape', node: null, path, stroke: BLACK, width: 2, ...more });
const drawnAs = async (path, more) => { const { pages: [sheet] } = readPdf(await write({ pages: [{ marks: [shape(path, more)] }] })); return / J \d j (?:\[[^\]]*\] 0 d )?(.*) (?:S|B|B\*) Q/.exec(sheet.commands)[1]; };

test('each path command draws what SVG says it draws', async () => {
  const rows = [
    ['M1 2 3 4', '1 2 m 3 4 l'], ['M10 10m5 5l1 1', '10 10 m 15 15 m 16 16 l'], ['m1 1 2 2', '1 1 m 3 3 l'], ['M0 0H5V6h-2v1', '0 0 m 5 0 l 5 6 l 3 6 l 3 7 l'],
    // After Z a relative move starts from where the closed shape began.
    ['M5 5h10v10zl1 1', '5 5 m 15 5 l 15 15 l h 6 6 l'],
    ['M0 0C1 2 3 4 5 5S8 8 9 9', '0 0 m 1 2 3 4 5 5 c 7 6 8 8 9 9 c'], ['M0 0L1 1S8 8 9 9', '0 0 m 1 1 l 1 1 8 8 9 9 c'], ['M1 1c1 0 2 0 3 3', '1 1 m 2 1 3 1 4 4 c'],
    ['M0 0Q3 3 6 0T12 0', '0 0 m 2 2 4 2 6 0 c 8 -2 10 -2 12 0 c'],
    // The four ways round between the same two points of a circle of 10.
    ['M10 0A10 10 0 0 1 0 10', '10 0 m 10 5.523 5.523 10 0 10 c'], ['M10 0A10 10 0 0 0 0 10', '10 0 m 4.477 0 0 4.477 0 10 c'],
    ['M10 0A10 10 0 1 1 0 10', '10 0 m 15.523 0 20 4.477 20 10 c 20 15.523 15.523 20 10 20 c 4.477 20 0 15.523 0 10 c'],
    ['M10 0A10 10 0 1 0 0 10', '10 0 m 10 -5.523 5.523 -10 0 -10 c -5.523 -10 -10 -5.523 -10 0 c -10 5.523 -5.523 10 0 10 c'],
    ['M0 10A10 10 0 0 1 10 0', '0 10 m 0 4.477 4.477 0 10 0 c'], ['M0 10A10 10 0 0 0 10 0', '0 10 m 5.523 10 10 5.523 10 0 c'], ['M0 0A10 10 0 0 1 10 10', '0 0 m 5.523 0 10 4.477 10 10 c'],
    // A circle too small to reach is made just large enough.
    ['M0 0A1 1 0 0 1 10 0', '0 0 m 0 -2.761 2.239 -5 5 -5 c 7.761 -5 10 -2.761 10 0 c'],
    ['M10 0a10 10 0 01-10 10', '10 0 m 10 5.523 5.523 10 0 10 c'], ['M0 0A0 5 0 0 1 9 9', '0 0 m 0 0 9 9 9 9 c'], ['M1e1-.5.5.5', '10 -0.5 m 0.5 0.5 l'],
  ];
  for (const [path, commands] of rows) assert.equal(await drawnAs(path), commands, path);
  for (const path of ['M0 0R5 5', 'M0 0L5', '5 5L1 1', '', 'M0 0Lx']) await assert.rejects(drawnAs(path), /path/, path || 'nothing');
});

test('fills, edges, dashes and holes are drawn', async () => {
  const { pages: [sheet] } = readPdf(await write({ pages: [{ marks: [shape('M0 0H9'), shape('M0 0H9V9Z', { fill: BLACK }), shape('M0 0H9V9Z', { fill: BLACK, stroke: null }), shape('M0 0H9V9Z', { fill: BLACK, stroke: null, evenOdd: true }), shape('M0 0H9V9Z', { fill: BLACK, evenOdd: true }), shape('M0 0H9', { dash: [7, 4], cap: 1, join: 2 })] }] }));
  assert.deepEqual(sheet.drawn.map((mark) => mark.shape), ['S', 'B', 'f', 'f*', 'B*', 'S']);
  assert.match(sheet.commands, /1 J 2 j \[7 4\] 0 d/);
});

test('a clip cuts in its own places, and the shape is then drawn in its own', async () => {
  const { pages: [sheet] } = readPdf(await write({ pages: [{ marks: [shape('M0 0L99 99', { matrix: [3, 0, 0, 3, 7, 8], clip: { path: 'M0 0H50V50H0Z', matrix: [2, 0, 0, 4, 10, 20] } })] }] }));
  // Out of the clip's places again (a half, a quarter, back by 5) before the shape's.
  assert.match(sheet.commands, /2 0 0 4 10 20 cm 0 0 m 50 0 l 50 50 l 0 50 l h W n 0\.5 0 0 0\.25 -5 -5 cm 3 0 0 3 7 8 cm/);
});

test('a scale keeps its small numbers, so the far end of a long line is not moved', async () => {
  const { pages: [sheet] } = readPdf(await write({ pages: [{ marks: [shape('M0 0H980', { matrix: [0.7083333, 0, 0, 0.7083333, 0, 0] })] }] }));
  assert.match(sheet.commands, /0\.7083333 0 0 0\.7083333 0 0 cm/);
});

test('a box with round corners is round, and never rounder than its size', () => {
  assert.equal(roundedBox(1, 2, 10, 20), 'M1 2H11V22H1Z');
  const circle = roundedBox(0, 0, 20, 20, 99).match(/-?[\d.]+/g).map(Number);
  assert.equal(roundedBox(0, 0, 20, 20, 99), roundedBox(0, 0, 20, 20, 10));
  // The right-hand upper quarter goes from (10, 0) to (20, 10), pulled 5.52 along each edge.
  assert.deepEqual(circle.slice(3, 9).map((value) => Math.round(value * 100) / 100), [15.52, 0, 20, 4.48, 20, 10]);
});

test('a browser that cannot compress still gets a file that reads the same', async () => {
  const plain = readPdf(await write({ deflate: null }));
  assert.equal(plain.text, readPdf(await write()).text);
});
