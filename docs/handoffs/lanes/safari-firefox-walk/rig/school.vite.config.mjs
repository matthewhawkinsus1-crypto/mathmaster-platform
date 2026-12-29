// The demo school (fake Firebase modules), built the way production is built.
import { pathToFileURL } from 'node:url';
import { schoolTree, work } from './where.mjs';
const { default: base } = await import(pathToFileURL(`${schoolTree}/tests/browser/teacherWorkflow/vite.production.config.mjs`).href);
export default { ...base, root: schoolTree, cacheDir: `${work}/.vite-school`, build: { ...base.build, outDir: `${work}/school`, sourcemap: false } };
