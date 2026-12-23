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
import { writeWorksheetPaper } from '../../src/platform/resources/worksheetPaperWriter.js';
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
const write = (over = {}) => writeWorksheetPaper({ title: 'Exponents', language: 'en-US', fonts: FONTS, tree: TREE, pages: [page()], drawMissing: stencil, ...over });

test('every word given is in the file, in the order given, once', async () => {
  const { text } = readPdf(await write());
  assert.equal(text, 'Warm-Up: Señora NúñezSimplify  x^2  and say why −3 ≤ π.Is (a) a function?Page 1 of 1');
});

test('every word can be SEEN: painted, in its own colour, with a letter from the font', async () => {
  // A trial of this drew a cube root as a picture and left the rest of the page
  // in the PDF's invisible mode: a search found every word and the paper was blank.
  const marks = [words('ask', 'Before', 100), words('ask', '王', 120), words('ask2', 'After', 140)];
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

for (const [what, change, text] of [
  ['a letter no font has', {}, 'Name: 王小明'],
  ['a font that did not come', { fonts: { ...FONTS, words: null } }, 'Name: Sam'],
]) {
  test(`${what} is a picture with its real words behind it, once`, async () => {
    const asked = [];
    const { pages: [sheet], tree } = readPdf(await write({ ...change, pages: [{ marks: [words('ask', text, 100)] }], drawMissing: (mark) => { asked.push(mark.text); return stencil(); } }));
    assert.deepEqual(asked, [text]);
    assert.equal(sheet.text, text);
    assert.equal(sheet.drawn.filter((mark) => mark.stencil).length, 1);
    assert.deepEqual(sheet.drawn.find((mark) => mark.stencil).fill, BLACK.rgb);
    assert.deepEqual(readAloud(tree), [['P', text]]);
  });
}

test('a letter inside a formula that is drawn as a picture leaves the formula one formula', async () => {
  const marks = [words('formula', '∛', 100, { font: 'mathMain' }), words('formula', '8', 100, { x: 80, font: 'mathMain' })];
  const { pages: [sheet], tree } = readPdf(await write({ pages: [{ marks }] }));
  assert.equal(sheet.text, ' x^2 ');
  assert.equal(sheet.commands.match(/ActualText/g).length, 1, 'no second set of words inside the formula');
  assert.deepEqual(readAloud(tree), [['Formula', 'x squared']]);
});

test('a formula drawn in two stretches, with other words between, is read once', async () => {
  const marks = [words('formula', 'x', 100, { font: 'math' }), words('ask', ' and ', 100, { x: 90 }), words('formula', '2', 92, { x: 70, font: 'mathMain' })];
  const { text, tree } = readPdf(await write({ pages: [{ marks }] }));
  assert.equal(text, ' x^2  and ');
  assert.equal(readAloud(tree).filter(([tag]) => tag === 'Formula').length, 1);
});

test('a word that can be neither written nor drawn is refused, never left blank', async () => {
  await assert.rejects(write({ drawMissing: () => null, pages: [{ marks: [words('ask', '王', 100)] }] }), /王/);
});

test('a page that could not be read is its image, and the pages beside it stay words', async () => {
  const image = { width: 2, height: 2, bytes: Uint8Array.from([0xFF, 0xD8, 0xFF, 0xD9]) };
  const { pages, tree } = readPdf(await write({ pages: [page(), { image }, { marks: [words('ask2', 'More', 100)] }] }));
  assert.equal(pages.length, 3);
  assert.equal(pages[1].text, '');
  assert.match(pages[1].drawn[0].dict, /DCTDecode/);
  assert.equal(pages[2].text, 'More');
  assert.match(JSON.stringify(readAloud(tree)), /More/);
});

test('the properties hold the title and the language, and nothing of the student', async () => {
  const file = readPdf(await write({ title: 'Raíces — "n"' }));
  assert.equal(file.title, 'Raíces — "n"');
  assert.equal(file.language, 'en-US');
  assert.deepEqual(file.properties.sort(), ['Producer', 'Title']);
});

test('the same page gives the same file, and writing changes nothing it was given', async () => {
  const [fonts, untouched] = [{ words: face('WorksheetWords-Regular') }, { words: face('WorksheetWords-Regular') }];
  const first = await write({ fonts });
  assert.ok(Buffer.from(fonts.words).equals(Buffer.from(untouched.words)));
  assert.deepEqual(await write({ fonts }), first);
});

const outlinesOf = (bytes) => {
  const { file } = [...readPdf(bytes).pages[0].fonts.values()].find(({ name }) => name.endsWith('WorksheetWords-Regular'));
  const view = new DataView(file.buffer, file.byteOffset, file.length);
  const tables = Array.from({ length: view.getUint16(4) }, (_, index) => [file.toString('latin1', 12 + index * 16, 16 + index * 16), view.getUint32(24 + index * 16)]);
  return { file: file.length, outlines: Object.fromEntries(tables).glyf };
};

test('only the letters used travel with the file, each with its outline and the accents it is made of', async () => {
  const letters = (text) => write({ pages: [{ marks: [words('ask', text, 100)] }] }).then(outlinesOf);
  const whole = FONTS.words.byteLength;
  const [e, accented, many] = [await letters('e'), await letters('é'), await letters('Simplify and say why')];
  assert.ok(many.file < whole / 2 && many.outlines > 1000, JSON.stringify(many));
  assert.ok(accented.outlines > e.outlines, 'é is e and an accent, and carries both');
});

test('lines, curves, arcs, fills, dashes and clips are drawn; a path it does not know is refused', async () => {
  const shape = (path, more = {}) => ({ kind: 'shape', node: null, path, stroke: BLACK, width: 2, ...more });
  const { pages: [sheet] } = readPdf(await write({ pages: [{ marks: [
    shape('M0 0L10 10'), shape('m5 5h10v10z', { fill: { rgb: [0, 0, 1], alpha: 0.2 } }), shape('M0 0C1 1 2 2 3 3S5 5 6 6Q7 7 8 8T9 9', { dash: [7, 4] }),
    shape('M10 0A10 10 0 0 1 0 10'), shape('M0 0L99 99', { clip: { path: 'M0 0H50V50H0Z' } }),
  ] }] }));
  assert.deepEqual(sheet.drawn.map((mark) => mark.shape), ['S', 'B', 'S', 'S', 'S']);
  assert.match(sheet.commands, /\[7 4\] 0 d/);
  assert.match(sheet.commands, /W n/);
  // A quarter circle is a curve through (7.07, 7.07), not a straight line.
  assert.match(sheet.commands, /10 0 m 10 5\.52\d* 5\.52\d* 10 0 10 c/);
  await assert.rejects(write({ pages: [{ marks: [shape('M0 0R5 5')] }] }), /path/);
});

test('a browser that cannot compress still gets a file that reads the same', async () => {
  const plain = readPdf(await write({ deflate: null }));
  assert.equal(plain.text, readPdf(await write()).text);
});
