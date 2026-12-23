// The product's own renderer on a bare page, with the site's own stylesheets. No Firebase, no sign-in.
import { generateAssignmentWorksheetPdfBlob } from '@tree/src/platform/resources/assignmentWorksheetPdf.js';
window.makePdf = async (model) => {
  const t = performance.now(); const r = await generateAssignmentWorksheetPdfBlob(model);
  const u = new Uint8Array(await r.blob.arrayBuffer()); let s = '';
  for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
  return { b64: btoa(s), pages: r.pageCount, ms: performance.now() - t };
};

window.ready = true;
