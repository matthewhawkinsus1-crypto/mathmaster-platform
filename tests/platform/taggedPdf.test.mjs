// The lesson-notes PDF was a picture of each page and nothing else (WCAG 2.1 1.1.1, 1.3.1, 1.3.2). The writer that puts
// the page's text under the picture, in a structure tree. tests/browser/accessibilityLessonNotesPdf.mjs makes the real notes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTaggedPdf } from '../../src/platform/resources/taggedPdf.js';
import { outlineLines, pdfOutline } from './helpers/pdfOutline.mjs';

const line = (text, bottom = 100) => ({ text, left: 56, right: 300, bottom, height: 20 });
const leaf = (tag, text) => ({ tag, lines: [line(text)], children: [] });
const picture = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x0a, 0x65, 0xff, 0xd9]);
const page = (text) => ({ width: 1632, height: 2112, bytes: picture, text });

test('a tagged PDF gives its text in reading order, across pages, each part as what it is', () => {
  const pdf = buildTaggedPdf({
    title: 'Líneas (y = mx + b) & “más”',
    pages: [
      page([leaf('H1', 'Slope'), leaf('P', 'A line with x² ≤ 9 \\ (so) 𝑥'), { tag: 'L', lines: [], children: [{ tag: 'LI', lines: [], children: [leaf('Lbl', '1. '), leaf('LBody', 'Subtract.')] }] }]),
      page([leaf('H2', 'More'), { ...leaf('Formula', 'y equals 2x'), words: 'y equals 2x' }]),
    ],
  });
  const read = pdfOutline(pdf);
  assert.deepEqual(outlineLines(read.tree), ['H1 Slope', 'P A line with x² ≤ 9 \\ (so) 𝑥', 'L', '  LI', '    Lbl 1.', '    LBody Subtract.', 'H2 More', 'Formula y equals 2x']);
  assert.equal(read.tree.at(-1).alt, 'y equals 2x');
  assert.equal(read.title, 'Líneas (y = mx + b) & “más”');
  assert.equal(read.language, 'en-US');
  assert.equal(read.marked, true);
  assert.equal(read.artifacts, 2, 'the picture of each page is marked as decoration, so it is not read beside its text');
});

test('the picture is kept as it was given, once a page', () => {
  const pdf = Buffer.from(buildTaggedPdf({ title: 'Notes', pages: [page([]), page([])] }));
  assert.equal(pdf.toString('latin1').split(Buffer.from(picture).toString('latin1')).length - 1, 2);
  assert.deepEqual(pdfOutline(pdf).tree, []);
});

test('each line lies where the picture shows it: high on the page is high in the PDF', () => {
  const pdf = Buffer.from(buildTaggedPdf({ title: 'Notes', pages: [page([{ tag: 'P', lines: [line('top', 100), line('bottom', 1000)], children: [] }])] })).toString('latin1');
  const [top, bottom] = [...pdf.matchAll(/1 0 0 1 (\S+) (\S+) Tm/g)].map(([, x, y]) => [Number(x), Number(y)]);
  // 1056 px of page are 792 points, counted from the foot; a baseline is a little above its line's lower edge.
  for (const [[x, y], edge] of [[top, 100], [bottom, 1000]]) {
    const foot = 792 - edge * 0.75;
    assert.equal(x, 42);
    assert.ok(y >= foot && y < foot + 15, `a line ending at ${edge}px has its baseline at ${y}, expected just above ${foot}`);
  }
});
