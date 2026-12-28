/*
 * A PDF OF PAGE PICTURES THAT CAN BE READ (WCAG 2.1 1.1.1, 1.3.1, 1.3.2, 2.4.2, 3.1.1).
 *
 * The lesson-notes PDF is a picture of each page: what is drawn here is that picture, unchanged. Under it goes the
 * page's text, invisible (text rendering mode 3) and where the picture shows it, so it can be searched, selected and read
 * aloud, in a structure tree that says what each part is: headings, paragraphs, lists and formulas, in reading order.
 *
 * readPageText(page) reads the text off the page's own DOM, the one the picture is taken of, so the two cannot differ.
 * An element says what it is by its tag name, or by `data-pdf-tag`; `data-pdf-words` are the words of an element that is
 * drawn and not written (a formula); `data-pdf-artifact` marks what repeats on each page and is not read (its footer).
 */
const POINTS_PER_PX = 0.75;
const PAGE_HEIGHT_POINTS = 792;
const TAG_OF = { H1: 'H1', H2: 'H2', H3: 'H3', P: 'P', LI: 'LI', UL: 'L', OL: 'L' };

/** The lines a block's own text is drawn on (a formula's marks are not its text): each line's words and its box, in the page's own px. */
const linesOf = (block, origin) => {
  const lines = [];
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement.closest('[data-pdf-words]')) continue;
    for (const match of node.data.matchAll(/\S+\s*/g)) {
      const word = match[0].replace(/\s+/g, ' ');
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].trimEnd().length);
      const box = range.getClientRects()[0];
      if (!box?.width) continue;
      const line = lines[lines.length - 1];
      if (line && Math.abs(line.bottom - (box.bottom - origin.top)) < box.height / 2) {
        line.text += word;
        line.right = box.right - origin.left;
      } else lines.push({ text: word, left: box.left - origin.left, right: box.right - origin.left, bottom: box.bottom - origin.top, height: box.height });
    }
  }
  return lines;
};

const boxLine = (element, origin, text) => {
  const box = element.getBoundingClientRect();
  return { text, left: box.left - origin.left, right: box.right - origin.left, bottom: box.bottom - origin.top, height: Math.min(box.height, 24) };
};

const hasOwnText = (element) => [...element.childNodes].some((node) => node.nodeType === 3 && node.data.trim());

/** A rendered page's text as a tree of { tag, lines, words, children }, in reading order. */
export const readPageText = (page) => {
  const origin = page.getBoundingClientRect();
  const read = (element) => {
    if (element.dataset.pdfArtifact != null) return [];
    const words = element.dataset.pdfWords;
    if (words) return [{ tag: 'Formula', words, lines: [boxLine(element.firstElementChild || element, origin, words)], children: [] }];
    const tag = element.dataset.pdfTag || TAG_OF[element.tagName];
    if (tag === 'LI') {
      const list = element.parentElement;
      const label = list.tagName === 'OL' ? `${[...list.children].indexOf(element) + 1}.` : '•';
      const lines = linesOf(element, origin);
      const first = lines[0] || boxLine(element, origin, '');
      const mark = { ...first, text: `${label} `, left: Math.max(0, first.left - 16), right: Math.max(1, first.left - 4) };
      return [{ tag, lines: [], children: [{ tag: 'Lbl', lines: [mark], children: [] }, { tag: 'LBody', lines, children: [] }] }];
    }
    if (tag === 'L') return [{ tag, lines: [], children: [...element.children].flatMap(read) }];
    // A line that holds words and a formula ("Result: x = 4") is one paragraph with the formula in it.
    if (tag || hasOwnText(element)) return [{ tag: tag || 'P', lines: linesOf(element, origin), children: [...element.querySelectorAll('[data-pdf-words]')].flatMap(read) }];
    return [...element.children].flatMap(read);
  };
  return read(page);
};

const utf16Hex = (text) => {
  let hex = '';
  for (let index = 0; index < text.length; index += 1) hex += text.charCodeAt(index).toString(16).padStart(4, '0');
  return hex;
};
const textString = (text) => `<feff${utf16Hex(text)}>`;
const xmlText = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fixed = (value) => String(Math.round(value * 100) / 100);

// One line, invisible, as wide as the picture draws it. Every glyph of the font below is half an em wide.
const drawLine = (line, codeOf) => {
  const size = Math.max(1, line.height * POINTS_PER_PX * 0.8);
  const natural = [...line.text.trimEnd()].length * size * 0.5;
  const stretch = natural > 0 ? ((line.right - line.left) * POINTS_PER_PX * 100) / natural : 100;
  const baseline = PAGE_HEIGHT_POINTS - (line.bottom * POINTS_PER_PX) + size * 0.25;
  return `/F1 ${fixed(size)} Tf ${fixed(stretch)} Tz 1 0 0 1 ${fixed(line.left * POINTS_PER_PX)} ${fixed(baseline)} Tm <${[...line.text].map(codeOf).join('')}> Tj\n`;
};

/*
 * The text's font. Nothing of it is ever drawn, but a font whose characters go by number must be in the file
 * (ISO 32000-1, 9.7.5.2), so this is a TrueType font of blanks: one empty glyph, half an em wide, for each character the
 * pages use. `toUnicode` says which character each one is.
 */
const hex4 = (value) => value.toString(16).padStart(4, '0');

const blankFont = (glyphs) => {
  const table = (length, fields) => {
    const view = new DataView(new ArrayBuffer(length));
    fields.forEach(([at, value]) => view.setUint16(at, value & 0xffff));
    return view;
  };
  const tables = {
    // Units 1000 to the em; ascent 750, descent -250.
    glyf: table(4, []),
    head: table(54, [[0, 1], [4, 1], [12, 0x5f0f], [14, 0x3cf5], [18, 1000], [40, 500], [42, 750], [46, 8], [48, 2]]),
    hhea: table(36, [[0, 1], [4, 750], [6, -250], [10, 500], [16, 500], [18, 1], [34, 1]]),
    hmtx: table(4 + (glyphs - 1) * 2, [[0, 500]]),
    loca: table((glyphs + 1) * 2, []),
    maxp: table(32, [[0, 1], [4, glyphs], [14, 1]]),
  };
  const names = Object.keys(tables);
  const sum = (view) => { let total = 0; for (let at = 0; at < view.byteLength; at += 4) total += (at + 4 <= view.byteLength ? view.getUint32(at) : view.getUint16(at) * 65536); return total >>> 0; };
  const start = 12 + names.length * 16;
  const font = new DataView(new ArrayBuffer(names.reduce((size, name) => size + Math.ceil(tables[name].byteLength / 4) * 4, start)));
  [[0, 1], [4, names.length], [6, 64], [8, 2], [10, names.length * 16 - 64]].forEach(([at, value]) => font.setUint16(at, value));
  let offset = start;
  names.forEach((name, index) => {
    const record = 12 + index * 16;
    [...name].forEach((letter, at) => font.setUint8(record + at, letter.charCodeAt(0)));
    font.setUint32(record + 4, sum(tables[name]));
    font.setUint32(record + 8, offset);
    font.setUint32(record + 12, tables[name].byteLength);
    new Uint8Array(font.buffer).set(new Uint8Array(tables[name].buffer), offset);
    offset += Math.ceil(tables[name].byteLength / 4) * 4;
  });
  font.setUint32(names.slice(0, names.indexOf('head')).reduce((at, name) => at + Math.ceil(tables[name].byteLength / 4) * 4, start) + 8, (0xb1b0afba - sum(font)) >>> 0);
  return new Uint8Array(font.buffer);
};

const toUnicode = (characters) => {
  const rows = characters.map((character, index) => `<${hex4(index + 1)}> <${utf16Hex(character)}>\n`);
  let blocks = '';
  for (let at = 0; at < rows.length; at += 100) blocks += `${Math.min(100, rows.length - at)} beginbfchar\n${rows.slice(at, at + 100).join('')}endbfchar\n`;
  return `/CIDInit /ProcSet findresource begin
12 dict begin
begincmap
/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def
/CMapName /Adobe-Identity-UCS def
/CMapType 2 def
1 begincodespacerange
<0000> <FFFF>
endcodespacerange
${blocks}endcmap
CMapName currentdict /CMap defineresource pop
end
end
`;
};

/**
 * The PDF: `pages` are { width, height, bytes (a JPEG), text (readPageText) }. Returns its bytes.
 */
export const buildTaggedPdf = ({ pages, title, language = 'en-US' }) => {
  const encoder = new TextEncoder();
  const bytesOf = (part) => (typeof part === 'string' ? encoder.encode(part) : part);
  const objects = [];
  const reserve = () => objects.push(null);
  const define = (id, ...parts) => { objects[id - 1] = parts.map(bytesOf); };
  const stream = (id, dictionary, body) => {
    const bytes = bytesOf(body);
    define(id, `<< ${dictionary} /Length ${bytes.length} >>\nstream\n`, bytes, '\nendstream');
  };

  const characters = [];
  const codes = new Map();
  const codeOf = (character) => {
    if (!codes.has(character)) codes.set(character, hex4(characters.push(character)));
    return codes.get(character);
  };

  const catalog = reserve();
  const pageTree = reserve();
  const [info, metadata, font, fontFile, descendant, descriptor, unicode, structure, parentTree, root] = Array.from({ length: 10 }, reserve);
  const pageIds = [];
  const parents = [];
  const rootKids = [];

  pages.forEach((page, index) => {
    const [pageId, imageId, contentId] = [reserve(), reserve(), reserve()];
    pageIds.push(pageId);
    const marked = [];
    let content = `/Artifact BMC\nq\n612 0 0 792 0 0 cm\n/Im1 Do\nQ\nEMC\n`;
    const element = (node, parent) => {
      const id = reserve();
      const kids = [];
      if (node.lines.length) {
        const mark = marked.push(id) - 1;
        kids.push(String(mark));
        content += `/${node.tag} << /MCID ${mark} >> BDC\nBT\n3 Tr\n${node.lines.map((line) => drawLine(line, codeOf)).join('')}ET\nEMC\n`;
      }
      node.children.forEach((child) => kids.push(`${element(child, id)} 0 R`));
      const said = node.words ? ` /Alt ${textString(node.words)} /ActualText ${textString(node.words)}` : '';
      define(id, `<< /Type /StructElem /S /${node.tag} /P ${parent} 0 R /Pg ${pageId} 0 R /K [${kids.join(' ')}]${said} >>`);
      return id;
    };
    page.text.forEach((node) => rootKids.push(element(node, root)));
    parents.push(marked);
    define(pageId, `<< /Type /Page /Parent ${pageTree} 0 R /MediaBox [0 0 612 792] /Tabs /S /StructParents ${index} /Resources << /XObject << /Im1 ${imageId} 0 R >> /Font << /F1 ${font} 0 R >> >> /Contents ${contentId} 0 R >>`);
    stream(imageId, `/Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, page.bytes);
    stream(contentId, '', content);
  });

  define(catalog, `<< /Type /Catalog /Pages ${pageTree} 0 R /Lang (${language}) /MarkInfo << /Marked true >> /StructTreeRoot ${structure} 0 R /ViewerPreferences << /DisplayDocTitle true >> /Metadata ${metadata} 0 R >>`);
  define(pageTree, `<< /Type /Pages /Count ${pages.length} /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] >>`);
  define(info, `<< /Title ${textString(title)} /Producer (MathMaster) >>`);
  stream(metadata, '/Type /Metadata /Subtype /XML', `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title><rdf:Alt><rdf:li xml:lang="x-default">${xmlText(title)}</rdf:li></rdf:Alt></dc:title></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`);
  define(font, `<< /Type /Font /Subtype /Type0 /BaseFont /AAAAAA+MathMasterText /Encoding /Identity-H /DescendantFonts [${descendant} 0 R] /ToUnicode ${unicode} 0 R >>`);
  define(descendant, `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /AAAAAA+MathMasterText /CIDToGIDMap /Identity /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${descriptor} 0 R /DW 500 >>`);
  define(descriptor, `<< /Type /FontDescriptor /FontName /AAAAAA+MathMasterText /Flags 4 /FontBBox [0 -250 500 750] /ItalicAngle 0 /Ascent 750 /Descent -250 /CapHeight 750 /StemV 80 /FontFile2 ${fontFile} 0 R >>`);
  const fontBytes = blankFont(characters.length + 1);
  stream(fontFile, `/Length1 ${fontBytes.length}`, fontBytes);
  stream(unicode, '', toUnicode(characters));
  define(structure, `<< /Type /StructTreeRoot /K ${root} 0 R /ParentTree ${parentTree} 0 R /ParentTreeNextKey ${pages.length} >>`);
  define(root, `<< /Type /StructElem /S /Document /P ${structure} 0 R /K [${rootKids.map((id) => `${id} 0 R`).join(' ')}] >>`);
  define(parentTree, `<< /Nums [${parents.map((ids, index) => `${index} [${ids.map((id) => `${id} 0 R`).join(' ')}]`).join(' ')}] >>`);

  const chunks = [encoder.encode('%PDF-1.7\n%'), new Uint8Array([0xe2, 0xe3, 0xcf, 0xd3, 0x0a])];
  let length = chunks[0].length + chunks[1].length;
  const push = (part) => { const bytes = bytesOf(part); chunks.push(bytes); length += bytes.length; };
  const offsets = objects.map((parts, index) => {
    const offset = length;
    push(`${index + 1} 0 obj\n`);
    parts.forEach(push);
    push('\nendobj\n');
    return offset;
  });
  const xref = length;
  push(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}`);
  push(`trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF`);
  const out = new Uint8Array(length);
  let at = 0;
  chunks.forEach((chunk) => { out.set(chunk, at); at += chunk.length; });
  return out;
};
