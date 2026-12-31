/*
 * WHAT THE WORKSHEET'S OWN DRAWING CODE PUTS ON ITS PAGES, IN NODE.
 *
 * assignmentWorksheetPdf.js lays out a real document and hands each page to
 * html2canvas, so a test that reads only the sheet's model stays green when
 * the drawing leaves a part out. Here the drawing runs whole, through Vite, on
 * helpers/minimalDom.mjs; html2canvas is replaced by a reader that keeps each
 * page as it was handed over. Nothing has a size here: every question fits one
 * page, and how pages part is worksheetPageFlow.test.mjs's to hold.
 *
 * `const printer = await openPrinter()`; `await printer.print(model)` gives the
 * pages' `texts` (each piece of words, formulas as their letters) and `nodes`;
 * `await printer.close()`.
 */
import { createServer } from 'vite';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { installMinimalDom } from './minimalDom.mjs';

const PAGES = Symbol.for('mathmaster.printedPages');
const reader = {
  name: 'printed-pages-reader',
  enforce: 'pre',
  resolveId: (id) => (id === 'html2canvas' ? '\0printed-pages-reader' : null),
  load: (id) => (id === '\0printed-pages-reader'
    ? "export default async (page) => { globalThis[Symbol.for('mathmaster.printedPages')].push(page); return { width: 1, height: 1, toDataURL: () => 'data:image/jpeg;base64,AA==' }; };"
    : null),
};

const letters = (html) => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const walk = (node, seen) => {
  seen(node);
  node.childNodes.forEach((child) => walk(child, seen));
};

export const openPrinter = async () => {
  const server = await createServer({
    root: fileURLToPath(new URL('../../../', import.meta.url)),
    configFile: false,
    logLevel: 'error',
    appType: 'custom',
    cacheDir: join(tmpdir(), `mathmaster-printed-pages-${process.pid}`),
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    ssr: { noExternal: ['mathlive', 'html2canvas'] },
    plugins: [reader],
  });
  const store = { getItem: () => null, setItem() {}, removeItem() {} };
  const restore = installMinimalDom({ localStorage: store, sessionStorage: store });
  // The drawing puts several children in one call.
  const element = Object.getPrototypeOf(document.createElement('div'));
  element.append = function append(...children) { children.forEach((child) => this.appendChild(typeof child === 'string' ? document.createTextNode(child) : child)); };
  const { generateAssignmentWorksheetPdfBlob } = await server.ssrLoadModule('/src/platform/resources/assignmentWorksheetPdf.js');
  return {
    print: async (model) => {
      globalThis[PAGES] = [];
      await generateAssignmentWorksheetPdfBlob(model);
      const nodes = [];
      globalThis[PAGES].forEach((page) => walk(page, (node) => nodes.push(node)));
      const texts = nodes.flatMap((node) => (node.html ? [letters(node.html)] : node.nodeName === '#text' ? [node.nodeValue] : [])).map((text) => text.trim()).filter(Boolean);
      return { nodes, texts, pages: globalThis[PAGES].length };
    },
    close: async () => { restore(); await server.close(); },
  };
};
