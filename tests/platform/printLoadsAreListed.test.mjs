/*
 * THE BUILD'S LIST OF THE PRINTED SHEET'S OWN LOADS CANNOT FALL BEHIND.
 *
 * scripts/lib/printedOnItsOwn.mjs lists what the sheet loads for itself alone.
 * A new load written into one of its three files and left off the list moves
 * code into every student's first load, by a few hundred bytes: too few for
 * the first-load budget, which allows some slack, and nothing else would say
 * so. So every relative load of the three is named here, on one side or the
 * other: marked by the build, or shared with the screens and measured to add
 * nothing (docs/handoffs/lanes/first-load-measure/compare.mjs, 0 bytes by
 * content on sign-in, student Home and teacher Home).
 *
 * Red here? Add the load to PRINT_LOADS, or measure the first load before and
 * after and, only if it does not move, name it below.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PRINT_LOADS } from '../../scripts/lib/printedOnItsOwn.mjs';

const RESOURCES = '/src/platform/resources/';
// Some of these come with the worksheet patches that follow this one.
const SHARED_AND_MEASURED = {
  [`${RESOURCES}assignmentWorksheetPdfModel.js`]: [
    '../../../functions/shared/toolMath/matrixLab/matrixLabModel.mjs',
    '../../../functions/shared/toolMath/polynomialWorkshop/polynomialMath.mjs',
    '../math/displayMatrices.js',
    './printOutputModes.js',
  ],
  [`${RESOURCES}assignmentWorksheetVisuals.js`]: [
    '../../graphPointUtils.js',
    '../../graphSpecUtils.js',
    '../../tools/intervalNumberLine/intervalMath.js',
    '../figures/figureSvg.js',
    '../figures/questionFigure.js',
    '../graph/halfPlaneShading.js',
    './worksheetLongContent.js',
  ],
  [`${RESOURCES}assignmentWorksheetPdf.js`]: [
    '../../../functions/shared/stackDivisions.mjs',
    '../../components/common/mathSegments.js',
    '../../mathDisplayFormat.js',
    './assignmentWorksheetPdfModel.js',
    './assignmentWorksheetVisuals.js',
    './worksheetLongContent.js',
    './worksheetPageFlow.js',
    './worksheetPaperWords.js',
  ],
};

// Every relative load a file writes: import … from, export … from, a bare import and import(…).
const loadsOf = (source) => [...new Set([...source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  .matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(['"`])(\.{1,2}\/[^'"`]+)\1/g)].map(([, , path]) => path))].sort();
const marked = (file, path) => PRINT_LOADS.some(([listed, loads]) => listed === file && loads.test(path));

test('every load of the printed sheet\'s files is marked by the build, or shared with the screens and measured', () => {
  assert.deepEqual(PRINT_LOADS.map(([file]) => file).sort(), Object.keys(SHARED_AND_MEASURED).sort());
  for (const [file, shared] of Object.entries(SHARED_AND_MEASURED)) {
    const loads = loadsOf(readFileSync(new URL(`../..${file}`, import.meta.url), 'utf8'));
    assert.ok(loads.length >= 3, `${file}: ${loads.length} loads read`);
    assert.deepEqual(loads.filter((path) => !marked(file, path) && !shared.includes(path)), [], `${file}: a load neither marked by the build nor measured`);
    // A load is on one side only.
    assert.deepEqual(shared.filter((path) => marked(file, path)), [], file);
  }
});

test('the reader sees a load however it is written, and none in a comment', () => {
  const written = [
    "import { a } from './one.js';", "import {\n  b,\n  c,\n} from '../two.mjs';", "import './three.js';", 'import d from "../../four.js";',
    "export * from './five.js';", "const six = await import('./six.js');", "const [seven] = await Promise.all([import(\n  './seven.js'\n)]);", 'await import(`./eight.js`);',
    "import mathlive from 'mathlive';", "// import './not-one.js';", "/* from './not-two.js' */",
  ].join('\n');
  assert.deepEqual(loadsOf(written), ['../../four.js', '../two.mjs', './eight.js', './five.js', './one.js', './seven.js', './six.js', './three.js']);
});
