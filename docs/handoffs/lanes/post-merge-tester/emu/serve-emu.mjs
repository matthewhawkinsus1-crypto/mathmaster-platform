// The real app of a checkout, pointed at the emulators.  node serve-emu.mjs <checkout> <port>
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { fileURLToPath } from 'node:url';

const [checkout, port] = process.argv.slice(2);
// The live Path runtime: without this a development server answers My Math Path from its own sandbox.
process.env.VITE_MATHMASTER_EXECUTION_MODE = 'firebaseProduction';
const root = path.resolve(checkout);
const here = path.dirname(fileURLToPath(import.meta.url));
const load = (file) => import(pathToFileURL(path.join(root, file)).href);
const { createServer, mergeConfig, loadConfigFromFile } = await load('node_modules/vite/dist/node/index.js');
const { swapModules } = await load('tests/browser/emulator/swapModules.mjs');
const stand = path.join(here, 'firebase-emu.js');
const base = (await loadConfigFromFile({ command: 'serve', mode: 'development' }, path.join(root, 'vite.config.js'), root)).config;
const server = await createServer(mergeConfig(base, {
  root, configFile: false,
  cacheDir: path.join(root, 'node_modules/.vite-walk-emu'),
  plugins: [swapModules('walk-emulator', [[path.join(root, 'src/firebase.js'), stand], [path.join(root, 'src/firebaseApp.js'), stand]])],
  server: { host: '127.0.0.1', port: Number(port), strictPort: true, fs: { allow: [root, here] } },
  resolve: { alias: [{ find: '@walk-carry', replacement: path.join(root, 'src/platform/district/browserCarriesDistrict.js') }, ...['app', 'auth', 'firestore', 'functions'].map((name) => ({ find: new RegExp(`^firebase/${name}$`), replacement: path.join(root, `node_modules/firebase/${name}/dist/esm/index.esm.js`) }))] },
}));
await server.listen();
console.log(`emulator app on http://127.0.0.1:${port}`);
