/*
 * THE TEACHER-WORKFLOW HARNESS, BUILT THE WAY PRODUCTION IS BUILT.
 *
 * vite.config.mjs serves the real App.jsx over the in-memory Firebase fakes
 * on the dev server: React's development build, one request per module. That
 * is right for behaviour and wrong for timing (PQ-039 measured typing 3-20x
 * slower there than a production build). This builds the same page, with the
 * same fakes and module swaps, through `vite build`: React's production
 * build, minified chunks, the chunk graph a student downloads.
 *
 *   OUT_DIR=<dir> npx vite build --config tests/browser/teacherWorkflow/vite.production.config.mjs
 *   node scripts/serve-static-spa.mjs <dir> <port>
 *   open http://127.0.0.1:<port>/tests/browser/teacherWorkflow/index.html?reset=1&as=student
 *
 * Source maps are written beside the chunks but not linked from them
 * ('hidden'), so the JavaScript is the code a student runs and a CPU profile
 * can still be read back to source names (studentRuntimePerformance.mjs).
 * OUT_DIR defaults to dist-harness/ (git-ignored). SOURCEMAP=off writes none:
 * the build then peaks at 1.2 GB of memory instead of over 1.5 GB (for a
 * probe that reads no profile, on a small machine). MINIFY=off with it keeps
 * every function's own name, so a CPU profile can be read without the maps.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import harness from './vite.config.mjs';
import { joinFirstLoad } from '../../../scripts/lib/firstLoadChunks.mjs';
import { preloadOnlyWhatIsMissing } from '../../../scripts/lib/modulePreload.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
// As vite.config.js: each import()'s preload list names only the files not
// already loaded when it runs (scripts/lib/modulePreload.mjs).
const preload = preloadOnlyWhatIsMissing();
// And its first load is joined (scripts/lib/firstLoadChunks.mjs), but for one
// file, `start`: here it would hold the stand-in for Firestore, which waits, as
// it loads, for the lesson a page asks for (`?questions=`). That lesson would
// import the file that waits for it: neither ends, and the page stays blank
// without an error. No module of the app waits as it loads.
const firstLoad = joinFirstLoad();
const [joined] = firstLoad.codeSplitting.groups;
const groups = [{ name: (id) => (joined.name(id) === 'start' ? null : joined.name(id)) }];

export default defineConfig({
  ...harness,
  // Production mode even when a caller's shell sets NODE_ENV for its tools.
  mode: 'production',
  plugins: [...harness.plugins, preload.plugin, firstLoad.plugin],
  resolve: { ...harness.resolve, dedupe: ['mathjs'] },
  build: {
    outDir: path.resolve(root, process.env.OUT_DIR || 'dist-harness'),
    emptyOutDir: true,
    sourcemap: process.env.SOURCEMAP === 'off' ? false : 'hidden',
    ...(process.env.MINIFY === 'off' ? { minify: false } : {}),
    modulePreload: { resolveDependencies: preload.resolveDependencies },
    rollupOptions: {
      input: { harness: path.join(here, 'index.html') },
      output: { codeSplitting: { ...firstLoad.codeSplitting, groups } },
    },
  },
});
