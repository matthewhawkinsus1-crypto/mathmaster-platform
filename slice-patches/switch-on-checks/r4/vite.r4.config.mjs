// R4 check build: the production pipeline with the two district switches set by R4_QUERIES
// (BROWSER_CARRIES_DISTRICT is true in both builds), src/firebaseApp.js swapped for a demo/emulator app,
// and 'firebase/firestore' observed through firestoreRecorder.js. Everything else in src/ is real.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
const here = path.dirname(fileURLToPath(import.meta.url));
const wt = path.resolve(here, '../wt-r4');
const { swapModules } = await import(path.join(wt, 'tests/browser/emulator/swapModules.mjs'));
const { COURSE_CALCULATOR_RULE } = await import(path.join(wt, 'src/platform/policies/courseCalculatorSwitch.js'));
const queries = process.env.R4_QUERIES === 'true';
const recorder = path.join(here, 'firestoreRecorder.js');
const observeFirestore = {
  name: 'r4-observe-firestore', enforce: 'pre',
  resolveId(source, importer) { return source === 'firebase/firestore' && importer && path.resolve(importer) !== recorder ? recorder : null; },
};
export default defineConfig({
  root: path.join(here, 'page'),
  logLevel: 'warn',
  plugins: [observeFirestore, swapModules('r4-swap', [[path.join(wt, 'src/firebaseApp.js'), path.join(here, 'firebaseAppEmulator.js')]]), react()],
  define: {
    'globalThis.__BROWSER_CARRIES_DISTRICT__': 'true',
    'globalThis.__QUERIES_ASK_BY_DISTRICT__': JSON.stringify(queries),
    'globalThis.__COURSE_CALCULATOR_RULE__': JSON.stringify(COURSE_CALCULATOR_RULE),
  },
  resolve: {
    dedupe: ['mathjs'],
    alias: [{ find: /^re2js$/, replacement: path.join(wt, 'src/platform/runtime/re2jsNotBundled.js') }],
  },
  build: { outDir: path.join(here, queries ? 'dist-r4' : 'dist-r3'), emptyOutDir: true },
});
