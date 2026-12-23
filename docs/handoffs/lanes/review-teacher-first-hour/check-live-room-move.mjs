// PROOF THAT live-room-off-the-students-download.patch ONLY MOVES CODE.
//
//   node check-live-room-move.mjs <checkout of main> <checkout with the patch> [--no-build]
//
// Both checkouts need node_modules. Writes only to a temporary folder. Exits 1 on any failure.
//   1. Every moved piece has the same text before and after, and every name it uses is the same thing.
//   2. What stayed in each file is unchanged, but for the import lines and two added "export" words.
//   3. Every file that imported a moved name still does, from the new place, and none from the old.
//   4. The student's first load holds none of the moved text; main's does (so the check can fail).
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [before, after] = process.argv.slice(2, 4).map((dir) => path.resolve(dir));
const OLD = 'src/livePresence.js';
const NEW = 'src/platform/teacher/assignmentProgress.js';
const MOVED = ['PACE_QUESTION_GAP', 'ACCURACY_GAP_POINTS', 'MIN_ANSWERED_FOR_ACCURACY', 'CLASSWIDE_QUIET_SHARE', 'STUCK_ATTEMPTS',
  'countQuestionStates', 'median', 'mean', 'classifyLiveStudent', 'formatMinutes', 'describeLiveStudent', 'summarizeLiveClass'];
const NOW_EXPORTED = ['toMillis', 'clampInt'];
// Text only the moved code draws, which survives minifying.
const MARKS = ['Stuck on Q', 'Behind — ', 'Asked for help', 'Recently active · Q'];

const { parseAst } = await import(pathToFileURL(`${after}/node_modules/vite/dist/node/index.js`));
let failed = 0;
const check = (ok, what, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${detail ? `: ${detail}` : ''}`); if (!ok) failed += 1; };
const read = (root, file) => readFileSync(path.join(root, file), 'utf8');

// A file's top level: each declared name with its own text, and where each import comes from.
const topLevel = (root, file) => {
  const source = read(root, file);
  const names = new Map();
  const imports = new Map();
  for (const node of parseAst(source).body) {
    if (node.type === 'ImportDeclaration') {
      const from = path.normalize(path.join(path.dirname(file), node.source.value)).replace(/(\.js)?$/, '.js');
      node.specifiers.forEach((one) => imports.set(one.local.name, `${from}#${one.imported?.name ?? one.type}`));
      continue;
    }
    const declared = node.declaration || node;
    const ids = declared.declarations?.map((one) => one.id.name) || [declared.id?.name || `(statement at ${node.start})`];
    const text = source.slice(node.start, node.end);
    ids.forEach((id) => names.set(id, { text, bare: text.replace(/^export\s+/, ''), exported: node.type.startsWith('Export'), node: declared }));
  }
  return { names, imports };
};
const identifiersIn = (node, found = new Set()) => {
  if (!node || typeof node !== 'object') return found;
  if (node.type === 'Identifier') found.add(node.name);
  Object.entries(node).forEach(([key, value]) => {
    // A property's own name (row.flags, { flags: … }) is not a reference; a shorthand's value is.
    const nameOnly = !node.computed && ((node.type === 'MemberExpression' && key === 'property') || (node.type === 'Property' && key === 'key'));
    if (!nameOnly && value && typeof value === 'object') identifiersIn(value, found);
  });
  return found;
};

const was = topLevel(before, OLD);
const stays = topLevel(after, OLD);
const host = topLevel(before, NEW);
const now = topLevel(after, NEW);

// 1.
for (const name of MOVED) {
  const a = was.names.get(name); const b = now.names.get(name);
  check(Boolean(a && b) && a.text === b.text && !stays.names.has(name) && !host.names.has(name), `${name} moved, same text`, a && b ? `${a.text.length} characters` : 'missing');
}
const meaning = (file, scope, name) => (scope.names.has(name) ? `${MOVED.includes(name) ? 'moved' : file}#${name}` : scope.imports.get(name));
const used = new Set(MOVED.flatMap((name) => [...identifiersIn(was.names.get(name)?.node)]));
const strays = [...used].map((name) => [name, meaning(OLD, was, name), meaning(NEW, now, name)]).filter(([, a, b]) => a !== b);
check(strays.length === 0, 'every name the moved code uses is the same thing', strays.map((row) => row.join(' / ')).join('; '));

// 2.
const same = (label, a, b, { less = [], more = [], exported = [] } = {}) => {
  const left = [...a.names].filter(([name]) => !less.includes(name)); const right = new Map([...b.names].filter(([name]) => !more.includes(name)));
  const wrong = left.filter(([name, one]) => { const two = right.get(name); return !two || (exported.includes(name) ? one.bare !== two.bare || !two.exported : one.text !== two.text); }).map(([name]) => name);
  check(wrong.length === 0 && right.size === left.length, `${label}: the ${left.length} pieces that stayed are unchanged`, wrong.join(', '));
};
same(OLD, was, stays, { less: MOVED, exported: NOW_EXPORTED });
same(NEW, host, now, { more: MOVED });

// 3.
const files = (root, dir = '') => readdirSync(path.join(root, dir)).flatMap((name) => {
  const file = path.join(dir, name);
  if (['node_modules', 'dist', '.git', 'artifacts', 'docs', 'slice-patches'].includes(name) || name.startsWith('dist')) return [];
  return statSync(path.join(root, file)).isDirectory() ? files(root, file) : /\.(m?js|jsx|cjs)$/.test(name) ? [file] : [];
});
const PUBLIC = MOVED.filter((name) => was.names.get(name)?.exported);
const importers = (root, target) => {
  const found = new Map(); const wild = [];
  for (const file of files(root)) {
    const source = read(root, file); const base = path.basename(target, '.js');
    if (!source.includes(base)) continue;
    for (const match of source.matchAll(new RegExp(`(import|export)\\s*(\\*[^{;]*|\\{[^}]*\\})\\s*from\\s*['"][^'"]*/${base}(\\.js)?['"]`, 'g'))) {
      if (match[2].startsWith('*')) wild.push(file);
      const names = PUBLIC.filter((name) => new RegExp(`\\b${name}\\b`).test(match[2]));
      if (names.length) found.set(file, [...(found.get(file) || []), ...names].sort());
    }
    for (const match of source.matchAll(new RegExp(`\\{([^}]*)\\}\\s*=\\s*await import\\(['"][^'"]*/${base}(\\.js)?['"]\\)`, 'g'))) {
      const names = PUBLIC.filter((name) => new RegExp(`\\b${name}\\b`).test(match[1]));
      if (names.length) found.set(file, [...(found.get(file) || []), ...names].sort());
    }
  }
  return { found, wild };
};
const callersWere = importers(before, OLD); const callersAre = importers(after, NEW); const leftBehind = importers(after, OLD);
const lost = [...callersWere.found].filter(([file, names]) => file !== NEW && String(callersAre.found.get(file)) !== String(names)).map(([file]) => file);
check(callersWere.found.size > 0 && lost.length === 0, `the ${callersWere.found.size} files that import a moved name take the same names from the new place`, lost.join(', ') || [...callersWere.found.keys()].map((file) => path.basename(file)).join(', '));
check(leftBehind.found.size === 0 && leftBehind.wild.length === 0, 'no file takes a moved name, or everything, from the old place', [...leftBehind.found.keys(), ...leftBehind.wild].join(', '));

// 4.
if (!process.argv.includes('--no-build')) {
  const { criticalPaths } = await import(pathToFileURL(`${after}/scripts/lib/firstLoadBudget.mjs`));
  const load = (root) => {
    const out = mkdtempSync(path.join(tmpdir(), 'live-room-'));
    const built = spawnSync('npx', ['vite', 'build', '--outDir', out, '--emptyOutDir'], { cwd: root, encoding: 'utf8' });
    if (built.status) throw new Error(`the build failed in ${root}: ${built.stderr.slice(-400)}`);
    const paths = criticalPaths(JSON.parse(readFileSync(`${out}/.vite/manifest.json`, 'utf8')));
    const holds = (key) => { const text = paths[key].map((file) => readFileSync(path.join(out, file), 'utf8')).join('\n'); return MARKS.filter((mark) => text.includes(mark)); };
    const result = { student: holds('studentHome'), teacher: holds('teacherHome') };
    rmSync(out, { recursive: true });
    return result;
  };
  const main = load(before); const patched = load(after);
  check(main.student.length === MARKS.length, 'control: on main, the student\'s first load holds the live room\'s text', main.student.join(' | '));
  check(patched.student.length === 0, 'with the patch, the student\'s first load holds none of it', patched.student.join(' | '));
  check(patched.teacher.length === MARKS.length, 'and the teacher\'s first load holds all of it', patched.teacher.join(' | '));
}
console.log(failed ? `\n${failed} FAILED` : '\nAll checks passed.');
process.exit(failed ? 1 : 0);
