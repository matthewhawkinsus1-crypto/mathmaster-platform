/*
 * A WORKSHEET'S PDF, WRITTEN AS WORDS AND LINES.
 *
 * It is given what is on each page as plain data and writes the file. It looks
 * at no page itself, so it runs, and is tested, without a browser.
 *
 * `tree`   what a screen reader goes through: [{ id, tag, parent, alt, words, scope }].
 *          `alt` is what is said for the whole of it (a formula, a graph);
 *          `words` is what select, copy and search give for a formula; `scope`
 *          is a table heading's, 'Column' or 'Row'.
 * `pages`  each { marks: [...] } in reading order, or { image } for a page that
 *          could not be read: { width, height, bytes, alt } of a JPEG. `alt` is what
 *          a screen reader says for it, so the page is not passed in silence.
 * A mark   { kind: 'text', node, text, x, y, size, font, color, spacing, lefts, matrix, stencil }
 *          { kind: 'shape', node, path, fill, stroke, width, dash, cap, join, evenOdd, matrix, clip: { path, matrix } }
 *          Places are the page's own: 96 to the inch, from the top left, and a
 *          text's `y` is its baseline. `node: null` is page furniture, which is
 *          not read out. `lefts[i]` is where letter i starts, from `x`. `matrix`
 *          is an SVG one, from the mark's own places to the page's.
 * `fonts`  name to font file.
 * `stencil`  the words of a mark that no font can write, as a picture:
 *          { width, height, bits, left, top, scale }, one bit a dot, `scale`
 *          dots to a page unit, the text starting at (left, top) in it.
 *
 * NOTHING IS LEFT OUT IN SILENCE. Words with neither a font nor a
 * stencil, and a path it does not know, throw. The error's
 * `page` is the page's place in `pages`, so the caller can print that one as an image.
 */
import { joinBytes, readPaperFont } from './worksheetPaperFont.js';

const POINTS = 0.75;
const PAGE_HEIGHT = 792;
const PLACE = `${POINTS} 0 0 -${POINTS} 0 ${PAGE_HEIGHT} cm`;
const CURVE = 0.5522847498;
// The fonts behind pictures: 90 letters each, from code 33. Chrome's own reader
// drops a letter whose code has no shape in Helvetica, and those below 33 have none.
const BEHIND = 90;
const FIRST_BEHIND = 33;

const number = (value) => {
  if (!Number.isFinite(value)) throw new Error('A place on the page is not a number.');
  const text = (Math.round(value * 1000) / 1000).toString();
  return text === '-0' ? '0' : text;
};
const numbers = (...values) => values.map(number).join(' ');
// A matrix scales what is far away, so its numbers are kept finer than a place's.
const matrixNumbers = (...values) => values.map((value) => (Math.abs(value) < 1e-6 ? '0' : (number(value), String(Number(value.toFixed(8)))))).join(' ');
const ascii = (text) => Uint8Array.from(text, (letter) => letter.charCodeAt(0));
const hex16 = (text) => Array.from({ length: text.length }, (_, index) => text.charCodeAt(index).toString(16).padStart(4, '0')).join('');
const phrase = (text) => `<feff${hex16(String(text))}>`;

const compress = typeof CompressionStream === 'undefined' ? null : async (bytes) => (
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer())
);

// An SVG arc as curves (SVG 1.1, F.6.5), each at most a quarter of the way round.
const arcCurves = (x0, y0, [radiusX, radiusY, turn, large, sweep], x, y) => {
  let rx = Math.abs(radiusX);
  let ry = Math.abs(radiusY);
  if (!rx || !ry) return [[x0, y0, x, y, x, y]];
  if (x0 === x && y0 === y) return [];
  const cos = Math.cos((turn * Math.PI) / 180);
  const sin = Math.sin((turn * Math.PI) / 180);
  const halfX = (cos * (x0 - x) + sin * (y0 - y)) / 2;
  const halfY = (cos * (y0 - y) - sin * (x0 - x)) / 2;
  const grow = Math.max(1, Math.sqrt((halfX / rx) ** 2 + (halfY / ry) ** 2));
  rx *= grow;
  ry *= grow;
  const away = (rx * halfY) ** 2 + (ry * halfX) ** 2;
  const factor = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, ((rx * ry) ** 2 - away) / away));
  const middleX = (factor * rx * halfY) / ry;
  const middleY = (-factor * ry * halfX) / rx;
  const from = Math.atan2((halfY - middleY) / ry, (halfX - middleX) / rx);
  let round = Math.atan2((-halfY - middleY) / ry, (-halfX - middleX) / rx) - from;
  if (sweep && round < 0) round += 2 * Math.PI;
  if (!sweep && round > 0) round -= 2 * Math.PI;
  const pieces = Math.max(1, Math.ceil(Math.abs(round) / (Math.PI / 2) - 1e-9));
  const step = round / pieces;
  const pull = (4 / 3) * Math.tan(step / 4);
  const place = (px, py) => [cos * rx * px - sin * ry * py + cos * middleX - sin * middleY + (x0 + x) / 2, sin * rx * px + cos * ry * py + sin * middleX + cos * middleY + (y0 + y) / 2];
  return Array.from({ length: pieces }, (_, index) => {
    const a = from + index * step;
    const b = a + step;
    return [...place(Math.cos(a) - pull * Math.sin(a), Math.sin(a) + pull * Math.cos(a)), ...place(Math.cos(b) + pull * Math.sin(b), Math.sin(b) - pull * Math.cos(b)), ...place(Math.cos(b), Math.sin(b))];
  });
};

const ARGUMENTS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

/** An SVG path's `d`, as PDF drawing commands. */
const pathCommands = (d) => {
  const refuse = () => { throw new Error(`A path that cannot be drawn: ${String(d).slice(0, 40)}`); };
  const out = [];
  let [x, y, startX, startY, pullX, pullY] = [0, 0, 0, 0, 0, 0];
  let before = '';
  const text = String(d);
  const pieces = [...text.matchAll(/([a-zA-Z])([^a-zA-Z]*(?:[eE][-+]?\d[^a-zA-Z]*)*)/g)];
  if (!pieces.length || text.slice(0, pieces[0].index).trim()) refuse();
  pieces.forEach(([, letter, rest]) => {
    let command = letter.toUpperCase();
    const relative = letter !== command;
    const size = ARGUMENTS[command];
    if (size === undefined) refuse();
    // An arc's two flags may be written with no space after them ("a5 5 0 015 5").
    const spaced = command === 'A' ? rest.replace(/((?:^|[\s,])(?:[-+.\deE]+[\s,]+){3})([01])[\s,]*([01])[\s,]*/g, '$1$2 $3 ') : rest;
    const given = (spaced.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || []).map(Number);
    if (spaced.replace(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?|[\s,]/g, '') || (size ? !given.length || given.length % size : given.length)) refuse();
    if (command === 'Z') { out.push('h'); [x, y] = [startX, startY]; before = 'Z'; return; }
    for (let at = 0; at < given.length; at += size) {
      const from = [x, y];
      const next = given.slice(at, at + size);
      const point = (index) => [next[index] + (relative ? from[0] : 0), next[index + 1] + (relative ? from[1] : 0)];
      const curve = (values) => out.push(`${numbers(...values)} c`);
      if (command === 'M') { [x, y] = point(0); [startX, startY] = [x, y]; out.push(`${numbers(x, y)} m`); command = 'L'; before = 'M'; continue; }
      if (command === 'L') [x, y] = point(0);
      else if (command === 'H') x = next[0] + (relative ? x : 0);
      else if (command === 'V') y = next[0] + (relative ? y : 0);
      if ('LHV'.includes(command)) out.push(`${numbers(x, y)} l`);
      else if (command === 'C' || command === 'S') {
        const first = command === 'C' ? point(0) : 'CS'.includes(before) ? [2 * x - pullX, 2 * y - pullY] : [x, y];
        [pullX, pullY] = point(size - 4);
        [x, y] = point(size - 2);
        curve([...first, pullX, pullY, x, y]);
      } else if (command === 'Q' || command === 'T') {
        [pullX, pullY] = command === 'Q' ? point(0) : 'QT'.includes(before) ? [2 * x - pullX, 2 * y - pullY] : [x, y];
        [x, y] = point(size - 2);
        curve([from[0] + (2 / 3) * (pullX - from[0]), from[1] + (2 / 3) * (pullY - from[1]), x + (2 / 3) * (pullX - x), y + (2 / 3) * (pullY - y), x, y]);
      } else if (command === 'A') {
        [x, y] = point(5);
        arcCurves(...from, next, x, y).forEach(curve);
      }
      before = command;
    }
  });
  return out.join(' ');
};

// Six letters before a font's name say that only part of it is here, and tell one part from another.
const partName = (text) => {
  let sum = 7;
  [...text].forEach((letter) => { sum = (sum * 31 + letter.codePointAt(0)) % (26 ** 6); });
  return Array.from({ length: 6 }, (_, place) => String.fromCharCode(65 + (Math.floor(sum / 26 ** place) % 26))).join('');
};

/** A rectangle with round corners, as an SVG path: the page's boxes and circles. */
export const roundedBox = (x, y, width, height, radius = 0) => {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  if (!r) return `M${x} ${y}H${x + width}V${y + height}H${x}Z`;
  const k = r * (1 - CURVE);
  const [right, foot] = [x + width, y + height];
  return `M${x + r} ${y}H${right - r}C${right - k} ${y} ${right} ${y + k} ${right} ${y + r}V${foot - r}C${right} ${foot - k} ${right - k} ${foot} ${right - r} ${foot}H${x + r}C${x + k} ${foot} ${x} ${foot - k} ${x} ${foot - r}V${y + r}C${x} ${y + k} ${x + k} ${y} ${x + r} ${y}Z`;
};

export const writeWorksheetPaper = async ({ title = '', language = 'en-US', fonts = {}, tree = [{ id: 'sheet', tag: 'Document' }], pages = [], deflate = compress } = {}) => {
  const faces = new Map(Object.entries(fonts).filter(([, file]) => file).sort(([one], [other]) => (one < other ? -1 : 1)).map(([key, file]) => [key, { ...readPaperFont(file), codes: new Map() }]));
  const nodes = new Map(tree.map((node) => [node.id, { ...node, kids: [], linked: false, said: false }]));
  const see = new Map();
  const stencils = [];
  const behind = new Map();

  // A node joins its parent when its first mark is drawn, so the tree reads in the page's order.
  const link = (node) => {
    if (node.linked) return node;
    node.linked = true;
    const parent = nodes.get(node.parent);
    if (parent) link(parent).kids.push(node);
    return node;
  };
  const seeThrough = (alpha, stroke) => {
    if (!(alpha < 1)) return '';
    const name = `A${stroke ? 's' : 'f'}${Math.round(alpha * 1000)}`;
    see.set(name, `<</${stroke ? 'CA' : 'ca'} ${number(alpha)}>>`);
    return `/${name} gs `;
  };
  const codeFor = (face, letter) => {
    if (!face.codes.has(letter)) face.codes.set(letter, face.codes.size + 1);
    return face.codes.get(letter).toString(16).padStart(4, '0');
  };

  // Its width is the one it has where it is first drawn, so that letters side by side read as one word.
  const behindFor = (letter, width) => {
    if (!behind.has(letter)) behind.set(letter, { place: behind.size, width });
    const { place, width: given } = behind.get(letter);
    return { set: Math.floor(place / BEHIND), code: (FIRST_BEHIND + (place % BEHIND)).toString(16).padStart(2, '0'), off: width - given };
  };

  const textAt = ({ x, y, matrix }) => {
    if (!matrix) return [1, 0, 0, 1, x * POINTS, PAGE_HEIGHT - y * POINTS];
    const [a, b, c, d, e, f] = matrix;
    return [a * POINTS, -b * POINTS, -c * POINTS, d * POINTS, (a * x + c * y + e) * POINTS, PAGE_HEIGHT - (b * x + d * y + f) * POINTS];
  };

  const drawText = (mark) => {
    const { text, size, font, color, spacing = 0, lefts = null, matrix = null, stencil = null } = mark;
    const unit = matrix ? 1 : POINTS;
    const place = matrixNumbers(...textAt(mark));
    const face = faces.get(font);
    const letters = [...text];
    const painted = `${seeThrough(color.alpha, false)}${numbers(...color.rgb)} rg`;
    if (face && letters.every((letter) => face.has(letter))) {
      let codes = '<';
      let at = 0;
      letters.forEach((letter, index) => {
        const off = lefts?.[index] === undefined ? 0 : ((at - lefts[index]) * 1000) / size;
        if (Math.abs(off) > 4) { codes += `>${number(off)}<`; at = lefts[index]; }
        codes += codeFor(face, letter);
        at += (face.widthOf(letter) * size) / 1000 + spacing;
      });
      return `q ${painted} BT /${font} ${number(size * unit)} Tf ${number(spacing * unit)} Tc ${place} Tm [${codes}>] TJ ET Q`;
    }
    if (!stencil) throw new Error(`These words can be neither written nor drawn: ${text}`);
    const { width, height, bits, left, top, scale } = stencil;
    if (!bits.some((byte) => byte !== 0) && text.trim()) throw new Error(`These words came out blank: ${text}`);
    let name = stencils.find((other) => other.width === width && other.height === height && other.bits.every((byte, index) => byte === bits[index]))?.name;
    if (!name) { name = `D${stencils.length}`; stencils.push({ name, width, height, bits }); }
    // The picture is what is seen. The words are behind it for select and search, as wide as it is, in a font that only says what it reads as.
    const wide = Math.max(0, (width - 2 * left) / scale / letters.length);
    const behind = letters.map((letter) => { const { set, code, off } = behindFor(letter, Math.round((wide * 1000) / size)); return `/Behind${set} ${number(size * unit)} Tf ${number((off * size * unit) / 1000)} Tc <${code}> Tj`; }).join(' ');
    return `q BT 3 Tr ${place} Tm ${behind} ET Q\nq ${painted} ${place} cm ${matrixNumbers((width / scale) * unit, 0, 0, (height / scale) * unit, (-left / scale) * unit, ((top - height) / scale) * unit)} cm /${name} Do Q`;
  };

  const drawShape = ({ path, fill, stroke, width = 1, dash = null, cap = 0, join = 0, evenOdd = false, matrix = null, clip = null }) => {
    if (!fill && !stroke) return '';
    let out = `q ${PLACE} `;
    if (clip) {
      const [a, b, c, d, e, f] = clip.matrix || [1, 0, 0, 1, 0, 0];
      const area = a * d - b * c;
      if (!area) throw new Error('A clip with no size.');
      // The clip in its own places, then back to the page's.
      const back = [d / area, -b / area, -c / area, a / area, (c * f - d * e) / area, (b * e - a * f) / area];
      out += `${matrixNumbers(a, b, c, d, e, f)} cm ${pathCommands(clip.path)} W n ${matrixNumbers(...back)} cm `;
    }
    if (matrix) out += `${matrixNumbers(...matrix)} cm `;
    if (fill) out += `${seeThrough(fill.alpha, false)}${numbers(...fill.rgb)} rg `;
    if (stroke) out += `${seeThrough(stroke.alpha, true)}${numbers(...stroke.rgb)} RG ${number(width)} w ${cap} J ${join} j ${dash?.length ? `[${numbers(...dash)}] 0 d ` : ''}`;
    const even = evenOdd && fill ? '*' : '';
    return `${out}${pathCommands(path)} ${fill && stroke ? 'B' : fill ? 'f' : 'S'}${even} Q`;
  };

  const drawPage = (page, pageIndex) => {
    if (page.image) {
      const picture = { tag: 'Figure', parent: tree[0].id, alt: page.image.alt || 'This page is a picture.', kids: [] };
      nodes.set(`page ${pageIndex}`, picture);
      link(picture).kids.push({ page: pageIndex, piece: 0 });
      return { image: page.image, commands: '/Figure <</MCID 0>> BDC\nq 612 0 0 792 0 0 cm /Page Do Q\nEMC', holders: [picture] };
    }
    const commands = [];
    const holders = [];
    let open;
    const close = () => { if (open !== undefined) commands.push(...(open?.words ? ['EMC'] : []), 'EMC'); open = undefined; };
    page.marks.forEach((mark) => {
      const node = mark.node === null ? null : nodes.get(mark.node);
      if (node === undefined) throw new Error(`A mark for something the tree does not hold: ${mark.node}`);
      const command = mark.kind === 'text' ? drawText(mark) : drawShape(mark);
      if (!command) return;
      if (open === undefined || open !== node) {
        close();
        open = node;
        if (!node) commands.push('/Artifact BMC');
        else {
          link(node).kids.push({ page: pageIndex, piece: holders.length });
          commands.push(`/${node.tag} <</MCID ${holders.length}>> BDC`);
          holders.push(node);
          // A formula in two stretches is read once.
          if (node.words) { commands.push(`/Span <</ActualText ${phrase(node.said ? '' : node.words)}>> BDC`); node.said = true; }
        }
      }
      commands.push(command);
    });
    close();
    return { commands: commands.join('\n'), holders };
  };
  const drawn = pages.map((page, index) => {
    try { return drawPage(page, index); } catch (error) { throw Object.assign(error, { page: index }); }
  });

  const file = [];
  const places = [];
  let length = 0;
  const put = (part) => { const bytes = typeof part === 'string' ? ascii(part) : part; file.push(bytes); length += bytes.length; };
  const reserve = () => { places.push(0); return places.length; };
  const object = (id, ...parts) => { places[id - 1] = length; put(`${id} 0 obj\n`); parts.forEach(put); put('\nendobj\n'); };
  const stream = async (id, dict, bytes) => {
    const packed = deflate ? await deflate(bytes) : bytes;
    object(id, `<<${dict}${deflate ? '/Filter/FlateDecode' : ''}/Length ${packed.length}>>\nstream\n`, packed, '\nendstream');
  };

  put('%PDF-1.7\n%\u00e2\u00e3\u00cf\u00d3\n');
  const [catalog, pageList, info, resources, treeRoot, parents] = Array.from({ length: 6 }, reserve);

  const readsAs = async (id, letters, digits, first = 1) => {
    const rows = letters.map((letter, index) => `<${(index + first).toString(16).padStart(digits, '0')}> <${hex16(letter)}>`);
    const blocks = Array.from({ length: Math.ceil(rows.length / 100) }, (_, index) => rows.slice(index * 100, index * 100 + 100)).map((block) => `${block.length} beginbfchar\n${block.join('\n')}\nendbfchar\n`);
    await stream(id, '', ascii(`/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CMapName /Reads def\n/CMapType 2 def\n1 begincodespacerange\n<${'0'.repeat(digits)}> <${'f'.repeat(digits)}>\nendcodespacerange\n${blocks.join('')}endcmap\nend\nend\n`));
  };

  const fontNames = [];
  for (let set = 0; set * BEHIND < behind.size; set += 1) {
    const letters = [...behind.keys()].slice(set * BEHIND, (set + 1) * BEHIND);
    const [font, reads] = [reserve(), reserve()];
    fontNames.push(`/Behind${set} ${font} 0 R`);
    object(font, `<</Type/Font/Subtype/Type1/BaseFont/Helvetica/FirstChar ${FIRST_BEHIND}/LastChar ${FIRST_BEHIND + letters.length - 1}/Widths[${letters.map((letter) => behind.get(letter).width).join(' ')}]/ToUnicode ${reads} 0 R>>`);
    await readsAs(reads, letters, 2, FIRST_BEHIND);
  }
  for (const [key, face] of faces) {
    if (!face.codes.size) continue;
    const [font, inner, about, carried, reads, glyphs] = Array.from({ length: 6 }, reserve);
    fontNames.push(`/${key} ${font} 0 R`);
    const letters = [...face.codes.keys()];
    const name = `${partName(face.name + letters.join(''))}+${face.name}`;
    object(font, `<</Type/Font/Subtype/Type0/BaseFont/${name}/Encoding/Identity-H/DescendantFonts[${inner} 0 R]/ToUnicode ${reads} 0 R>>`);
    object(inner, `<</Type/Font/Subtype/CIDFontType2/BaseFont/${name}/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor ${about} 0 R/CIDToGIDMap ${glyphs} 0 R/DW 0/W[1[${numbers(...letters.map(face.widthOf))}]]>>`);
    object(about, `<</Type/FontDescriptor/FontName/${name}/Flags 4/FontBBox[${numbers(...face.box)}]/ItalicAngle 0/Ascent ${face.ascent}/Descent ${face.descent}/CapHeight ${face.ascent}/StemV 80/FontFile2 ${carried} 0 R>>`);
    const cut = face.cutTo(letters.map(face.glyphOf));
    await stream(carried, `/Length1 ${cut.length}`, cut);
    await readsAs(reads, letters, 4);
    const map = new Uint8Array((letters.length + 1) * 2);
    letters.forEach((letter, index) => { const glyph = face.glyphOf(letter); map[(index + 1) * 2] = glyph >> 8; map[(index + 1) * 2 + 1] = glyph & 255; });
    await stream(glyphs, '', map);
  }

  const stencilNames = [];
  for (const { name, width, height, bits } of stencils) {
    const id = reserve();
    stencilNames.push(`/${name} ${id} 0 R`);
    await stream(id, `/Type/XObject/Subtype/Image/ImageMask true/Decode[1 0]/BitsPerComponent 1/Width ${width}/Height ${height}`, bits);
  }
  object(resources, `<</XObject<<${stencilNames.join('')}>>/Font<<${fontNames.join('')}>>/ExtGState<<${[...see].map(([name, value]) => `/${name}${value}`).join('')}>>>>`);

  const pageIds = drawn.map(reserve);
  for (const [index, { commands, image }] of drawn.entries()) {
    const contents = reserve();
    let uses = resources;
    if (image) {
      const photo = reserve();
      uses = reserve();
      object(photo, `<</Type/XObject/Subtype/Image/Width ${image.width}/Height ${image.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${image.bytes.length}>>\nstream\n`, image.bytes, '\nendstream');
      object(uses, `<</XObject<</Page ${photo} 0 R>>>>`);
    }
    await stream(contents, '', ascii(commands));
    object(pageIds[index], `<</Type/Page/Parent ${pageList} 0 R/MediaBox[0 0 612 792]/Resources ${uses} 0 R/Contents ${contents} 0 R/StructParents ${index}/Tabs/S>>`);
  }

  const root = link(nodes.get(tree[0].id));
  const linked = [...nodes.values()].filter((node) => node.linked);
  linked.forEach((node) => { node.object = reserve(); });
  linked.forEach((node) => {
    const kids = node.kids.map((kid) => (kid.object ? `${kid.object} 0 R` : `<</Type/MCR/Pg ${pageIds[kid.page]} 0 R/MCID ${kid.piece}>>`));
    object(node.object, `<</S/${node.tag}/P ${node === root ? treeRoot : nodes.get(node.parent).object} 0 R${node.alt ? `/Alt ${phrase(node.alt)}` : ''}${node.scope ? `/A<</O/Table/Scope/${node.scope}>>` : ''}/K[${kids.join(' ')}]>>`);
  });
  object(parents, `<</Nums[${drawn.map(({ holders }, index) => `${index}[${holders.map((node) => `${node.object} 0 R`).join(' ')}]`).join('')}]>>`);
  object(treeRoot, `<</Type/StructTreeRoot/K ${root.object} 0 R/ParentTree ${parents} 0 R/ParentTreeNextKey ${drawn.length}>>`);
  object(info, `<</Title ${phrase(title)}/Producer ${phrase('MathMaster')}>>`);
  object(pageList, `<</Type/Pages/Count ${drawn.length}/Kids[${pageIds.map((id) => `${id} 0 R`).join(' ')}]>>`);
  object(catalog, `<</Type/Catalog/Pages ${pageList} 0 R/Lang(${String(language).replace(/[^A-Za-z0-9-]/g, '')})/MarkInfo<</Marked true>>/StructTreeRoot ${treeRoot} 0 R/ViewerPreferences<</DisplayDocTitle true>>>>`);

  const index = length;
  put(`xref\n0 ${places.length + 1}\n0000000000 65535 f \n${places.map((place) => `${String(place).padStart(10, '0')} 00000 n \n`).join('')}`);
  put(`trailer\n<</Size ${places.length + 1}/Root ${catalog} 0 R/Info ${info} 0 R>>\nstartxref\n${index}\n%%EOF`);
  return joinBytes(file);
};
