// Reading where a file asks the public pages' switch (globalThis.__PUBLIC_PAGES__),
// from its syntax tree: for publicPagesFold.test.mjs and publicPagesLinks.test.mjs.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { parseAst } = createRequire(import.meta.url)('rolldown/parseAst');
const root = new URL('../../../', import.meta.url);
const raw = (file) => readFileSync(new URL(file, root), 'utf8');

export const walk = (node, visit, parents = []) => {
  if (!node || typeof node.type !== 'string') return;
  visit(node, parents);
  for (const value of Object.values(node)) {
    const children = Array.isArray(value) ? value : [value];
    for (const child of children) if (child && typeof child.type === 'string') walk(child, visit, [...parents, node]);
  }
};
export const isSwitch = (node) => node?.type === 'MemberExpression' && node.object?.name === 'globalThis' && node.property?.name === '__PUBLIC_PAGES__';
export const switchGuards = (condition) => isSwitch(condition) || (condition?.type === 'LogicalExpression' && condition.operator === '&&' && switchGuards(condition.left));
/** Every conditional of a file whose test asks the switch first: [{ node, source }]. */
export const switchConditionals = (file) => {
  const source = raw(file);
  const found = [];
  walk(parseAst(source, { lang: file.endsWith('.jsx') ? 'jsx' : 'js', sourceType: 'module' }), (node) => {
    if (node.type === 'ConditionalExpression' && switchGuards(node.test)) found.push(node);
  });
  return { source, found };
};
/** The lines of a file that name the switch, comments left out. */
export const switchMentions = (file) => {
  const source = raw(file);
  const mentions = [];
  walk(parseAst(source, { lang: file.endsWith('.jsx') ? 'jsx' : 'js', sourceType: 'module' }), (node) => { if (isSwitch(node)) mentions.push(node); });
  return mentions;
};
