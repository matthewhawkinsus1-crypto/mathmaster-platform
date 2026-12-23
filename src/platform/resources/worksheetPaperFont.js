/*
 * ONE FONT FILE, READ FOR A PDF: which letters it has, how wide each is, and a
 * copy cut down to the letters one worksheet used.
 *
 * It reads the TrueType files in worksheetFonts/, which our own script makes;
 * it is not a reader for any font a stranger might bring.
 */
const pad4 = (length) => (4 - (length % 4)) % 4;

export const joinBytes = (parts) => {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  parts.forEach((part) => { out.set(part, at); at += part.length; });
  return out;
};

const readTables = (bytes, view) => new Map(Array.from({ length: view.getUint16(4) }, (_, index) => {
  const record = 12 + index * 16;
  return [String.fromCharCode(...bytes.subarray(record, record + 4)), { at: view.getUint32(record + 8), length: view.getUint32(record + 12) }];
}));

// Letter to glyph. Format 4 holds the common letters, 12 every one; the fullest there is wins.
const readLetters = (view, at) => {
  const kinds = Array.from({ length: view.getUint16(at + 2) }, (_, index) => at + view.getUint32(at + 8 + index * 8));
  const full = kinds.find((table) => view.getUint16(table) === 12);
  const letters = new Map();
  if (full !== undefined) {
    for (let group = 0; group < view.getUint32(full + 12); group += 1) {
      const from = full + 16 + group * 12;
      const first = view.getUint32(from);
      for (let code = first; code <= view.getUint32(from + 4); code += 1) letters.set(code, view.getUint32(from + 8) + code - first);
    }
    return letters;
  }
  const table = kinds.find((kind) => view.getUint16(kind) === 4);
  if (table === undefined) throw new Error('This font has no list of letters that can be read.');
  const count = view.getUint16(table + 6) / 2;
  for (let part = 0; part < count; part += 1) {
    const last = view.getUint16(table + 14 + part * 2);
    const first = view.getUint16(table + 16 + count * 2 + part * 2);
    const shift = view.getUint16(table + 16 + count * 4 + part * 2);
    const offsetAt = table + 16 + count * 6 + part * 2;
    const offset = view.getUint16(offsetAt);
    for (let code = first; code <= last && code < 0xFFFF; code += 1) {
      const glyph = offset ? view.getUint16(offsetAt + offset + (code - first) * 2) : code;
      if (glyph) letters.set(code, (glyph + shift) & 0xFFFF);
    }
  }
  return letters;
};

export const readPaperFont = (buffer) => {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const tables = readTables(bytes, view);
  const table = (name) => { const found = tables.get(name); return found && bytes.subarray(found.at, found.at + found.length); };
  const at = (name) => tables.get(name).at;
  const unitsPerEm = view.getUint16(at('head') + 18);
  const longOffsets = view.getInt16(at('head') + 50) === 1;
  const glyphs = view.getUint16(at('maxp') + 4);
  const widths = view.getUint16(at('hhea') + 34);
  const letters = readLetters(view, at('cmap'));
  const thousandths = (value) => Math.round((value * 1000) / unitsPerEm);
  const outlineAt = (glyph) => (longOffsets ? view.getUint32(at('loca') + glyph * 4) : view.getUint16(at('loca') + glyph * 2) * 2);
  const glyphOf = (letter) => letters.get(letter.codePointAt(0)) || 0;

  // A glyph made of others (é is e and an accent) needs them too.
  const withParts = (wanted) => {
    const keep = new Set([0, ...wanted]);
    keep.forEach((glyph) => {
      const start = at('glyf') + outlineAt(glyph);
      if (outlineAt(glyph + 1) === outlineAt(glyph) || view.getInt16(start) >= 0) return;
      let part = start + 10;
      let flags;
      do {
        flags = view.getUint16(part);
        keep.add(view.getUint16(part + 2));
        part += 4 + (flags & 1 ? 4 : 2) + (flags & 8 ? 2 : 0) + (flags & 64 ? 4 : 0) + (flags & 128 ? 8 : 0);
      } while (flags & 32);
    });
    return keep;
  };

  /** The font with only `wanted` glyphs' outlines, each under its own number. */
  const cutTo = (wanted) => {
    const keep = withParts(wanted);
    const outlines = [];
    const offsets = new DataView(new ArrayBuffer((glyphs + 1) * 4));
    let length = 0;
    for (let glyph = 0; glyph < glyphs; glyph += 1) {
      offsets.setUint32(glyph * 4, length);
      if (!keep.has(glyph)) continue;
      const outline = table('glyf').subarray(outlineAt(glyph), outlineAt(glyph + 1));
      outlines.push(outline, new Uint8Array(pad4(outline.length)));
      length += outline.length + pad4(outline.length);
    }
    offsets.setUint32(glyphs * 4, length);
    const head = table('head').slice();
    new DataView(head.buffer).setInt16(50, 1);
    const kept = [['glyf', joinBytes(outlines)], ['head', head], ['hhea', table('hhea')], ['hmtx', table('hmtx')], ['loca', new Uint8Array(offsets.buffer)], ['maxp', table('maxp')]];
    const index = new DataView(new ArrayBuffer(12 + kept.length * 16));
    const power = Math.floor(Math.log2(kept.length));
    index.setUint32(0, 0x00010000);
    [kept.length, 16 << power, power, kept.length * 16 - (16 << power)].forEach((value, place) => index.setUint16(4 + place * 2, value));
    const parts = [new Uint8Array(index.buffer)];
    let offset = index.byteLength;
    kept.forEach(([name, data], place) => {
      const record = 12 + place * 16;
      const padded = joinBytes([data, new Uint8Array(pad4(data.length))]);
      const words = new DataView(padded.buffer);
      let sum = 0;
      for (let word = 0; word < padded.length; word += 4) sum = (sum + words.getUint32(word)) >>> 0;
      [...name].forEach((letter, step) => index.setUint8(record + step, letter.charCodeAt(0)));
      index.setUint32(record + 4, sum);
      index.setUint32(record + 8, offset);
      index.setUint32(record + 12, data.length);
      parts.push(padded);
      offset += padded.length;
    });
    return joinBytes(parts);
  };

  const names = table('name');
  const nameView = new DataView(buffer, at('name'), names.length);
  const record = Array.from({ length: nameView.getUint16(2) }, (_, index) => 6 + index * 12).find((place) => nameView.getUint16(place + 6) === 6);
  const start = nameView.getUint16(4) + nameView.getUint16(record + 10);
  return {
    name: String.fromCharCode(...names.subarray(start, start + nameView.getUint16(record + 8))).replaceAll('\0', ''),
    glyphOf,
    has: (letter) => glyphOf(letter) !== 0,
    /** In thousandths of the font's size, as a PDF counts. */
    widthOf: (letter) => (view.getUint16(at('hmtx') + Math.min(glyphOf(letter), widths - 1) * 4) * 1000) / unitsPerEm,
    box: [36, 38, 40, 42].map((place) => thousandths(view.getInt16(at('head') + place))),
    ascent: thousandths(view.getInt16(at('hhea') + 4)),
    descent: thousandths(view.getInt16(at('hhea') + 6)),
    cutTo,
  };
};
