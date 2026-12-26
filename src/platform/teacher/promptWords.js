// A question's prompt on one line of plain characters, for a teacher's live tile.
//
// A tile shows the first 80 characters the student's device sent, so the code
// for a formula stood there as code ("$\sqrt{20} = 10$"), often cut in half.
// Plain characters, on one line, without the maths editor. This arrives after
// Home has drawn (components/teacher/PromptLine.jsx, app/teacher/teacherPanels.js).
import { isMathSegment, splitMathSegments, toPlainMath } from '../../components/common/mathSegments.js';

const simple = (text) => /^\s*-?(?:\d+(?:\.\d+)?|[A-Za-z])\s*$/.test(text);
const bracketed = (text) => (simple(text) ? text.trim() : `(${text.trim()})`);

// An amount of money keeps its "$"; any other "$" left alone opens a formula cut before its end.
const HALF_FORMULA = /(?<!\\)\$(?!\d[\d,]*(?:\.\d+)?(?![\w^\\])).*$/s;

// Roots and powers first, so a fraction that holds one is still read as a fraction.
// One fraction stays one: (x + 1)/2, never x + 1/2; and (1/2)x, never 1/2x.
const oneLine = (formula) => {
  let text = formula.replace(/\{\{[^{}]*\}\}/g, '____').replace(/\^\{(\w+)\}/g, '^$1');
  for (let before = ''; before !== text;) {
    before = text;
    text = text
      .replace(/\\sqrt\s*\{(\d+|[A-Za-z])\}/g, '√$1')
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)')
      .replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}(\s*[A-Za-z0-9(])?/g, (match, over, under, next) => {
        const fraction = `${bracketed(over)}/${bracketed(under)}`;
        return next ? `(${fraction})${next.trim()}` : fraction;
      });
  }
  // A formula one line cannot hold is left out, not shown as code.
  return /\\[A-Za-z]/.test(toPlainMath(text)) ? '…' : text;
};

export const promptWords = (prompt, { limit = 0 } = {}) => {
  let text = String(prompt ?? '');
  const cut = limit > 0 && text.length >= limit;
  if (cut) text = text.slice(0, limit);
  const segments = splitMathSegments(text);
  text = segments
    .map((segment, index) => {
      if (isMathSegment(segment)) return oneLine(segment);
      const words = index === segments.length - 1 ? segment.replace(HALF_FORMULA, '') : segment;
      return words.replace(/\{\{[^{}]*\}\}/g, '____');
    })
    .join('');
  const words = toPlainMath(text).replace(/\\\$/g, '$').replace(/\s+/g, ' ').trim();
  return cut && words ? `${words}…` : words;
};
