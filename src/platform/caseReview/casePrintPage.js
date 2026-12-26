/*
 * The margins of the printed case review. A page can leave the pile it was
 * printed in, so each one carries the title, the student and its number.
 * Page 1 has the title and the student at its head already.
 *
 * CSS margin boxes: a browser without them prints as before. Their colour is
 * the root element's, which caseReview.css makes black while this prints.
 */
const cssText = (value) => `"${String(value ?? '').replace(/[^\p{L}\p{N} ,.()'-]/gu, (mark) => `\\${mark.codePointAt(0).toString(16)} `)}"`;

export const casePrintPageCss = ({ title, studentName, studentId }) => {
  const box = 'font: 9pt Arial, sans-serif;';
  return `@page {
  margin: 0.7in 0.5in 0.6in;
  @top-left { content: ${cssText(title)}; ${box} }
  @top-right { content: ${cssText(`${studentName} (ID ${studentId})`)}; ${box} }
  @bottom-right { content: "Page " counter(page) " of " counter(pages); ${box} }
}
@page :first {
  @top-left { content: none; }
  @top-right { content: none; }
}`;
};
