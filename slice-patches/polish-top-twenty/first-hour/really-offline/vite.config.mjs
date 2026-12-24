import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)); const tree = process.env.RIG_TREE; const from = createRequire(path.join(tree, 'package.json'));
const react = (await import(pathToFileURL(from.resolve('@vitejs/plugin-react')).href)).default;
export default {
  root: here, configFile: false, cacheDir: path.join(process.env.RIG_WORK, 'vite-really-offline'), plugins: [react()],
  resolve: { alias: [
    { find: /^(?:\.\.?\/)+firebase(?:App)?(?:\.js)?$/, replacement: path.join(here, 'firebase.js') },
    { find: '@app', replacement: tree },
    ...['react', 'react-dom', 'firebase'].map((name) => ({ find: new RegExp(`^${name}(/.*)?$`), replacement: `${path.join(tree, 'node_modules', name)}$1` })),
  ], dedupe: ['react', 'react-dom'] },
  server: { host: '127.0.0.1', port: 5377, strictPort: true, fs: { strict: false }, hmr: false },
};
