// The demo school, built, with the switches named in ON turned on (GRAB_THE_GRAPH,PLANE_SPACE,NEW_COURSES,PATH_DATA_DISPLAYS,NEW_STUDENT_VIEW).
//   TREE=<assembled checkout> ON=<names or all or none> OUT_DIR=<folder> npx vite build --config <this file>
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const tree = path.resolve(process.env.TREE);
const load = (file) => import(pathToFileURL(path.join(tree, file)).href);
const { default: base } = await load('tests/browser/teacherWorkflow/vite.production.config.mjs');
export const SWITCHES = ['GRAB_THE_GRAPH', 'PLANE_SPACE', 'NEW_COURSES', 'PATH_DATA_DISPLAYS', 'NEW_STUDENT_VIEW'];
const on = process.env.ON === 'all' ? SWITCHES : String(process.env.ON || '').split(',').filter((name) => name && name !== 'none');
const unknown = on.filter((name) => !SWITCHES.includes(name));
if (unknown.length) throw new Error(`no such switch: ${unknown}`);
// Asked for only when it is used: plain main does not have it.
const { STUDENT_HOME_ON_DEMAND } = on.includes('NEW_STUDENT_VIEW') ? await load('scripts/lib/studentHomeOnDemand.mjs') : {};
console.log(`switches on: ${on.join(', ') || 'none'}`);
export default {
  ...base,
  root: tree,
  define: { ...base.define, ...Object.fromEntries(SWITCHES.map((name) => [`globalThis.__${name}__`, String(on.includes(name))])) },
  resolve: { ...base.resolve, alias: [...base.resolve.alias, ...(on.includes('NEW_STUDENT_VIEW') ? [STUDENT_HOME_ON_DEMAND] : [])] },
};
