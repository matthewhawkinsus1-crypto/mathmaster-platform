// The real app (index.html) with its two Firebase modules swapped for the emulators.
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../../../../..');
const { swapModules } = await import(`${root}/tests/browser/emulator/swapModules.mjs`);
const base = (await import(`${root}/vite.config.js`)).default();
const sdk = ['app', 'auth', 'firestore', 'functions', 'storage', 'database'];
export default {
  ...base,
  root,
  cacheDir: `${root}/node_modules/.vite-local-rig`,
  plugins: [swapModules('local-rig', [[`${root}/src/firebase.js`, `${import.meta.dirname}/firebase.js`], [`${root}/src/firebaseApp.js`, `${import.meta.dirname}/firebaseApp.js`]]), ...base.plugins],
  resolve: { ...base.resolve, alias: [...base.resolve.alias, ...sdk.map((name) => ({ find: new RegExp(`^firebase/${name}$`), replacement: `${root}/node_modules/firebase/${name}/dist/esm/index.esm.js` }))] },
  optimizeDeps: { entries: ['index.html'] },
  server: { host: '127.0.0.1', port: 5299, strictPort: true, fs: { strict: false }, hmr: false, watch: null },
};
