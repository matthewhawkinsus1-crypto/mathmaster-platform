/*
 * WHAT A TOOL ASKS OF ITS QUESTION AND DOES NOT FIND.
 *
 * The real tools and graders, loaded in the test's own Vite server with three
 * changes to their source as it loads:
 *
 *   - an object made by spreading the question (`{ ...question, mode }`) keeps
 *     being watched, as the question itself is;
 *   - one made over defaults (`{ ...EXAMPLE, ...question.function }`) records
 *     each field the default filled in, which nothing would ask for again;
 *   - an expression with a default (`spec.base ?? 2`) says, before it runs,
 *     which file and line it is on and what it is.
 *
 * The question is then handed over behind a Proxy. Every field a tool asks
 * for that is not there is recorded: its path (`function.base`,
 * `factors[].root`) and, when it was asked with a default, that expression.
 * Reading text for `?? 2` instead would miss a default taken two calls away,
 * and could not say which field of the question it stands in for.
 */
import { parseAst } from 'vite';

const PATH = Symbol('path');
globalThis.__QUESTION_READS__ ??= { reads: null, site: null };
const state = globalThis.__QUESTION_READS__;
// Asked of any object by React, promises and JSON, not by a tool.
const NOT_FIELDS = new Set(['toJSON', 'then', '$$typeof', 'nodeType', 'constructor', 'toString', 'valueOf', 'length', 'ref', '_owner', 'prototype', 'displayName', 'defaultProps', 'asymmetricMatch', 'nodeName', 'tagName', 'inspect']);

const note = (path, name) => {
  if (!state.reads || typeof name !== 'string' || NOT_FIELDS.has(name) || name.startsWith('@@') || /^\d+$/.test(name)) return;
  const at = path ? `${path}.${name}` : name;
  const entry = state.reads.get(at) || new Set();
  if (state.site && new RegExp(`\\b${name.replace('$', '\\$')}\\b`).test(state.site.text)) entry.add(`${state.site.at} | ${state.site.text}`);
  state.reads.set(at, entry);
};

const isPlain = (value) => value && typeof value === 'object' && [Object.prototype, Array.prototype, null].includes(Object.getPrototypeOf(value));
const watch = (value, path) => {
  if (!isPlain(value)) return value;
  const list = Array.isArray(value);
  const own = list ? [] : {};
  for (const [name, inner] of Object.entries(value)) own[name] = inner?.[PATH] === undefined ? watch(inner, list ? `${path}[]` : `${path ? `${path}.` : ''}${name}`) : inner;
  if (!list) own[PATH] = path;
  return new Proxy(own, {
    get(target, name, receiver) {
      const found = Reflect.get(target, name, receiver);
      if ((found === undefined || found === null) && !list) note(path, name);
      return found;
    },
    has(target, name) {
      if (!Reflect.has(target, name) && !list) note(path, name);
      return Reflect.has(target, name);
    },
  });
};
state.keep = (made) => {
  const path = made?.[PATH];
  if (path === undefined || !state.reads) return made;
  return watch(made, path);
};
/** One spread of an object being made: `before` is what the object already had. */
state.spread = (value, before, at, text) => {
  if (state.reads && value?.[PATH] !== undefined) {
    const filled = before.flatMap((earlier) => (typeof earlier === 'string' ? [earlier] : Object.keys(earlier || {})));
    filled.filter((name) => value[name] === undefined || value[name] === null)
      .forEach((name) => state.reads.get(value[PATH] ? `${value[PATH]}.${name}` : name)?.add(`${at} | ${text}`));
  }
  return value;
};
// Always undefined, so `at(…) || (expression)` is the expression.
state.at = (at, text) => { state.site = { at, text }; };

const INSTRUMENTED = /\/(functions\/shared|src)\/.*\.(mjs|js|jsx)$/;
const watchSource = {
  name: 'question-reads',
  enforce: 'pre',
  transform(code, id) {
    const file = id.split('?')[0];
    if (!INSTRUMENTED.test(file) || file.includes('/node_modules/')) return null;
    const ast = parseAst(code, { lang: file.endsWith('.jsx') ? 'jsx' : 'js' });
    const short = file.slice(file.search(/\/(functions\/shared|src)\//) + 1);
    const edits = [];
    const lineAt = (offset) => code.slice(0, offset).split('\n').length;
    const from = 'globalThis.__QUESTION_READS__';
    const visit = (node, parent) => {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) { node.forEach((inner) => visit(inner, parent)); return; }
      if (typeof node.type !== 'string') return;
      if (node.type === 'ObjectExpression' && node.properties.some((property) => property.type === 'SpreadElement')) {
        edits.push([node.start, `${from}.keep(`], [node.end, ')', true]);
        const plain = (inner) => /^[\w$.?]+$/.test(code.slice(inner.start, inner.end));
        node.properties.forEach((property, index) => {
          if (property.type !== 'SpreadElement' || index === 0) return;
          const before = node.properties.slice(0, index).flatMap((earlier) => {
            if (earlier.type === 'SpreadElement') return plain(earlier.argument) ? [code.slice(earlier.argument.start, earlier.argument.end)] : [];
            return earlier.computed ? [] : [JSON.stringify(String(earlier.key.name ?? earlier.key.value))];
          });
          const text = code.slice(node.start, node.end).replace(/\s+/g, ' ').slice(0, 160);
          edits.push([property.argument.start, `${from}.spread(`], [property.argument.end, `, [${before.join(', ')}], ${JSON.stringify(`${short}:${lineAt(node.start)}`)}, ${JSON.stringify(text)})`, true]);
        });
      }
      if (node.type === 'LogicalExpression' && node.operator !== '&&' && !(parent?.type === 'LogicalExpression' && parent.operator !== '&&')) {
        const text = code.slice(node.start, node.end).replace(/\s+/g, ' ').slice(0, 160);
        edits.push([node.start, `(${from}.at(${JSON.stringify(`${short}:${lineAt(node.start)}`)}, ${JSON.stringify(text)}) || (`], [node.end, '))', true]);
      }
      for (const [key, inner] of Object.entries(node)) if (key !== 'type' && inner && typeof inner === 'object') visit(inner, node);
    };
    visit(ast.body, null);
    if (!edits.length) return null;
    // Later text first; at one place, what closes goes before what opens, and the inner one inside the outer.
    const ordered = edits.map((edit, index) => [...edit.slice(0, 2), edit[2] === true, index]);
    ordered.sort((a, b) => b[0] - a[0] || Number(a[2]) - Number(b[2]) || (a[2] ? a[3] - b[3] : b[3] - a[3]));
    let out = code;
    for (const [offset, text] of ordered) out = out.slice(0, offset) + text + out.slice(offset);
    return out;
  },
};

/** The plugin for openToolUndoRenderer, and what records one question's reads. */
export const questionReadsPlugin = watchSource;
/** Runs `ask(watchedQuestion)` and returns Map(path → Set(default expressions)). */
export const readsOf = async (question, ask) => {
  const reads = new Map();
  state.reads = reads;
  state.site = null;
  try { await ask(watch(question, '')); } finally { state.reads = null; }
  return reads;
};
