// The repository's demo-school dev server (port 5188), for its drivers. strict: false, or a linked node_modules has its fonts refused (403).
import { pathToFileURL } from 'node:url';
import { tree, work } from './where.mjs';
const { default: base } = await import(pathToFileURL(`${tree}/tests/browser/teacherWorkflow/vite.config.mjs`).href);
export default { ...base, root: tree, cacheDir: `${work}/.vite-school-dev`, server: { ...base.server, fs: { strict: false } } };
