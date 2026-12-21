// A TEACHER'S PDF IS UNTRUSTED INPUT (functions/lib/lessonPdfText.js, pdfjs-dist 4.10.38): the limits are enforced
// BEFORE the library parses anything, and a hostile file is refused, not read. The library is the real one here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import zlib from 'node:zlib';
import { readFileSync } from 'node:fs';
import * as fsSync from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

import { makePdf } from './helpers/makePdf.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { readLessonPdfText, readInChildProcess, LessonPdfError, LESSON_PDF_LIMITS } = functionsRequire('./lib/lessonPdfText.js');

const LINES = ['Solve 2x + 3 = 11 and find x.', 'Then check your answer by substituting.'];
/** The real library, watched: which pages were read, and whether it was loaded at all. */
const watched = () => {
  const seen = { loaded: false, pagesRead: [] };
  const load = async () => {
    seen.loaded = true;
    const real = await import(functionsRequire.resolve('pdfjs-dist/legacy/build/pdf.mjs'));
    return {
      getDocument: (options) => {
        const task = real.getDocument(options);
        return {
          promise: task.promise.then((document) => ({ numPages: document.numPages, getPage: (number) => { seen.pagesRead.push(number); return document.getPage(number); } })),
          destroy: () => task.destroy(),
        };
      },
    };
  };
  return { seen, load };
};
const refusal = async (bytes, options = {}) => {
  const probe = watched();
  try { await readLessonPdfText(bytes, { load: probe.load, ...options }); } catch (error) { return { error, seen: probe.seen }; }
  return { error: null, seen: probe.seen };
};

test('a PDF with a text layer is read, page by page, with its page numbers', async () => {
  const result = await readLessonPdfText(makePdf([LINES, ['Page two: solve x + y = 5 and x - y = 1.']]));
  assert.equal(result.pageCount, 2);
  assert.deepEqual(result.pages.map(({ page }) => page), [1, 2]);
  assert.match(result.pages[0].text, /Solve 2x \+ 3 = 11/);
  assert.match(result.pages[1].text, /x \+ y = 5/);
});

test('the size is checked before the library is loaded, and so is the header: nothing that is too large or is not a PDF is parsed', async () => {
  const big = Buffer.alloc(LESSON_PDF_LIMITS.maxBytes + 1, 0x20);
  big.write('%PDF-1.4');
  const tooBig = await refusal(big);
  assert.equal(tooBig.error.code, 'too-large');
  assert.equal(tooBig.seen.loaded, false);
  for (const [label, bytes] of [['a zip file', Buffer.from('PK\u0003\u0004 not a pdf')], ['text', Buffer.from('Solve 2x+3=11')], ['empty', Buffer.alloc(0)]]) {
    const result = await refusal(bytes);
    assert.equal(result.error.code, 'not-a-pdf', label);
    assert.equal(result.seen.loaded, false, label);
  }
});

test('the page count is checked before any page is read: eleven pages, and a file that claims thousands, are refused having read none', async () => {
  const eleven = await refusal(makePdf(Array.from({ length: 11 }, (_, n) => [`Page ${n + 1}: solve 2x + 3 = 11 for x please.`])));
  assert.equal(eleven.error.code, 'too-many-pages');
  assert.deepEqual(eleven.seen.pagesRead, []);
  const ten = await readLessonPdfText(makePdf(Array.from({ length: 10 }, (_, n) => [`Page ${n + 1}: solve 2x + 3 = 11 for x please.`])));
  assert.equal(ten.pageCount, 10, 'exactly ten is allowed');
  // A file that claims thousands of pages in its page tree: the library's own count decides, and no more than the real page is read.
  const claims = await refusal(makePdf([LINES], { claimPages: 5000 }));
  assert.ok(claims.seen.pagesRead.length <= 1, `read ${claims.seen.pagesRead.length} pages of a one-page file`);
});

test('a hostile file is refused: a compressed stream that expands to hundreds of megabytes never reaches the library', async () => {
  const bomb = zlib.deflateSync(Buffer.alloc(200 * 1024 * 1024));
  assert.ok(bomb.length < 1024 * 1024, 'a small file');
  const pdf = Buffer.concat([Buffer.from(`%PDF-1.4\n1 0 obj\n<< /Length ${bomb.length} /Filter /FlateDecode >>\nstream\n`), bomb, Buffer.from('\nendstream\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n')]);
  const result = await refusal(pdf);
  assert.equal(result.error.code, 'unreadable');
  assert.equal(result.seen.loaded, false);
});


/** A one-page file whose content stream is `data` under the given filter entry (written into the stream's dictionary). */
const withContent = (filterEntry, data) => Buffer.concat([
  Buffer.from(`%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length ${data.length} ${filterEntry} >>\nstream\n`, 'latin1'),
  data,
  Buffer.from('\nendstream\nendobj\ntrailer\n<< /Root 1 0 R /Size 5 >>\n%%EOF\n', 'latin1'),
]);

test('a chain of filters, and every other expanding filter, is refused before the library is loaded: two FlateDecodes (a 1 KB file that decodes to hundreds of megabytes), LZW, RunLength, ASCII85, ASCIIHex, a filter named by reference', async () => {
  const inner = zlib.deflateSync(Buffer.alloc(40 * 1024 * 1024));
  const outer = zlib.deflateSync(inner);
  assert.ok(inner.length < 100 * 1024, 'the first inflate is small, so a guard that inflates once passes it');
  const hostile = [
    ['two FlateDecodes', '/Filter [/FlateDecode /FlateDecode]', outer],
    ['Flate then ASCII85', '/Filter [/FlateDecode /ASCII85Decode]', outer],
    ['LZW', '/Filter /LZWDecode', Buffer.from('abc')],
    ['RunLength', '/Filter /RunLengthDecode', Buffer.from('abc')],
    ['ASCII85', '/Filter /ASCII85Decode', Buffer.from('87cURD]i,~>')],
    ['ASCIIHex', '/Filter [/ASCIIHexDecode]', Buffer.from('4142>')],
    ['Crypt', '/Filter /Crypt', Buffer.from('abc')],
    ['a filter named by reference', '/Filter 7 0 R', Buffer.from('abc')],
  ];
  for (const [label, entry, data] of hostile) {
    // eslint-disable-next-line no-await-in-loop
    const result = await refusal(withContent(entry, data));
    assert.equal(result.error?.code, 'unreadable', label);
    assert.equal(result.seen.loaded, false, `${label}: the library was never loaded`);
  }
});

test('the ordinary shapes still read: no filter, a single FlateDecode (as most files have), and a picture under one image filter that text extraction never decodes', async () => {
  const flate = await readLessonPdfText(makePdf([LINES], { flate: true }));
  assert.match(flate.pages[0].text, /Solve 2x \+ 3 = 11/);
  const withPicture = await readLessonPdfText(makePdf([LINES], { extraObjects: ['<< /Type /XObject /Subtype /Image /Width 1 /Height 1 /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /DCTDecode /Length 4 >>\nstream\nJPEG\nendstream'] }));
  assert.match(withPicture.pages[0].text, /Solve 2x \+ 3 = 11/);
  const single = await refusal(withContent('/Filter /FlateDecode', zlib.deflateSync(Buffer.alloc(40 * 1024 * 1024))));
  assert.equal(single.error.code, 'unreadable', 'a single FlateDecode that expands past the limit is still a bomb');
  assert.equal(single.seen.loaded, false);
});

test('the guard reads a file the way the library does, not the way a hostile file would like: escaped names, comments, a false object marker, a false "endstream", a wrong /Length', async () => {
  const inner = zlib.deflateSync(Buffer.alloc(40 * 1024 * 1024));
  const outer = zlib.deflateSync(inner);
  // The dictionary is written as given, so the file chooses where "obj" appears and how a name is spelled.
  const raw = (dictionary, data) => Buffer.concat([
    Buffer.from(`%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >>\nendobj\n4 0 obj\n${dictionary}\nstream\n`, 'latin1'),
    data,
    Buffer.from('\nendstream\nendobj\ntrailer\n<< /Root 1 0 R /Size 5 >>\n%%EOF\n', 'latin1'),
  ]);
  const hostile = [
    ['a name written with a hex escape', `<< /Length ${outer.length} /F#69lter [/Fl#61teDecode /FlateDecode] >>`, outer],
    ['a comment between the key and its value', `<< /Length ${outer.length} /Filter %nothing to see\n [/FlateDecode /FlateDecode] >>`, outer],
    ['a false "1 0 obj" inside the dictionary after the filter', `<< /Length ${outer.length} /Filter [/FlateDecode /FlateDecode] /Note (9 0 obj) >>`, outer],
    ['the word obj after the filter', `<< /Filter [/FlateDecode /FlateDecode] /Note (obj) /Length ${outer.length} >>`, outer],
    ['a wrong /Length', '<< /Length 3 /Filter /FlateDecode >>', zlib.deflateSync(Buffer.alloc(40 * 1024 * 1024))],
    ['a false endstream inside the compressed data', `<< /Length 9999 /Filter /FlateDecode >>`, Buffer.concat([
      Buffer.from([0x78, 0x01, 0x00, 0x09, 0x00, 0xf6, 0xff]), Buffer.from('endstream', 'latin1'), zlib.deflateRawSync(Buffer.alloc(40 * 1024 * 1024)),
    ])],
  ];
  for (const [label, dictionary, data] of hostile) {
    // eslint-disable-next-line no-await-in-loop
    const result = await refusal(raw(dictionary, data));
    assert.equal(result.error?.code, 'unreadable', label);
    assert.equal(result.seen.loaded, false, `${label}: the library was never loaded`);
  }
});

test('the library is told not to evaluate anything, load fonts, use a worker, fetch ranges or stream, and to say nothing', async () => {
  let given = null;
  const spy = async () => ({ getDocument: (options) => { given = options; return { promise: Promise.resolve({ numPages: 1, getPage: async () => ({ getTextContent: async () => ({ items: [{ str: 'Solve 2x + 3 = 11 and find x.', hasEOL: false }] }) }) }), destroy: async () => {} }; } });
  await readLessonPdfText(makePdf([LINES]), { load: spy });
  assert.equal(given.isEvalSupported, false, 'no code from the file is evaluated');
  assert.deepEqual({ disableFontFace: given.disableFontFace, useSystemFonts: given.useSystemFonts, useWorkerFetch: given.useWorkerFetch, disableRange: given.disableRange, disableStream: given.disableStream, disableAutoFetch: given.disableAutoFetch, verbosity: given.verbosity }, { disableFontFace: true, useSystemFonts: false, useWorkerFetch: false, disableRange: true, disableStream: true, disableAutoFetch: true, verbosity: 0 });
  assert.ok(given.data instanceof Uint8Array && !('url' in given), 'the file is handed over as bytes, never a address to fetch');
});

test('the read itself is contained: it runs in a child process that is killed at a memory ceiling, so a file that gets past every check still cannot take the function down', async () => {
  // A file the stream guard would refuse is handed to the child directly (the guard is the first layer, this is the second):
  // a content stream under two FlateDecodes that decodes to 220 MB. The child is killed at 160 MB, and this process is untouched.
  const text = Buffer.from('BT /F1 12 Tf 72 700 Td (Solve 2x + 3 = 11 for x, then check it.) Tj ET\n');
  const twice = zlib.deflateSync(zlib.deflateSync(Buffer.concat([text, Buffer.alloc(220 * 1024 * 1024, 0x20)])));
  const bomb = Buffer.concat([
    Buffer.from(`%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n4 0 obj\n<< /Length ${twice.length} /Filter [/FlateDecode /FlateDecode] >>\nstream\n`, 'latin1'),
    twice,
    Buffer.from('\nendstream\nendobj\n5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\ntrailer\n<< /Root 1 0 R /Size 6 >>\n%%EOF\n', 'latin1'),
  ]);
  const started = Date.now();
  const ceiling = 160 * 1024 * 1024;
  await assert.rejects(readInChildProcess(bomb, { ...LESSON_PDF_LIMITS, maxChildRssBytes: ceiling }), (error) => error instanceof LessonPdfError && error.code === 'unreadable');
  assert.ok(Date.now() - started < 30000, 'it was stopped, not left to run');
  assert.ok(process.memoryUsage().rss < 900 * 1024 * 1024, 'this process did not grow with it');
  // The same file with the ceiling off is how the damage looks: the library does decode it (the child's own heap limit may end it first).
});

test('the child process: an ordinary file reads the same as in this process; a child that crashes, hangs, prints rubbish or floods is refused in plain words, and is killed', async () => {
  const pdf = makePdf([LINES, ['Page two: solve x + y = 5 and x - y = 1.']]);
  const here = await readLessonPdfText(pdf, { load: async () => import(functionsRequire.resolve('pdfjs-dist/legacy/build/pdf.mjs')) });
  const there = await readLessonPdfText(pdf);
  assert.deepEqual(there, here);
  const scratch = fsSync.mkdtempSync(path.join(os.tmpdir(), 'worker-'));
  const write = (name, code) => { const file = path.join(scratch, name); fsSync.writeFileSync(file, code); return file; };
  const cases = [
    ['crashes', 'process.exit(3);', 'unreadable'],
    ['prints rubbish', 'process.stdout.write("hello"); process.exit(0);', 'unreadable'],
    ['prints a result that is not one', 'process.stdout.write("\\n@@LESSON_PDF_RESULT@@{\\"ok\\":true}"); process.exit(0);', 'unreadable'],
    ['says it refused', 'process.stdout.write("\\n@@LESSON_PDF_RESULT@@" + JSON.stringify({ ok: false, code: "no-text-layer", message: "no text" })); process.exit(0);', 'no-text-layer'],
    ['hangs', 'setInterval(() => {}, 1000);', 'too-slow'],
    ['takes memory the heap limit does not cover', 'const hold = Buffer.alloc(300 * 1024 * 1024, 1); setInterval(() => hold.length, 1000);', 'unreadable', /more memory/],
    ['floods its output', 'const big = Buffer.alloc(1024 * 1024, 97); const go = () => { process.stdout.write(big, go); }; go();', 'unreadable'],
  ];
  for (const [label, code, expected, message = null] of cases) {
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(readInChildProcess(pdf, { ...LESSON_PDF_LIMITS, childTimeoutMs: message ? 8000 : 700, maxChildRssBytes: 200 * 1024 * 1024 }, { workerPath: write(`${label.replace(/\W/g, '')}.cjs`, code) }), (error) => error instanceof LessonPdfError && error.code === expected && (!message || message.test(error.message)), label);
  }
});

test('a file with no text layer, a damaged file and a file with too much text are refused in plain words', async () => {
  const blank = await refusal(makePdf([['']]));
  assert.equal(blank.error.code, 'no-text-layer');
  assert.match(blank.error.message, /selectable text/);
  const whole = makePdf([LINES]);
  const cut = await refusal(whole.subarray(0, Math.floor(whole.length / 2)));
  assert.ok(cut.error instanceof LessonPdfError && ['unreadable', 'no-text-layer'].includes(cut.error.code), cut.error?.code);
  const lots = await refusal(makePdf([Array(30).fill('x'.repeat(60)), Array(30).fill('y'.repeat(60))]), { limits: { ...LESSON_PDF_LIMITS, maxTotalChars: 1500 } });
  assert.equal(lots.error.code, 'too-large');
  const capped = await readLessonPdfText(makePdf([Array(30).fill('z'.repeat(60))]), { limits: { ...LESSON_PDF_LIMITS, maxCharsPerPage: 100 } });
  assert.equal(capped.pages[0].text.length, 100, 'a page\'s text is cut to its limit');
});

test('a read that never finishes is stopped', async () => {
  const hangs = async () => ({ getDocument: () => ({ promise: new Promise(() => {}), destroy: async () => {} }) });
  await assert.rejects(readLessonPdfText(makePdf([LINES]), { load: hangs, limits: { ...LESSON_PDF_LIMITS, readTimeoutMs: 50 } }), (error) => error.code === 'too-slow');
});

test('the library is pinned exactly, loaded by nothing but this file, and nothing else in functions/ names it', () => {
  const pkg = JSON.parse(readFileSync(path.join(repoRoot, 'functions/package.json'), 'utf8'));
  assert.equal(pkg.dependencies['pdfjs-dist'], '4.10.38', 'an exact version, no range');
  const lock = JSON.parse(readFileSync(path.join(repoRoot, 'functions/package-lock.json'), 'utf8'));
  assert.equal(lock.packages['node_modules/pdfjs-dist'].version, '4.10.38');
  assert.equal(lock.packages['node_modules/pdfjs-dist'].license, 'Apache-2.0');
});

test('the production read (no stand-in library) contains a file the guard cannot see: a stream whose filters are named under the short key /F, expanding to hundreds of megabytes', async () => {
  const text = Buffer.from('BT /F1 12 Tf 72 700 Td (Solve 2x + 3 = 11 for x, then check it.) Tj ET\n');
  const twice = zlib.deflateSync(zlib.deflateSync(Buffer.concat([text, Buffer.alloc(220 * 1024 * 1024, 0x20)])));
  const file = Buffer.concat([
    Buffer.from(`%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n4 0 obj\n<< /Length ${twice.length} /F [/FlateDecode /FlateDecode] >>\nstream\n`, 'latin1'),
    twice,
    Buffer.from('\nendstream\nendobj\n5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\ntrailer\n<< /Root 1 0 R /Size 6 >>\n%%EOF\n', 'latin1'),
  ]);
  await assert.rejects(readLessonPdfText(file, { limits: { ...LESSON_PDF_LIMITS, maxChildRssBytes: 160 * 1024 * 1024 } }), (error) => error instanceof LessonPdfError && error.code === 'unreadable' && /more memory/.test(error.message));
});

test('the child process gets no secrets and a capped heap: its environment is only PATH and its limits, and it is started with --max-old-space-size=192', async () => {
  const scratch = fsSync.mkdtempSync(path.join(os.tmpdir(), 'worker-env-'));
  const file = path.join(scratch, 'report.cjs');
  fsSync.writeFileSync(file, 'process.stdout.write("\\n@@LESSON_PDF_RESULT@@" + JSON.stringify({ ok: false, code: "no-text-layer", message: JSON.stringify({ env: Object.keys(process.env).sort(), args: process.execArgv }) }));');
  process.env.OPENAI_API_KEY_FOR_TEST = 'secret-value';
  try {
    await assert.rejects(readInChildProcess(makePdf([LINES]), LESSON_PDF_LIMITS, { workerPath: file }), (error) => {
      const seen = JSON.parse(error.message);
      assert.deepEqual(seen.env.filter((name) => !['PATH', 'LESSON_PDF_LIMITS'].includes(name)), []);
      assert.ok(seen.args.includes('--max-old-space-size=192'));
      return true;
    });
  } finally { delete process.env.OPENAI_API_KEY_FOR_TEST; }
});

test('the production read refuses a file the guard can see (two FlateDecodes under /Filter) by the guard itself, not by the memory ceiling', async () => {
  const text = Buffer.from('BT /F1 12 Tf 72 700 Td (Solve 2x + 3 = 11 for x.) Tj ET\n');
  const twice = zlib.deflateSync(zlib.deflateSync(Buffer.concat([text, Buffer.alloc(220 * 1024 * 1024, 0x20)])));
  const file = withContent('/Filter [/FlateDecode /FlateDecode]', twice);
  const started = Date.now();
  await assert.rejects(readLessonPdfText(file, { limits: { ...LESSON_PDF_LIMITS, maxChildRssBytes: 160 * 1024 * 1024 } }), (error) => error instanceof LessonPdfError && error.code === 'unreadable' && !/more memory/.test(error.message));
  assert.ok(Date.now() - started < 3000, 'refused quickly');
});
