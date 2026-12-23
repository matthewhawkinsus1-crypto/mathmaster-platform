// vite build --config harness.config.mjs, with RIG_TREE and RIG_WORK. Builds the harness into $RIG_WORK/harness.
import path from 'node:path'; import fs from 'node:fs'; import { createRequire } from 'node:module';
const tree = path.resolve(process.env.RIG_TREE); const work = process.env.HARNESS_OUT || `${process.env.RIG_WORK}/harness`;
const here = import.meta.dirname; const src = `${work}-src`;
fs.mkdirSync(src, { recursive: true });
['harness.js', 'photograph.js'].forEach((f) => fs.copyFileSync(`${here}/${f}`, `${src}/${f}`));
const css = fs.readdirSync(`${process.env.RIG_WORK}/app/assets`).filter((f) => f.endsWith('.css') && /^(index-|uiKit|teacher)/i.test(f));
fs.mkdirSync(`${src}/public/site`, { recursive: true });
css.forEach((f) => fs.copyFileSync(`${process.env.RIG_WORK}/app/assets/${f}`, `${src}/public/site/${f}`));
fs.writeFileSync(`${src}/index.html`, `<!doctype html><html lang="en"><head><meta charset="utf-8">${css.map((f) => `<link rel="stylesheet" href="/site/${f}">`).join('')}</head><body><div id="root"></div><script type="module" src="./harness.js"></script></body></html>`);
const need = createRequire(`${tree}/package.json`);
export default { root: src, publicDir: `${src}/public`, configFile: false, logLevel: 'warn',
  resolve: { alias: [{ find: '@tree', replacement: tree }, { find: /^html2canvas$/, replacement: `${src}/photograph.js` }, { find: /^real-html2canvas$/, replacement: need.resolve('html2canvas') }] },
  build: { outDir: work, emptyOutDir: true, minify: false, target: 'es2022' } };
