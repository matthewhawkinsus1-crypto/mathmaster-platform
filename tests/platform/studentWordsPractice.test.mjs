// American spelling on every screen: "practice", "practicing", "practiced" (the owner: the student's screens on
// 29 December 2026, the teacher's and author's four sentences on 30 December).
//
// Every string, template and line of JSX text under src/ and functions/ is read from the parsed code, so a comment or a
// name in the code is not counted. What is left with an "s" is listed: two keys nobody sees.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { parseSync } from 'vite';

const root = new URL('../../', import.meta.url);
const filesUnder = (dir) => readdirSync(new URL(`${dir}/`, root), { withFileTypes: true }).flatMap((entry) => {
  if (entry.name === 'node_modules') return [];
  const at = `${dir}/${entry.name}`;
  if (entry.isDirectory()) return filesUnder(at);
  return /\.(?:js|jsx|mjs|cjs|json|html)$/.test(entry.name) ? [at] : [];
});
const BRITISH = /practis(?:e|ing)/i;

/** The strings and JSX text of one source that spell it with an "s". */
const spelledWithS = (file, text) => {
  if (!BRITISH.test(text)) return [];
  if (!/\.(?:js|jsx|mjs|cjs)$/.test(file)) return [text.match(BRITISH)[0]];
  const { program, errors } = parseSync('source.jsx', text, { sourceType: 'unambiguous' });
  assert.deepEqual(errors, [], file);
  const found = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (['Literal', 'TemplateElement', 'JSXText'].includes(node.type)) {
      const words = text.slice(node.start, node.end);
      if (BRITISH.test(words)) found.push(words);
      return;
    }
    Object.values(node).forEach(walk);
  };
  walk(program);
  return found;
};

test('no screen spells practice with an "s"', () => {
  const left = ['src', 'functions'].flatMap(filesUnder).flatMap((file) => spelledWithS(file, readFileSync(new URL(file, root), 'utf8')).map(() => file)).sort();
  assert.deepEqual(left, [
    'src/platform/ccmr/domainReadiness.js', // a key: 'ready_not_practised'
    'src/platform/mastery/progressPresentation.js', // a key: 'practised'
    'src/platform/mastery/progressPresentation.js', // the same key
  ]);
});

test('the finder reads strings, templates and JSX text, and passes over comments and names', () => {
  const source = "// practise\nconst practise = 1; const a = 'Practise it'; const b = `x ${practise} practising`; const c = <p>practised</p>; const d = 'practice';";
  assert.deepEqual(spelledWithS('x.jsx', source), ["'Practise it'", ' practising', 'practised']);
});
