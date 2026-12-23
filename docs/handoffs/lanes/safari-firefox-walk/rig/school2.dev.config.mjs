// The second demo-school server CI starts for assignmentChromeJourneys (port 5189).
import { pathToFileURL } from 'node:url';
import { tree, work } from './where.mjs';
const { default: base } = await import(pathToFileURL(`${tree}/tests/browser/accessibilityAppHarness.vite.config.mjs`).href);
const config = typeof base === 'function' ? await base({ command: 'serve', mode: 'development' }) : base;
export default { ...config, root: tree, cacheDir: `${work}/.vite-school2`, server: { ...config.server, host: '127.0.0.1', port: 5189, strictPort: true, fs: { strict: false } } };
