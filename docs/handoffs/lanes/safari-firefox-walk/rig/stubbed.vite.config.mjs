// The repository's own stubbed harness server, as CI starts it on 5199 for the accessibility jobs: the secure exam, Test Cycle,
// Live Challenge and rewards services answered by its stubs. The rig's 5199 is the PLAIN server, so this one is on 5197.
import { pathToFileURL } from 'node:url';
import { tree, work } from './where.mjs';
const { default: stubbed } = await import(pathToFileURL(`${tree}/tests/browser/emulator/vite.config.mjs`).href);
export default { ...stubbed, cacheDir: `${work}/.vite-stubbed`, server: { host: '127.0.0.1', port: 5197, strictPort: true, fs: { strict: false } /* a linked node_modules, as the plain server */ } };
