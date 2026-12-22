// The words a source file draws, and what it draws them on, read from its
// syntax tree: a comment, an import or a variable's name is never a word on a
// screen. Used by teacherGuideNames.test.mjs.
import { createRequire } from 'node:module';

const { parseAst } = createRequire(import.meta.url)('rolldown/parseAst');
const CONTROLS = new Set(['button', 'summary', 'a']);
const FIELD_ATTRIBUTES = new Set(['aria-label', 'label', 'placeholder']);
const ENTITIES = { '&amp;': '&', '&apos;': "'", '&rsquo;': '’', '&quot;': '"', '&lsquo;': '‘' };

// "  ✨ Build " reads "Build": the spaces and the picture in front are not part of the name.
export const plainWords = (text) => String(text).replace(/&[a-z]+;/g, (entity) => ENTITIES[entity] ?? entity)
  .replace(/\s+/g, ' ').trim().replace(/^[^\p{L}\p{N}+]+/u, '').trim();

const tagOf = (node) => (node.type === 'JSXElement' ? node.openingElement.name.name || node.openingElement.name.property?.name || '' : '');
const keyOf = (node) => (node.type === 'Property' ? node.key?.name ?? node.key?.value ?? '' : '');

/** `[{ words, on }]`, where `on` is every kind of thing those words are drawn on: 'control', 'field', 'text'. */
export const wordsOnScreen = (source, file = 'file.jsx') => {
  const found = [];
  const visit = (node, parents) => {
    if (!node || typeof node.type !== 'string') return;
    if (node.type === 'ImportDeclaration') return;
    const raw = node.type === 'JSXText' ? node.value
      : node.type === 'Literal' && typeof node.value === 'string' ? node.value
        : node.type === 'TemplateElement' ? node.value.cooked ?? node.value.raw : null;
    if (raw !== null && plainWords(raw)) {
      const attribute = parents.find((parent) => parent.type === 'JSXAttribute');
      const attributeName = attribute ? String(attribute.name?.name ?? '') : '';
      const elements = parents.map(tagOf).filter(Boolean);
      const property = parents.filter((parent) => parent.type === 'Property').pop();
      const table = parents.some((parent) => parent.type === 'VariableDeclarator' && /LABELS$/.test(parent.id?.name || ''));
      const on = new Set();
      if (!attribute && elements.length) on.add('text');
      if (!attribute && elements.some((tag) => CONTROLS.has(tag))) on.add('control');
      if (!attribute && elements.some((tag) => tag === 'label' || tag === 'option')) on.add('field');
      if (!attribute && parents.some((parent) => parent.type === 'JSXElement' && parent.openingElement.attributes.some((entry) => /__label$/.test(entry.value?.value || '')))) on.add('field');
      if (attribute && FIELD_ATTRIBUTES.has(attributeName)) on.add('field');
      if (!elements.length && property && (/^(label|action|confirmLabel)$/.test(keyOf(property)) || table) && property.key !== node) on.add('control');
      if (on.size) found.push({ words: plainWords(raw), on });
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === 'type') continue;
      for (const child of Array.isArray(value) ? value : [value]) if (child && typeof child.type === 'string') visit(child, [...parents, node]);
    }
  };
  visit(parseAst(source, { lang: file.endsWith('x') ? 'jsx' : 'js', sourceType: 'module' }), []);
  return found;
};

/** Whether `file`'s source draws these words on that kind of thing. */
export const drawsWords = (source, file, { code, on }) => {
  const wanted = plainWords(code);
  return wordsOnScreen(source, file).some((entry) => entry.on.has(on) && entry.words === wanted);
};
