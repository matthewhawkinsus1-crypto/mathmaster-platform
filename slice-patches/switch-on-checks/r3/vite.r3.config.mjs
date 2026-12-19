// R3 check build: the production pipeline (as tests/browser/harnessProduction.config.mjs and
// vite.config.js) with the district switch defined by R3_SWITCH, and ONLY src/firebaseApp.js
// (the live project's config) swapped for a demo-project/emulator app. src/firebase.js is real.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
const here = path.dirname(fileURLToPath(import.meta.url));
const wt = path.resolve(here, '../wt-r3');
const { swapModules } = await import(path.join(wt, 'tests/browser/emulator/swapModules.mjs'));
const { QUERIES_ASK_BY_DISTRICT } = await import(path.join(wt, 'src/platform/district/browserCarriesDistrict.js'));
const { COURSE_CALCULATOR_RULE } = await import(path.join(wt, 'src/platform/policies/courseCalculatorSwitch.js'));
const on = process.env.R3_SWITCH === 'true';
export default defineConfig({
  root: path.join(here, 'page'),
  logLevel: 'warn',
  plugins: [swapModules('r3-swap', [[path.join(wt, 'src/firebaseApp.js'), path.join(here, 'firebaseAppEmulator.js')]]), react()],
  define: {
    'globalThis.__BROWSER_CARRIES_DISTRICT__': JSON.stringify(on),
    'globalThis.__QUERIES_ASK_BY_DISTRICT__': JSON.stringify(QUERIES_ASK_BY_DISTRICT),
    'globalThis.__COURSE_CALCULATOR_RULE__': JSON.stringify(COURSE_CALCULATOR_RULE),
  },
  resolve: {
    dedupe: ['mathjs'],
    alias: [{ find: /^re2js$/, replacement: path.join(wt, 'src/platform/runtime/re2jsNotBundled.js') }],
  },
  build: { outDir: path.join(here, on ? 'dist-on' : 'dist-off'), emptyOutDir: true },
});
