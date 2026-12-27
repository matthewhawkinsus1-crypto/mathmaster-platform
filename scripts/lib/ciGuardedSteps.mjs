// WHICH STEPS THE LOCAL RUNNER CANNOT RUN AS GITHUB RUNS THEM.
//
// scripts/run-ci-plan-locally.mjs is an entry under scripts/, so it installs the operator load guard
// (scripts/lib/operatorLoadGuard.mjs) first, and the guard follows it into every process it starts, through
// NODE_OPTIONS. GitHub's runner has no guard. So a step whose processes load Google's client packages from a file the
// guard judges in full (a file run plainly by node, or by node --test but not named *.test.mjs: the guard's test mode
// is only for tests/**/*.test.mjs under node --test) is refused here and passes in CI: `npm run test:rules` and the
// two-district rehearsal (2026-12-19). The guard stays as it is. The runner asks it, before it starts a step, what
// it would refuse, and does not start such a step: it is NOT RUN HERE, never passed.
//
// The question is the guard's own, read only: staticGraphRefusal, over each file's static imports, judged as the
// guard would judge it as that process's entry. A load the static imports do not show (a require made at run time)
// is not foreseen: such a step is started, and its refusal is a failure, red, never a green CI would not give.
// Nor is an import() made at run time: the one kind that needs it, a real-rules browser journey loading the callables'
// host, is named in LOADS_AT_RUN_TIME and judged with the file.

import fs from 'node:fs';
import path from 'node:path';

import { staticGraphRefusal } from './operatorLoadGuard.mjs';

/** Shell words and the operators between commands, quotes honoured (a quoted string is one word, unquoted). */
export const shellCommands = (text) => {
  const commands = [[]];
  let word = null;
  const end = () => { if (word !== null) commands.at(-1).push(word); word = null; };
  for (let at = 0; at < text.length; at += 1) {
    const char = text[at];
    if (char === "'" || char === '"') {
      const close = text.indexOf(char, at + 1);
      const stop = close < 0 ? text.length : close;
      word = (word ?? '') + text.slice(at + 1, stop);
      at = stop;
      continue;
    }
    if (char === '\\' && at + 1 < text.length) { word = (word ?? '') + text[at + 1]; at += 1; continue; }
    if (/\s/.test(char) && char !== '\n') { end(); continue; }
    if (char === '\n' || char === ';' || char === '&' || char === '|') {
      end();
      if (commands.at(-1).length) commands.push([]);
      continue;
    }
    if (char === '#' && word === null) {
      while (at < text.length && text[at] !== '\n') at += 1;
      at -= 1;
      continue;
    }
    word = (word ?? '') + char;
  }
  end();
  return commands.filter((command) => command.length);
};

// node's options that take the next word as their value.
const NODE_VALUE_OPTIONS = new Set(['--import', '--require', '-r', '--loader', '--experimental-loader', '--test-name-pattern',
  '--test-skip-pattern', '--test-reporter', '--test-reporter-destination', '--test-concurrency', '--test-shard', '--input-type',
  '--env-file', '--conditions', '-C', '--test-timeout']);

const expand = (pattern, repoRoot) => (/[*?[]/.test(pattern)
  ? fs.globSync(pattern, { cwd: repoRoot }).map((file) => String(file).split(path.sep).join('/')).sort()
  : [pattern]);

/**
 * The node processes a step's command starts: { files, test, emulator } for each `node` command, following
 * `npm run <script>` into package.json and `firebase emulators:exec … "<command>"` into its command. `files` are
 * the files node runs (the program, or under --test every file named); `node -e` runs none.
 */
export const nodeProcessesOf = (command, { scripts = {}, repoRoot = process.cwd(), emulator = false, seen = new Set() } = {}) => shellCommands(command)
  .flatMap((words) => {
    const [program, ...rest] = words;
    if (program === 'npm' && rest[0] === 'run' && rest[1] && !seen.has(rest[1]) && typeof scripts[rest[1]] === 'string') {
      return nodeProcessesOf(scripts[rest[1]], { scripts, repoRoot, emulator, seen: new Set([...seen, rest[1]]) });
    }
    if (program === 'firebase' && rest[0] === 'emulators:exec') {
      const options = rest.slice(1);
      const inner = options.filter((word, at) => !word.startsWith('-') && !(at > 0 && options[at - 1].startsWith('--') && !options[at - 1].includes('='))).at(-1);
      return inner ? nodeProcessesOf(inner, { scripts, repoRoot, emulator: true, seen }) : [];
    }
    if (program !== 'node') return [];
    let test = false;
    const positional = [];
    for (let at = 0; at < rest.length; at += 1) {
      const word = rest[at];
      if (word === '-e' || word === '--eval' || word === '-p' || word === '--print') return [];
      if (word === '--test') { test = true; continue; }
      if (NODE_VALUE_OPTIONS.has(word)) { at += 1; continue; }
      if (word.startsWith('-')) continue;
      positional.push(word);
      if (!test) break; // a program: the words after it are its own arguments
    }
    const files = (test ? positional : positional.slice(0, 1)).flatMap((pattern) => expand(pattern, repoRoot));
    return files.length ? [{ files, test, emulator }] : [];
  });

/** What a file loads with import() at run time, which its static imports do not show. */
const LOADS_AT_RUN_TIME = Object.freeze([{ files: /^tests\/browser\/realRules\/[^/]+Journey\.mjs$/, loads: 'tests/integration/callableBoundaries/callableHost.mjs' }]);

/** A test node --test runs in the guard's test mode, as everything runs in CI; nothing else does. */
const inTestMode = (file, test) => test && /^tests\/.*\.test\.mjs$/.test(file);

/**
 * What the guard would refuse if this runner started the step, from the files' static imports: null, or
 * { file, refusal }. A file under scripts/ installs the guard itself, in CI as here: not this runner's doing.
 */
export const guardRefusalOf = (command, { scripts = {}, repoRoot = process.cwd(), environment = process.env } = {}) => {
  for (const { files, test, emulator } of nodeProcessesOf(command, { scripts, repoRoot })) {
    for (const file of files) {
      const relative = path.relative(repoRoot, path.resolve(repoRoot, file)).split(path.sep).join('/');
      if (relative.startsWith('scripts/') || relative.startsWith('..') || inTestMode(relative, test)) continue;
      const env = emulator ? { ...environment, FIRESTORE_EMULATOR_HOST: environment.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080' } : environment;
      const loadedLater = LOADS_AT_RUN_TIME.filter((entry) => entry.files.test(relative)).map((entry) => entry.loads);
      for (const judged of [relative, ...loadedLater]) {
        const refusal = staticGraphRefusal(path.join(repoRoot, judged), judged, env, false);
        if (refusal) return { file: judged, refusal };
      }
    }
  }
  return null;
};

/** The line the runner prints for such a step: what to run instead, as CI runs it. */
export const notRunHereLine = (command) => {
  const script = shellCommands(command).map((words) => (words[0] === 'npm' && words[1] === 'run' ? words[2] : null)).find(Boolean);
  const instead = script ? `npm run ${script}` : command.split('\n').map((line) => line.trim()).find((line) => line && !line.startsWith('#'));
  return `NOT RUN HERE (the operator load guard follows this runner into its children): run \`${instead}\` directly.`;
};
