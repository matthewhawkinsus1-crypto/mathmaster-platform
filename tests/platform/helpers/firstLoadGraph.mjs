/*
 * THE STUDENT'S FIRST LOAD AS A MODULE GRAPH, FOR SOURCE CONTRACTS.
 *
 * The walk tests/platform/initialBundleBoundary.test.mjs does (static
 * `import … from` and `export … from`, never `import()`), from main.jsx and
 * then App.jsx, which AppShell loads the moment an account is signed in.
 * `firstLoadGraph()` maps every module reached to the module that reached it;
 * `chainTo` prints that path, for a failure message.
 *
 * `signInGraph()` is main.jsx's walk alone: what the sign-in screen loads
 * (scripts/lib/firstLoadBudget.mjs's signIn path), before App. A package is a
 * node per entry point there (`pkg:firebase/auth`, `pkg:firebase/firestore`),
 * since one package can be half on the path; `firstLoadGraph()` keeps one
 * node per package (`pkg:firebase`).
 *
 * `teacherFirstLoadGraph()` is a teacher's: the student's, then the walk from
 * each module a teacher's Home asks for (the budget's teacherHome path,
 * TEACHER_HOME_KEYS: the teacher kit, the workspace, the sidebar, Home and the
 * class bar), as the budget measures it.
 *
 * `newViewFirstLoadGraph()` is a student's in a build with NEW_STUDENT_VIEW on
 * (the budget's NEW_STUDENT_HOME_KEYS), with that build's import swaps made
 * (scripts/lib/studentHomeOnDemand.mjs).
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEW_STUDENT_HOME_KEYS, TEACHER_HOME_KEYS } from '../../../scripts/lib/firstLoadBudget.mjs';
import { NEW_STUDENT_VIEW_ON_DEMAND } from '../../../scripts/lib/studentHomeOnDemand.mjs';

export const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const EXTENSIONS = ['', '.js', '.jsx', '.mjs', '/index.js', '/index.jsx'];

const resolveSpecifier = (from, specifier, { entryPoints = false, swaps = [] } = {}) => {
  const swap = swaps.find(({ find }) => find.test(specifier));
  if (swap) return swap.replacement;
  if (!specifier.startsWith('.')) {
    if (entryPoints) return `pkg:${specifier}`;
    const parts = specifier.split('/');
    return `pkg:${specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]}`;
  }
  const base = path.resolve(path.dirname(from), specifier);
  for (const extension of EXTENSIONS) {
    const candidate = `${base}${extension}`;
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
};

const staticImports = (file) => {
  const code = readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  return [...code.matchAll(/(?:^|\n)\s*(?:import|export)\s+(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]/g)].map((match) => match[1]);
};

export const staticGraph = (entry, options = {}) => {
  const parent = new Map([[entry, null]]);
  const queue = [entry];
  while (queue.length) {
    const file = queue.shift();
    if (file.startsWith('pkg:') || !/\.(m?jsx?)$/.test(file)) continue;
    for (const specifier of staticImports(file)) {
      const resolved = resolveSpecifier(file, specifier, options);
      if (resolved && !parent.has(resolved)) {
        parent.set(resolved, file);
        queue.push(resolved);
      }
    }
  }
  return parent;
};

export const firstLoadGraph = () => {
  const graph = new Map(staticGraph(path.join(repo, 'src/main.jsx')));
  for (const [file, parent] of staticGraph(path.join(repo, 'src/App.jsx'))) {
    if (!graph.has(file)) graph.set(file, parent ?? path.join(repo, 'src/app/shell/AppShell.jsx'));
  }
  return graph;
};

export const newViewFirstLoadGraph = () => {
  const graph = new Map();
  for (const entry of ['src/main.jsx', 'src/App.jsx', ...NEW_STUDENT_HOME_KEYS]) {
    for (const [file, parent] of staticGraph(path.join(repo, entry), { swaps: NEW_STUDENT_VIEW_ON_DEMAND })) if (!graph.has(file)) graph.set(file, parent);
  }
  return graph;
};

export const signInGraph = () => staticGraph(path.join(repo, 'src/main.jsx'), { entryPoints: true });

export const teacherFirstLoadGraph = () => {
  const graph = firstLoadGraph();
  for (const key of TEACHER_HOME_KEYS) {
    // App loads the kit (app/teacher/teacherKitLoader.js); the workspace and
    // its screens come from app/lazyScreens.js.
    const loader = path.join(repo, key.endsWith('teacherKit.js') ? 'src/app/teacher/teacherKitLoader.js' : 'src/app/lazyScreens.js');
    for (const [file, parent] of staticGraph(path.join(repo, key))) {
      if (!graph.has(file)) graph.set(file, parent ?? loader);
    }
  }
  return graph;
};

/** What App.jsx reaches statically: the chunks loading App brings, and its prefetch fetches. */
export const appGraph = () => staticGraph(path.join(repo, 'src/App.jsx'), { entryPoints: true });

export const chainTo = (graph, target) => {
  const chain = [];
  for (let node = target; node; node = graph.get(node)) chain.unshift(node.startsWith('pkg:') ? node : path.relative(repo, node));
  return chain.join(' -> ');
};
