/*
 * READS A PDF BACK, for the tests of the one the worksheet writes.
 *
 * Shares no code with the writer, so a fault in one is not hidden by the same
 * fault in the other. It follows the file from its index (a wrong offset
 * throws), runs each page's drawing commands, and says for every piece of
 * text what it reads as, and whether a person looking at the page would see it.
 */
import { inflateSync } from 'node:zlib';

const hexText = (hex) => { const units = hex.replace(/\s/g, '').match(/.{4}/g) || []; return String.fromCharCode(...units.map((unit) => parseInt(unit, 16))); };
const utf16 = (hex) => hexText(hex).replace(/^\uFEFF/, '');

export const readPdf = (bytes) => {
  const file = Buffer.from(bytes).toString('latin1');
  const start = Number(/startxref\n(\d+)\n%%EOF$/.exec(file)?.[1]);
  if (!file.startsWith('%PDF-') || !file.startsWith('xref\n', start)) throw new Error('no index where the file says it is');
  const offsets = [...file.slice(start).matchAll(/^(\d{10}) 00000 n $/gm)].map((match) => Number(match[1]));
  const objects = new Map(offsets.map((offset, index) => {
    const head = `${index + 1} 0 obj\n`;
    if (!file.startsWith(head, offset)) throw new Error(`object ${index + 1} is not where the index says`);
    const from = offset + head.length;
    const dictEnd = file.indexOf('\nstream\n', from);
    const end = file.indexOf('\nendobj', from);
    if (dictEnd < 0 || dictEnd > end) return [index + 1, { dict: file.slice(from, end) }];
    const dict = file.slice(from, dictEnd);
    const length = Number(/\/Length (\d+)/.exec(dict)[1]);
    const raw = Buffer.from(bytes.subarray(dictEnd + 8, dictEnd + 8 + length));
    if (!file.startsWith('\nendstream', dictEnd + 8 + length)) throw new Error(`object ${index + 1} has a wrong length`);
    return [index + 1, { dict, raw, data: dict.includes('/FlateDecode') ? inflateSync(raw) : raw }];
  }));
  const ref = (dict, key) => objects.get(Number(new RegExp(`/${key} (\\d+) 0 R`).exec(dict)?.[1]));
  const refs = (list) => [...String(list).matchAll(/(\d+) 0 R/g)].map((match) => Number(match[1]));
  const trailer = file.slice(file.lastIndexOf('trailer'));
  const root = ref(trailer, 'Root');
  const info = ref(trailer, 'Info')?.dict || '';

  const fontOf = (id) => {
    const font = objects.get(id);
    const reads = new Map([...(ref(font.dict, 'ToUnicode')?.data.toString('latin1') || '').matchAll(/^<((?:[0-9a-f]{2}){1,2})> <([0-9a-f]+)>$/gm)].map((match) => [match[1], hexText(match[2])]));
    const inner = font.dict.includes('/DescendantFonts') ? objects.get(refs(/DescendantFonts\[(.*?)\]/.exec(font.dict)[1])[0]) : null;
    const file2 = inner && ref(ref(inner.dict, 'FontDescriptor').dict, 'FontFile2');
    const widths = (/\/W\[1\[(.*?)\]\]/.exec(inner?.dict || '')?.[1] || /\/Widths\[(.*?)\]/.exec(font.dict)?.[1] || '').split(' ').map(Number);
    return { digits: inner ? 4 : 2, widths, glyphs: inner ? ref(inner.dict, 'CIDToGIDMap').data : null, name: /BaseFont\/([^/>\s]+)/.exec(font.dict)[1], reads, file: file2?.data || null };
  };

  const pages = refs(/\/Kids\[(.*?)\]/.exec(ref(root.dict, 'Pages').dict)[1]).map((id) => {
    const { dict } = objects.get(id);
    const resources = ref(dict, 'Resources')?.dict || dict;
    const fonts = new Map([...(/\/Font<<(.*?)>>\/?/s.exec(resources)?.[1] || '').matchAll(/\/([\w-]+) (\d+) 0 R/g)].map((match) => [match[1], fontOf(Number(match[2]))]));
    const images = new Map([...(/\/XObject<<(.*?)>>/s.exec(resources)?.[1] || '').matchAll(/\/([\w-]+) (\d+) 0 R/g)].map((match) => [match[1], objects.get(Number(match[2]))]));
    const runs = [];
    const drawn = [];
    let state = { mode: 0, fill: null, font: null, size: 0, spacing: 0, alpha: 1, at: [1, 0, 0, 1, 0, 0] };
    const saved = [];
    const inside = [];
    const commands = ref(dict, 'Contents').data.toString('latin1');
    let operands = [];
    for (const [token] of commands.matchAll(/\[(?:<[0-9a-f]*>|[^\]<])*\]|<<(?:<[^<>]*>|[^<>])*>>|<[0-9A-Fa-f]*>|\((?:[^()\\]|\\.)*\)|\/[\w-]+|[-+.\d]+|[A-Za-z*]+/g)) {
      if (!/^[A-Za-z*]+$/.test(token)) { operands.push(token); continue; }
      const numbers = operands.map(Number);
      if (token === 'q') saved.push({ ...state });
      else if (token === 'Q') { if (!saved.length) throw new Error('Q with nothing saved'); state = saved.pop(); }
      else if (token === 'Tr') [state.mode] = numbers;
      else if (token === 'rg') state.fill = numbers;
      else if (token === 'Tc') [state.spacing] = numbers;
      else if (token === 'gs') { const see = new RegExp(`/${operands[0].slice(1)}<</ca ([\\d.]+)>>`).exec(resources); if (see) state.alpha = Number(see[1]); }
      else if (token === 'Tf') { state.font = operands[0].slice(1); state.size = Number(operands[1]); }
      else if (token === 'Tm') state.at = numbers;
      else if (token === 'BDC' || token === 'BMC') inside.push({ tag: operands[0].slice(1), says: /\/ActualText <([0-9A-Fa-f]*)>/.exec(operands[1] || ''), mcid: /\/MCID (\d+)/.exec(operands[1] || '')?.[1] });
      else if (token === 'EMC') { if (!inside.length) throw new Error('EMC with nothing open'); inside.pop(); }
      else if (token === 'Tj' || token === 'TJ') {
        const face = fonts.get(state.font);
        const codes = [...operands[0].matchAll(/<([0-9a-f]*)>/g)].map((match) => match[1]).join('').match(new RegExp(`.{${face?.digits || 4}}`, 'g')) || [];
        const replaced = inside.filter(({ says }) => says).map(({ says }) => says);
        runs.push({
          text: codes.map((code) => face?.reads.get(code) ?? '\uFFFD').join(''),
          says: replaced.length ? replaced[0] : null,
          visible: state.mode === 0 && codes.every((code) => !/^0+$/.test(code)) && Math.min(...(state.fill || [0])) < 0.93 && state.alpha > 0.1 && state.size * Math.hypot(state.at[2], state.at[3]) >= 3,
          mcid: inside.find(({ mcid }) => mcid !== undefined)?.mcid ?? null,
          x: state.at[4], y: state.at[5], size: state.size, font: state.font, spacing: state.spacing, alpha: state.alpha, codes, places: operands[0],
        });
      } else if (token === 'Do') {
        const object = images.get(operands[0].slice(1));
        if (!object) throw new Error(`no picture ${operands[0]}`);
        drawn.push({ picture: operands[0].slice(1), stencil: object.dict.includes('/ImageMask true'), ink: object.data.some((byte) => byte !== 0), fill: state.fill, says: inside.find(({ says }) => says)?.says ?? null, dict: object.dict });
      } else if (['f', 'f*', 'S', 'B', 'B*'].includes(token)) drawn.push({ shape: token });
      operands = [];
    }
    if (saved.length || inside.length) throw new Error('the page leaves something open');
    // What select and copy give: a replaced stretch once, by its replacement.
    let text = ''; let last = null;
    runs.forEach((run) => { if (run.says) { if (run.says !== last) text += utf16(run.says[1]); last = run.says; } else { text += run.text; last = null; } });
    return { text, runs, drawn, fonts, commands };
  });

  const pageIds = refs(/\/Kids\[(.*?)\]/.exec(ref(root.dict, 'Pages').dict)[1]);
  const markText = new Map();
  pages.forEach((page, index) => {
    const last = new Map();
    page.runs.forEach((run) => {
      if (run.mcid === null) return;
      const key = `${pageIds[index]}:${run.mcid}`;
      const add = run.says ? (last.get(key) === run.says ? '' : utf16(run.says[1])) : run.text;
      last.set(key, run.says);
      markText.set(key, (markText.get(key) || '') + add);
    });
  });
  const branch = (id) => {
    const { dict } = objects.get(id);
    // A tag that names a piece no page holds is a tag that says nothing.
    [...dict.matchAll(/\/Pg (\d+) 0 R\/MCID (\d+)/g)].forEach(([, page, piece]) => { if (!pages[pageIds.indexOf(Number(page))]?.commands.includes(`/MCID ${piece}>> BDC`)) throw new Error(`no piece ${piece} on its page`); });
    const alt = /\/Alt <([0-9A-Fa-f]*)>/.exec(dict);
    const kids = [...(/\/K\[(.*)\]/s.exec(dict)?.[1] || '').matchAll(/<<\/Type\/MCR\/Pg (\d+) 0 R\/MCID (\d+)>>|(\d+) 0 R/g)].map((match) => (match[3] ? branch(Number(match[3])) : markText.get(`${match[1]}:${match[2]}`) || ''));
    return { tag: /\/S\/(\w+)/.exec(dict)[1], id, scope: /\/Scope\/(\w+)/.exec(dict)?.[1] || null, alt: alt ? utf16(alt[1]) : null, kids };
  };
  const tree = ref(root.dict, 'StructTreeRoot');
  // The way back, from a page's piece to its tag: what a reader follows when a person taps a word.
  const wayBack = tree ? [...ref(tree.dict, 'ParentTree').dict.matchAll(/(\d+)\[([^\]]*)\]/g)].map((match) => refs(match[2])) : [];
  const property = (key) => { const match = new RegExp(`/${key} ?<([0-9A-Fa-f]*)>`).exec(info); return match ? utf16(match[1]) : null; };
  return {
    pages,
    text: pages.map((page) => page.text).join('\n'),
    title: property('Title'),
    properties: [...info.matchAll(/\/(\w+) ?[<(]/g)].map((match) => match[1]).filter((key) => key !== 'FEFF'),
    language: /\/Lang ?\(([^)]*)\)/.exec(root.dict)?.[1] || null,
    tree: tree ? branch(Number(/\/K (\d+) 0 R/.exec(tree.dict)[1])) : null,
    wayBack,
    objects,
  };
};

/** The tag tree as a screen reader goes through it: [tag, what is read]. */
export const readAloud = (node, out = []) => {
  if (node.alt) { out.push([node.tag, node.alt]); return out; }
  const words = node.kids.filter((kid) => typeof kid === 'string').join('');
  if (words.trim()) out.push([node.tag, words.replace(/\s+/g, ' ').trim()]);
  node.kids.filter((kid) => typeof kid !== 'string').forEach((kid) => readAloud(kid, out));
  return out;
};
