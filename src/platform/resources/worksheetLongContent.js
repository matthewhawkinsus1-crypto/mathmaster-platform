/*
 * A TEACHER'S OWN CONTENT, HOWEVER LONG OR WIDE, KEPT ON THE PAGE.
 *
 * The built-in lessons are written to a size. A teacher's own lesson may hold
 * a two-page story, a web address, a formula of thirty terms, a table of a
 * whole year or a picture. Here each is divided so that nothing runs off the
 * paper: words into pieces that may part between two pages, a formula at its
 * own plus signs, a table into as many as it needs, its first column on each.
 *
 * Nothing here draws or measures: assignmentWorksheetPdf.js and
 * assignmentWorksheetVisuals.js do.
 */
const LONG_WORD = 25;
const REST = 8;
const MAY_BREAK = '\u200b';

/** Words, with a place to break in any word too long for a line ("https://…"). */
export const breakLongWords = (text, longest = LONG_WORD) => String(text ?? '')
  .replace(new RegExp(`\\S{${longest},}`, 'g'), (word) => word.match(new RegExp(`.{1,${REST}}`, 'gu')).join(MAY_BREAK));

/** Words as pieces of a line or a sentence each. Joined, they are the words. */
export const wordPieces = (text, longest = 240) => (String(text ?? '').match(/[^\n]*\n|[^\n]+$/g) ?? [])
  .flatMap((line) => line.match(/.+?(?:[.!?]["'”’)]*\s+|$)|\s+/gsu) ?? [])
  .flatMap((sentence) => (sentence.length <= longest ? [sentence] : sentence.match(new RegExp(`.{1,${longest}}(?:\\s+|$)|\\S+\\s*`, 'gsu'))));

/** A formula parted before each +, − or relation that stands outside every bracket. */
export const formulaPieces = (latex) => {
  const pieces = [''];
  let depth = 0;
  for (const token of String(latex ?? '').match(/\\[a-zA-Z]+|\\.|[^\\]/gsu) ?? []) {
    if (/^(?:[{([]|\\left|\\begin|\\\{)$/.test(token)) depth += 1;
    else if (/^(?:[})\]]|\\right|\\end|\\\})$/.test(token)) depth -= 1;
    const starts = depth === 0 && /^(?:[-+=<>−]|\\(?:le|ge|leq|geq|lt|gt|approx|pm|cdot|times))$/.test(token);
    // A sign with a term before it; "= −3" keeps its minus.
    if (starts && /[^\s=<>+\-−]\s*$/.test(pieces.at(-1))) pieces.push(`{}${token}`);
    else pieces[pieces.length - 1] += token;
  }
  return depth === 0 ? pieces : [String(latex ?? '')];
};

const WORD_WIDTH = 0.6;
const CELL_PADDING = 14;
const SIZES = [12, 11, 10];
const CELL_WORD = 16;

const longestWord = (text) => Math.max(1, ...String(text ?? '').split(/[\s\u200b]+/).map((word) => word.length));

/**
 * How a table of `cells` (its headings first) is set in `width`: the size of
 * its letters, and the tables it takes, each a list of its columns and their
 * widths. One that fits evenly is set evenly (`widths` null).
 */
export const tableSetting = (cells, width) => {
  const count = Math.max(0, ...cells.map((row) => row.length));
  const columns = Array.from({ length: count }, (_, index) => index);
  const words = columns.map((index) => Math.max(...cells.map((row) => Math.min(CELL_WORD, longestWord(row[index])))));
  const room = (index, size) => words[index] * size * WORD_WIDTH + CELL_PADDING;
  const sum = (list, size) => list.reduce((total, index) => total + room(index, size), 0);
  if (columns.every((index) => room(index, SIZES[0]) <= width / count)) return { size: SIZES[0], tables: [{ columns, widths: null }] };

  const texts = columns.map((index) => Math.max(...cells.map((row) => String(row[index] ?? '').length)));
  const share = (list, size) => {
    const spare = Math.max(0, width - sum(list, size));
    const length = list.reduce((total, index) => total + texts[index], 0) || 1;
    return list.map((index) => (100 * (room(index, size) + (spare * texts[index]) / length)) / (sum(list, size) + spare));
  };
  const size = SIZES.find((each) => sum(columns, each) <= width);
  if (size) return { size, tables: [{ columns, widths: share(columns, size) }] };

  const small = SIZES[1];
  const most = width - room(0, small);
  const groups = [[]];
  columns.slice(1).forEach((index) => {
    if (groups.at(-1).length && sum([...groups.at(-1), index], small) > most) groups.push([]);
    groups.at(-1).push(index);
  });
  return { size: small, tables: groups.map((group) => ({ columns: [0, ...group], widths: share([0, ...group], small) })) };
};

export const cellWords = (text) => breakLongWords(text, CELL_WORD + 1);

/* ---- a picture, which the platform keeps no place for ---- */

const PICTURE = /!\[([^\]\n]*)\]\([^)\s]*(?:\s+"[^"]*")?\)|<img\b[^>]*>/gi;
const wordsFor = (alt) => (String(alt ?? '').trim() ? `[A picture that is not on this sheet: ${String(alt).trim()}]` : '[A picture that is not on this sheet]');

/** Words with the code of a picture in them ("![A ramp](data:…)"): said, not printed as code. */
export const pictureCodeAsWords = (text) => String(text ?? '')
  .replace(PICTURE, (code, alt) => wordsFor(alt ?? code.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i)?.slice(1).find(Boolean)));

const isPicture = (value) => Boolean(value) && (typeof value === 'object'
  ? value.type === 'image' || Boolean(value.src || value.url)
  : /^(?:data:image\/|https?:|\/)/i.test(String(value)));
const pictureIn = (holder) => [holder?.image, holder?.imageUrl, holder?.picture].find(isPicture);

/** What is said of a question's pictures, none of which a sheet can hold: one line each. */
export const picturesNotPrinted = (question = {}) => {
  const own = [pictureIn(question), question.visual?.type === 'image' ? question.visual : null].filter(Boolean);
  const choices = [question.options, question.choices].flatMap((list) => (Array.isArray(list) ? list : [])).filter(pictureIn);
  return [
    ...own.map((picture) => wordsFor(picture.alt ?? question.imageAlt).slice(1, -1)),
    ...(choices.length ? ['The choices have pictures that are not on this sheet'] : []),
  ].map((line) => `${line}. Ask your teacher for ${line.startsWith('The') ? 'them' : 'it'}.`);
};
