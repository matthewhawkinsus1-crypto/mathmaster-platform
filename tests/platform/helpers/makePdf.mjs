// A tiny PDF writer for tests: pages of text lines in Helvetica, a valid cross-reference table. No library.
// `flate`: each page's content is one FlateDecode stream, as most real files have. `extraObjects`: whole objects added as written.
import zlib from 'node:zlib';

export const makePdf = (pages, { claimPages = null, flate = false, extraObjects = [] } = {}) => {
  const objects = [];
  const add = (body) => { objects.push(body); return objects.length; };
  const catalog = add('<< /Type /Catalog /Pages 2 0 R >>');
  add('PLACEHOLDER');
  const font = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const kids = [];
  for (const lines of pages) {
    const stream = `BT /F1 12 Tf 72 720 Td 14 TL ${lines.map((line) => `(${String(line).replace(/([()\\])/g, '\\$1')}) Tj T*`).join(' ')} ET`;
    const content = flate
      ? (() => { const packed = zlib.deflateSync(Buffer.from(stream, 'latin1')).toString('latin1'); return add(`<< /Length ${packed.length} /Filter /FlateDecode >>\nstream\n${packed}\nendstream`); })()
      : add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const page = add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${content} 0 R /Resources << /Font << /F1 ${font} 0 R >> >> >>`);
    kids.push(page);
  }
  extraObjects.forEach((body) => add(body));
  objects[1] = `<< /Type /Pages /Kids [${kids.map((id) => `${id} 0 R`).join(' ')}] /Count ${claimPages ?? kids.length} >>`;
  let out = '%PDF-1.4\n';
  const offsets = [];
  objects.forEach((body, index) => { offsets.push(out.length); out += `${index + 1} 0 obj\n${body}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}`;
  out += `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
};
