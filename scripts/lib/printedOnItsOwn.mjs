/*
 * THE PRINTED WORKSHEET'S CODE, KEPT OUT OF EVERY OTHER FILE.
 *
 * To print what a screen shows, the sheet reads the screen's own modules. The
 * bundler then moves each module the two share into a file of its own, and
 * every student's first load pays for the new files and their names, though
 * the sheet is fetched only when someone prints.
 *
 * So the build gives the loads listed here a mark, and gives it to whatever
 * they load in turn. A marked module is kept in the sheet's own files, a copy
 * made from the same source: there is one source, and the first load does not
 * move by a byte (scripts/check-first-load-budget.mjs). The mark is the
 * build's alone. The source says a plain path, which Node, the tests and every
 * reader of the repository follow as any other.
 *
 * Only our own modules are marked, never a package, nor the two that set up
 * mathjs (600 KB): the sheet uses the site's own. A marked module must hold no
 * state that a screen shares: these are readers and mathematics.
 */
// [the file that loads, what it loads for the sheet alone, the mark]. The drawing code loads by itself, so it has a mark of its own.
const RESOURCES = '/src/platform/resources/';
export const PRINT_LOADS = [
  [`${RESOURCES}assignmentWorksheetPdfModel.js`, /^\.\/assignmentWorksheet(?:Parts|Cards|Models|Workspaces)\.js$/, '?printed'],
  [`${RESOURCES}assignmentWorksheetVisuals.js`, /\/(?:curveLabels|graphScaleService|planePointLabels|staticGraphEnds)\.js$/, '?printed-drawing'],
  [`${RESOURCES}assignmentWorksheetPdf.js`, /^\.\/answerLineWords\.js$/, '?printed-drawing'],
];
const MARK = /\?printed(?:-drawing)?$/;
const SHARED = /\/(?:algebra\/safeMath\.mjs|platform\/math\/mathjs\.js)$/;

const markOf = (source, importer) => MARK.exec(importer)?.[0]
  ?? PRINT_LOADS.find(([file, loads]) => importer.endsWith(file) && loads.test(source))?.[2];

export const printedOnItsOwn = () => ({
  name: 'mathmaster-printed-on-its-own',
  enforce: 'pre',
  async resolveId(source, importer = '') {
    const mark = /^\.{1,2}\//.test(source) && !source.includes('?') ? markOf(source, importer) : null;
    if (!mark) return null;
    const found = await this.resolve(source, importer.replace(MARK, ''), { skipSelf: true });
    return found && !found.external && /\.m?js$/.test(found.id) && !SHARED.test(found.id) ? { ...found, id: `${found.id}${mark}` } : found;
  },
});
