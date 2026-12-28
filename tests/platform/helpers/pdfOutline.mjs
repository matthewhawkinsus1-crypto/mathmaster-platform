/*
 * What a reader that follows a PDF's structure tree is given (src/platform/resources/taggedPdf.js): the tree walked
 * from the catalog, each element with the text its marked content holds. Reads only that writer's PDFs (objects in the
 * open, streams uncompressed), and through the cross-reference table, so a wrong offset is a failure here too.
 */
const latin = (bytes) => Buffer.from(bytes).toString('latin1');
const utf16 = (hex) => hex.match(/.{4}/g).map((unit) => String.fromCharCode(parseInt(unit, 16))).join('');

export const pdfOutline = (bytes) => {
  const file = latin(bytes);
  const start = Number(file.match(/startxref\n(\d+)\n%%EOF$/)?.[1]);
  const table = file.slice(start).match(/^xref\n0 (\d+)\n([\s\S]*?)trailer\n<<([\s\S]*?)>>/);
  if (!table) throw new Error('the PDF has no cross-reference table where it says');
  const offsets = table[2].trim().split('\n').map((line) => Number(line.slice(0, 10)));
  const object = (id) => {
    const text = file.slice(offsets[id], file.indexOf('\nendobj', offsets[id]));
    if (!text.startsWith(`${id} 0 obj\n`)) throw new Error(`object ${id} is not at its offset`);
    return text;
  };
  const ref = (text, key) => Number(text.match(new RegExp(`/${key} (\\d+) 0 R`))?.[1]) || null;
  const said = (text, key) => { const hex = text.match(new RegExp(`/${key} <feff([0-9a-f]*)>`))?.[1]; return hex ? utf16(hex) : null; };
  const catalog = object(ref(table[3], 'Root'));
  const infoId = ref(table[3], 'Info');
  const result = {
    title: infoId ? said(object(infoId), 'Title') : null,
    language: catalog.match(/\/Lang \(([^)]*)\)/)?.[1] || null,
    marked: /\/Marked true/.test(catalog),
    tree: [],
    artifacts: 0,
  };
  const structure = ref(catalog, 'StructTreeRoot');
  if (!structure) return result;
  // A character is read as a reader does: its code in the page, through the font's map to Unicode.
  const letters = new Map();
  const contents = new Map();
  const contentOf = (pageId) => {
    if (!contents.has(pageId)) {
      const font = object(ref(object(pageId), 'F1'));
      const drawn = object(ref(object(Number(font.match(/\/DescendantFonts \[(\d+) 0 R\]/)[1])), 'FontDescriptor'));
      if (!object(ref(drawn, 'FontFile2')).includes('stream\n\x00\x01\x00\x00')) throw new Error('the font is not in the file');
      for (const [, code, hex] of object(ref(font, 'ToUnicode')).matchAll(/^<([0-9a-f]{4})> <([0-9a-f]+)>$/gm)) letters.set(code, utf16(hex));
      const content = object(ref(object(pageId), 'Contents'));
      result.artifacts += (content.match(/\/Artifact BMC/g) || []).length;
      const marks = new Map([...content.matchAll(/<< \/MCID (\d+) >> BDC\n([\s\S]*?)EMC/g)].map(([, mark, words]) => {
        if (!/\n3 Tr\n/.test(words)) throw new Error(`mark ${mark} is drawn over the picture`);
        return [mark, [...words.matchAll(/<([0-9a-f]*)> Tj/g)].map(([, hex]) => hex.match(/.{4}/g).map((code) => letters.get(code)).join('')).join('').trim()];
      }));
      contents.set(pageId, marks);
    }
    return contents.get(pageId);
  };
  // A page's mark leads back to its element through the parent tree: how a reader goes from a place on the page.
  const parentTree = new Map([...object(ref(object(structure), 'ParentTree')).matchAll(/(\d+) \[([^\]]*)\]/g)]
    .map(([, key, ids]) => [key, ids.split(' 0 R').map((id) => Number(id)).slice(0, -1)]));
  const checkWayBack = (id, pageId, mark) => {
    const back = parentTree.get(object(pageId).match(/\/StructParents (\d+)/)[1])?.[Number(mark)];
    if (back !== id) throw new Error(`mark ${mark} of page object ${pageId} leads back to ${back}, not to its element ${id}`);
  };
  const read = (id) => {
    const text = object(id);
    const kids = text.match(/\/K \[([^\]]*)\]/)[1];
    const node = { tag: text.match(/\/S \/(\w+)/)[1], text: '', children: [] };
    if (said(text, 'Alt')) node.alt = said(text, 'Alt');
    for (const [kid, target] of kids.matchAll(/(\d+)(?: 0 R)?/g)) {
      if (kid.endsWith('R')) node.children.push(read(Number(target)));
      else {
        checkWayBack(id, ref(text, 'Pg'), target);
        node.text += contentOf(ref(text, 'Pg')).get(target);
      }
    }
    return node;
  };
  result.tree = read(Number(object(structure).match(/\/K (\d+) 0 R/)[1])).children;
  return result;
};

/** The tree as one line per element, indented by depth: `H2 What slope tells you`. */
export const outlineLines = (tree, depth = 0) => tree.flatMap((node) => [
  `${'  '.repeat(depth)}${node.tag}${node.text ? ` ${node.text}` : ''}`, ...outlineLines(node.children, depth + 1),
]);
