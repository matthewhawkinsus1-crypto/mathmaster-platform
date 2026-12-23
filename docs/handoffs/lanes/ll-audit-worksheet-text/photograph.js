// Stands where html2canvas stands. Same photograph, minus the other pages of the document: html2canvas copies the whole
// document for each page, which makes a 28-page sheet cost 28 times 28 pages. That the bytes are the same is checked, not assumed
// (print.mjs run with WHOLE=1 against without). It also keeps each page's laid-out HTML, for the extractor's own control.
import real from 'real-html2canvas';
window.keptPages = [];
export default (page, options) => {
  if (window.keepHtml) window.keptPages.push(page.outerHTML);
  if (window.layoutOnly) { const c = document.createElement('canvas'); c.width = 1; c.height = 1; return Promise.resolve(c); }
  return real(page, window.wholeDocument ? options : { ...options, ignoreElements: (el) => el.parentElement === page.parentElement && el !== page && el.parentElement !== document.body });
};
