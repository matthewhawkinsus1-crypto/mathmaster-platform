/*
 * ONE FUNCTION, HOWEVER ITS NAME IS WRITTEN (GRADER-FUNCTION-NAME-FORMS).
 *
 * The answer box writes `\sin\left(x\right)`, `\sin x` and `\ln5`; keys are
 * typed `sin(x)`, `ln(5)`. The student was marked wrong for the key's own
 * answer. Here each function with its argument is read as one thing and
 * written as one letter found nowhere in either text, the same letter only for
 * the same name, base and argument:
 *
 *   2\sin x+1  against  1+2sin(x)      2q+1  against  1+2q
 *   \sin 2x    against  2sin(x)        q     against  2w
 *
 * so the comparison that follows never sees s, i and n as letters, and can
 * only call two answers one when they are, whatever the function is.
 *
 * Two forms are one function by definition: `\sin^{-1}(x)` is arcsin(x), and
 * `\sin^{2}x` is (sin x)^2.
 *
 * An argument with no brackets is read only when nothing about it is in doubt:
 * a number, a letter or a number times a letter (or one fraction or root),
 * then the end, a sign, a relation, a closing bracket or another function.
 * `\sin x^2`, `\sin xy`, `\ln x/2` and `xsin(x)` are not read: null, and the
 * verdict is what it was.
 */
const NAMES = 'arcsin|arccos|arctan|arccsc|arcsec|arccot|sin|cos|tan|csc|sec|cot|log|ln';
const headPattern = () => new RegExp(
  `\\\\(?:operatorname|mathrm|text)\\s*\\{\\s*(${NAMES})\\s*\\}|\\\\(${NAMES})(?![A-Za-z])|(?<![A-Za-z\\\\])(${NAMES})(?![A-Za-z])`, 'g',
);
const HAS_INVERSE = /^(?:sin|cos|tan|csc|sec|cot)$/;
const CLOSERS = { '(': ')', '{': '}' };
// Never e or i (numbers), f, g or h (functions), u or n (union, intersection).
const LETTERS = 'qwzkjvbdmtsrpyxcalo';
const GREEK = '\\\\(?:pi|theta|alpha|beta|phi)(?![A-Za-z])|[πθαβφ]';
const PLAIN_ARGUMENT = new RegExp(`^(?:\\d+(?:\\.\\d+)?\\s*(?:${GREEK}|[A-Za-z](?![A-Za-z]))?|${GREEK}|[A-Za-z](?![A-Za-z]))(?:\\s*(?:°|\\\\degree(?![A-Za-z])|\\^\\s*(?:\\\\circ(?![A-Za-z])|\\{\\s*\\\\circ\\s*\\})))?`);
const ENDS_AN_ARGUMENT = new RegExp(`^\\s*(?:$|[-+=<>≤≥≠)}\\]|−–—]|\\\\(?:leq?|geq?|neq?|lt|gt|approx)(?![A-Za-z])|\\\\?(?:${NAMES})(?![A-Za-z]))`);

/** The text inside the bracket opening at `open`, and where it ends, or null. */
const group = (text, open) => {
  const close = CLOSERS[text[open]];
  let depth = 0;
  for (let at = open; at < text.length; at += 1) {
    if (text[at] === text[open]) depth += 1;
    else if (text[at] === close) { depth -= 1; if (depth === 0) return { body: text.slice(open + 1, at), end: at + 1 }; }
  }
  return null;
};
const skipSpaces = (text, from) => { let at = from; while (/\s/.test(text[at] || '')) at += 1; return at; };

/** The `_…` or `^…` at `at`: braced, bracketed, or one run a person would read. */
const script = (text, at, command) => {
  const start = skipSpaces(text, at + 1);
  if (text[start] === '{' || text[start] === '(') return group(text, start);
  // `\log_28` is base 2 of 8 to LaTeX; `log_10(` and `\log_10(` name base 10.
  const run = /^-?\d+(?=\s*\()/.exec(text.slice(start)) || (command ? /^(?:-1|[A-Za-z0-9])/ : /^(?:-?\d+|[A-Za-z])(?=\s)/).exec(text.slice(start));
  return run && { body: run[0], end: start + run[0].length };
};

const argumentAt = (text, from, command) => {
  const at = skipSpaces(text, from);
  if (text[at] === '(') return group(text, at);
  if (!command && at === from) return null;
  let read = null;
  if (text[at] === '{') read = group(text, at);
  const part = /^\\(?:[dt]?frac|sqrt)\s*(?=\{)/.exec(text.slice(at));
  if (part) {
    read = group(text, at + part[0].length);
    if (read && part[0].includes('frac')) read = text[skipSpaces(text, read.end)] === '{' ? group(text, skipSpaces(text, read.end)) : null;
    if (read) read = { body: text.slice(at, read.end), end: read.end };
  } else if (!read) {
    const plain = PLAIN_ARGUMENT.exec(text.slice(at));
    read = plain && { body: plain[0], end: at + plain[0].length };
  }
  return read && ENDS_AN_ARGUMENT.test(text.slice(read.end)) ? read : null;
};

/** `text` with every function and its argument as one letter, or null when one is in doubt. */
const functionsAsLetters = (text, letterFor) => {
  const pattern = headPattern();
  let out = '';
  let from = 0;
  for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
    let name = match[1] || match[2] || match[3];
    const command = !match[3];
    let at = pattern.lastIndex;
    let base = '';
    let power = '';
    for (let next = skipSpaces(text, at); text[next] === '_' || text[next] === '^'; next = skipSpaces(text, at)) {
      const read = script(text, next, command);
      if (!read) return null;
      if (text[next] === '_') {
        if (name !== 'log' || base || !read.body.trim()) return null;
        base = read.body.replace(/\s+/g, '');
      } else {
        if (power) return null;
        power = read.body.replace(/[−–—]/g, '-').replace(/\s+/g, '');
      }
      at = read.end;
    }
    const argument = argumentAt(text, at, command);
    if (!argument || !argument.body.trim()) return null;
    if (power === '-1' && HAS_INVERSE.test(name)) { name = `arc${name}`; power = ''; }
    if (power && (!/^[1-9]\d?$/.test(power) || /^\s*\^/.test(text.slice(argument.end)))) return null;
    const inside = functionsAsLetters(argument.body, letterFor);
    const letter = inside === null ? null : letterFor(name, base === '10' ? '' : base, inside);
    if (!letter) return null;
    out += `${text.slice(from, match.index)} ${letter}${power ? `^{${power}}` : ''} `;
    from = argument.end;
    pattern.lastIndex = from;
  }
  return out + text.slice(from);
};

/**
 * Both texts with their functions as letters, or null when there is none to
 * read or one is in doubt. `same` compares two arguments.
 */
export const functionNamesAsLetters = (left, right, same) => {
  const texts = [left, right].map((value) => String(value ?? '').replace(/\\(?:left|right)(?![A-Za-z])/g, ''));
  if (!texts.every((text) => headPattern().test(text))) return null;
  const free = [...LETTERS].filter((letter) => !texts.some((text) => text.toLowerCase().includes(letter)));
  const seen = [];
  const letterFor = (name, base, argument) => {
    const known = seen.find((entry) => entry.name === name && entry.base === base && same(entry.argument, argument));
    if (known) return known.letter;
    if (seen.length >= free.length) return null;
    seen.push({ name, base, argument, letter: free[seen.length] });
    return free[seen.length - 1];
  };
  const read = texts.map((text) => functionsAsLetters(text, letterFor));
  return read.includes(null) ? null : read;
};
