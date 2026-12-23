import { readFileSync, writeFileSync } from 'node:fs';
const T = process.argv[2], O = process.argv[3];
const { writeWorksheetPaper } = await import(`${T}/src/platform/resources/worksheetPaperWriter.js`);
const face = (n) => { const f = readFileSync(`${T}/src/platform/resources/worksheetFonts/${n}.ttf`); return f.buffer.slice(f.byteOffset, f.byteOffset + f.byteLength); };
const fonts = { words: face('WorksheetWords-Regular'), bold: face('WorksheetWords-Bold'), math: face('WorksheetMathMath-Italic'), mathMain: face('WorksheetMathMain-Regular') };
const K = { rgb: [0, 0, 0], alpha: 1 };
const w = (node, text, x, y, more = {}) => ({ kind: 'text', node, text, x, y, size: 16, font: 'words', color: K, ...more });
const tree = [{ id: 'd', tag: 'Document' }, { id: 'h', tag: 'H1', parent: 'd' }, { id: 'p', tag: 'P', parent: 'd' }, { id: 'f', tag: 'Formula', parent: 'p', alt: 'two to the power negative three', words: '2^(-3)' }];
const stencil = () => ({ width: 16, height: 16, bits: new Uint8Array(32).fill(0xF0), left: 0, top: 13, scale: 1 });
const make = (marks, more = {}) => writeWorksheetPaper({ title: 'Made up', fonts, tree, pages: [{ marks }], ...more });
const all = [w('h', 'Señora Núñez', 60, 60, { font: 'bold', size: 26 }), w('p', 'Evaluate ', 60, 120), w('f', '2', 130, 120, { font: 'mathMain' }), w('f', '−3', 140, 112, { font: 'mathMain', size: 11 }), w('p', ' now, 王 too.', 165, 120, { stencil: stencil() }),
  { kind: 'shape', node: null, path: 'M50 200A40 40 0 1 1 130 200A40 40 0 1 1 50 200Z', stroke: K, fill: { rgb: [0, 0, 1], alpha: 0.3 }, width: 2 }];
writeFileSync(`${O}/a.pdf`, await make(all)); writeFileSync(`${O}/a-plain.pdf`, await make(all, { deflate: null }));
// two sheets with other letters: are their part-fonts told apart?
writeFileSync(`${O}/s1.pdf`, await make([w('p', 'Solve for x', 60, 100)])); writeFileSync(`${O}/s2.pdf`, await make([w('p', 'Graph the line', 60, 100)]));
// a scaled shape: how far does rounding a matrix to 3 places move it?
const m = [0.0104166, 0, 0, 0.0104166, 0, 0];
writeFileSync(`${O}/m.pdf`, await make([{ kind: 'shape', node: null, path: 'M0 0H60000', stroke: K, matrix: m }], { deflate: null }));
const g = [0.7083333, 0, 0, 0.7083333, 60, 60];
writeFileSync(`${O}/m2.pdf`, await make([{ kind: 'shape', node: null, path: 'M0 0H980', stroke: K, matrix: g, clip: { path: 'M0 0H980V50H0Z', matrix: g } }], { deflate: null }));
// one page in three has words that cannot be drawn: does the caller learn which?
try { await writeWorksheetPaper({ fonts, tree, pages: [{ marks: [w('p', 'ok', 60, 60)] }, { marks: [w('p', '王', 60, 60)] }] }); } catch (e) { console.log('error says:', e.message, JSON.stringify(e)); }
try { await writeWorksheetPaper({ fonts }); } catch (e) { console.log('nothing given:', e.message); }
writeFileSync(`${O}/img.pdf`, await make([], { pages: [{ marks: [w('p', 'before', 60, 60)] }, { image: { width: 40, height: 52, bytes: readFileSync(process.argv[4]) } }] }));
// two pictures of words side by side at two sizes, and a sheet with no font
writeFileSync(`${O}/nofont.pdf`, await make([w('p', 'Solve 3x = 6', 60, 100, { stencil: stencil() }), w('p', 'Solve 3x = 6', 60, 130, { size: 11, stencil: stencil() })], { fonts: {} }));
// a large sheet: time
const long = Array.from({ length: 70 }, () => ({ marks: Array.from({ length: 120 }, (_, i) => w('p', `Line ${i} of words that fill a page of paper, with 3x + 2 = 7.`, 60, 60 + i * 8)) }));
const t = performance.now(); const big = await make([], { pages: long }); console.log('70 pages', Math.round(performance.now() - t), 'ms', big.length, 'bytes');
