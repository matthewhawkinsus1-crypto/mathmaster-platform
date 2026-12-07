/*
 * WHAT A STUDENT TYPES INTO THE GRAPHING CALCULATOR, AS MATH
 * (Desmos-like calculator, phase 2: docs/plans/2026-12-05-desmos-like-calculator.md).
 *
 * On the STAAR test's graphing calculator a fraction is typed with "/" and
 * drawn stacked, a power with "^" and drawn raised, and the cursor stays in
 * the denominator or the exponent until the student moves out of it with the
 * right arrow. A student who has only ever typed "x^2+3" on one line meets
 * x to the power 2 + 3 on test day. So a line here is typed the same way.
 *
 * ONE LINE OF PLAIN TEXT IS STILL THE WHOLE TRUTH. What is stored, kept for
 * the assignment and read by the model (graphingCalculatorModel.js) is text:
 *
 *   y=(2)/(3)x+1      a fraction is (top)/(bottom)
 *   y=x^(2)-4         a power is ^(exponent)
 *   y=sqrt(x+1)       a root; abs(x-2) is |x − 2|
 *
 * This module reads that text into a small tree (parseMathText), and from the
 * tree come the four things the panel needs, so they cannot disagree:
 *
 *   - what is drawn (the tree itself: MathLine.jsx draws it);
 *   - where the cursor may stand (caretStops): never between "^" and "(";
 *   - what the model evaluates (evaluationText): a fraction is bracketed as a
 *     whole, so (1)/(2)x is one half of x, as it is drawn — the parser alone
 *     reads it as 1 over 2x;
 *   - what a key does (applyMathKey): "/" makes a fraction of what is before
 *     it, "^" opens an exponent, "(" brings its ")", backspace at the start of
 *     an exponent takes the exponent away and keeps what was in it.
 *
 * Text that was typed on one line (a pasted line, a line kept from before
 * this phase: "y = 1/2x + 3") is rewritten once into the form above
 * (canonicalMathText), reading "/" the way the model's parser does, so it
 * keeps its meaning.
 *
 * Pure: no DOM, no mathjs. Bounded by the caller (a line is at most
 * GRAPHING_LIMITS.maxInputLength characters).
 */

/** Names read as one piece when a bracket follows: sin(…). Longest first. */
export const MATH_FUNCTION_NAMES = Object.freeze([
  'arcsin', 'arccos', 'arctan', 'floor', 'round', 'asin', 'acos', 'atan', 'sqrt', 'cbrt', 'ceil',
  'sin', 'cos', 'tan', 'abs', 'log', 'exp', 'ln',
]);

const CLOSER = Object.freeze({ '(': ')', '{': '}' });
const CLOSERS = new Set([')', '}']);
const isLetter = (ch) => /[a-zA-Z]/.test(ch || '');
const isDigit = (ch) => /[0-9.]/.test(ch || '');
/** A character that ends a term: what is before it is not part of what follows. */
const OPERATORS = new Set(['+', '-', '*', '/', '=', '<', '>', '≤', '≥', ',', '~', ':']);
const isOperatorNode = (node) => node?.k === 'c' && OPERATORS.has(node.ch);

const flat = (text) => ({
  text,
  balanced: false,
  a: 0,
  b: text.length,
  nodes: [...text].map((ch, i) => ({ k: 'c', i, j: i + 1, ch })),
});

/**
 * Read a line into its tree.
 *
 * Nodes (every one has its place in the text, from i up to j):
 *   { k: 'c', ch, sub? }           one character (sub: a digit of a name, x1)
 *   { k: 'g', open, body, a, b }   a bracket group; its inside is a…b
 *   { k: 'f', name, arg }          name( … ): arg is a group
 *   { k: 's', exp }                ^( … ): exp is a group; null for a bare ^
 *   { k: 'q', num, den }           ( … )/( … ): both are groups
 *
 * Brackets that do not pair give a flat tree (balanced: false): every
 * character on the line, drawn as typed.
 */
export const parseMathText = (raw) => {
  const text = String(raw ?? '');
  let balanced = true;
  const functionAt = (i) => {
    const rest = text.slice(i, i + 7).toLowerCase();
    const name = MATH_FUNCTION_NAMES.find((candidate) => rest.startsWith(candidate) && text[i + candidate.length] === '(');
    return name || null;
  };
  let sequence = null;
  const group = (i) => {
    const open = text[i];
    const inner = sequence(i + 1, CLOSER[open]);
    const closed = text[inner.end] === CLOSER[open];
    if (!closed) balanced = false;
    return { k: 'g', i, j: closed ? inner.end + 1 : inner.end, open, body: inner.nodes, a: i + 1, b: inner.end };
  };
  sequence = (start, closer) => {
    const nodes = [];
    let i = start;
    while (i < text.length) {
      const ch = text[i];
      if (closer && ch === closer) break;
      if (CLOSERS.has(ch)) balanced = false;
      if (CLOSER[ch]) {
        const node = group(i);
        nodes.push(node);
        i = node.j;
        continue;
      }
      const name = isLetter(ch) ? functionAt(i) : null;
      if (name) {
        const arg = group(i + name.length);
        nodes.push({ k: 'f', i, j: arg.j, name, arg });
        i = arg.j;
        continue;
      }
      if (ch === '^' && text[i + 1] === '(') {
        const exp = group(i + 1);
        nodes.push({ k: 's', i, j: exp.j, exp });
        i = exp.j;
        continue;
      }
      if (ch === '^') {
        nodes.push({ k: 's', i, j: i + 1, exp: null });
        i += 1;
        continue;
      }
      // x1 is x with a small 1 (a name such as x1, y1), as on the test-day calculator.
      const before = nodes[nodes.length - 1];
      const sub = /[0-9]/.test(ch) && before?.k === 'c' && (isLetter(before.ch) || before.sub === true);
      nodes.push(sub ? { k: 'c', i, j: i + 1, ch, sub: true } : { k: 'c', i, j: i + 1, ch });
      i += 1;
    }
    return { nodes, end: i };
  };
  const top = sequence(0, null);
  if (!balanced) return flat(text);

  // (top)/(bottom): a "/" between two round groups is a fraction.
  const isRound = (node) => node?.k === 'g' && node.open === '(';
  const fractions = (nodes) => {
    const out = [];
    for (let n = 0; n < nodes.length; n += 1) {
      const node = nodes[n];
      const previous = out[out.length - 1];
      if (node.k === 'c' && node.ch === '/' && isRound(previous) && isRound(nodes[n + 1])) {
        out[out.length - 1] = { k: 'q', i: previous.i, j: nodes[n + 1].j, num: previous, den: nodes[n + 1] };
        n += 1;
      } else out.push(node);
    }
    out.forEach((node) => {
      if (node.k === 'g') node.body = fractions(node.body);
      else if (node.k === 'f') node.arg.body = fractions(node.arg.body);
      else if (node.k === 's' && node.exp) node.exp.body = fractions(node.exp.body);
      else if (node.k === 'q') {
        node.num.body = fractions(node.num.body);
        node.den.body = fractions(node.den.body);
      }
    });
    return out;
  };
  return { text, balanced: true, a: 0, b: text.length, nodes: fractions(top.nodes) };
};

/** The sequences inside a node: [{ nodes, a, b, owner, role }]. */
const innerSequences = (node) => {
  if (node.k === 'g') return [{ nodes: node.body, a: node.a, b: node.b, owner: node, role: 'body' }];
  if (node.k === 'f') return [{ nodes: node.arg.body, a: node.arg.a, b: node.arg.b, owner: node, role: 'arg' }];
  if (node.k === 's' && node.exp) return [{ nodes: node.exp.body, a: node.exp.a, b: node.exp.b, owner: node, role: 'exp' }];
  if (node.k === 'q') {
    return [
      { nodes: node.num.body, a: node.num.a, b: node.num.b, owner: node, role: 'num' },
      { nodes: node.den.body, a: node.den.a, b: node.den.b, owner: node, role: 'den' },
    ];
  }
  return [];
};

/**
 * Every place the cursor may stand, in order. Between two things on a line,
 * and at the start and end of the inside of a bracket, an exponent, a root
 * and each half of a fraction; never inside "sqrt(" or between "^" and "(".
 */
export const caretStops = (tree) => {
  const stops = new Set();
  const walk = ({ nodes, a }) => {
    stops.add(a);
    nodes.forEach((node) => {
      innerSequences(node).forEach(walk);
      stops.add(node.j);
    });
  };
  walk({ nodes: tree.nodes, a: tree.a });
  return [...stops].sort((x, y) => x - y);
};

/** The stop at `caret`, or the nearest one (the later of two as near). */
export const snapCaret = (tree, caret) => {
  const stops = caretStops(tree);
  const at = Math.max(0, Math.min(tree.text.length, Number(caret) || 0));
  return stops.reduce((best, stop) => (Math.abs(stop - at) <= Math.abs(best - at) ? stop : best), stops[0] ?? 0);
};

/** The sequence the cursor is in: { nodes, a, b, owner, role, index }. */
const contextAt = (tree, caret) => {
  let found = null;
  const visit = (seq) => {
    const boundaries = [seq.a, ...seq.nodes.map((node) => node.j)];
    const index = boundaries.indexOf(caret);
    if (index >= 0) found = { ...seq, index };
    seq.nodes.forEach((node) => innerSequences(node).forEach(visit));
  };
  visit({ nodes: tree.nodes, a: tree.a, b: tree.b, owner: null, role: 'top' });
  return found;
};

/*
 * LETTERS SIDE BY SIDE ARE A PRODUCT (phase 5): mx + b is m times x plus b,
 * as on the test-day calculator. A run of letters is read a word at a time:
 * a word this calculator knows (pi, a function's name) stays whole, and every
 * other letter stands alone, with its digits if it has them (x1). So 2pix is
 * 2 · pi · x, and sinx is sin · x, still refused with "Put brackets after sin".
 *
 * @returns {{ at: number, word: string, single: boolean }[]} the pieces of
 *   each run in a list of nodes: `at` is the index of the piece's first node
 */
const WORDS = Object.freeze(['pi', ...MATH_FUNCTION_NAMES].sort((a, b) => b.length - a.length));
const letterPieces = (nodes) => {
  const pieces = [];
  let index = 0;
  while (index < nodes.length) {
    const node = nodes[index];
    if (!(node.k === 'c' && isLetter(node.ch))) {
      index += 1;
      continue;
    }
    // The run of letters (and name digits) starting here.
    let end = index;
    while (end < nodes.length && nodes[end].k === 'c' && (isLetter(nodes[end].ch) || nodes[end].sub)) end += 1;
    let at = index;
    let first = true;
    while (at < end) {
      const rest = nodes.slice(at, end).map((entry) => entry.ch).join('').toLowerCase();
      const word = WORDS.find((known) => rest.startsWith(known));
      let length = word ? word.length : 1;
      while (!word && at + length < end && nodes[at + length].sub) length += 1;
      pieces.push({ at, word: rest.slice(0, length), single: !word && length === 1, first });
      first = false;
      at += length;
    }
    index = end;
  }
  return pieces;
};
const lettersToMultiply = (nodes) => new Set(letterPieces(nodes).filter((piece) => !piece.first).map((piece) => piece.at));

/** The single letters a line uses (not x1, not pi, not a function's name), in the order they appear. */
export const lettersIn = (raw) => {
  const tree = parseMathText(raw);
  const found = [];
  const visit = (nodes) => {
    letterPieces(nodes).forEach((piece) => { if (piece.single) found.push(piece.word); });
    nodes.forEach((node) => {
      if (node.k === 'g') visit(node.body);
      else if (node.k === 'f') visit(node.arg.body);
      else if (node.k === 's' && node.exp) visit(node.exp.body);
      else if (node.k === 'q') {
        visit(node.num.body);
        visit(node.den.body);
      }
    });
  };
  visit(tree.nodes);
  return [...new Set(found)];
};

/**
 * The text the model evaluates: the line as typed, with each fraction in
 * brackets of its own, so what is computed is what is drawn.
 */
export const evaluationText = (raw) => {
  // π is stored as one character (typing p, i or the π key makes it), but it
  // is a letter-word like any other here: πx is π times x, xπ is x times π.
  // So it is spelled pi BEFORE letters are split into a product; split first,
  // and "πx" became the unknown name "pix".
  const tree = parseMathText(String(raw ?? '').replace(/π/g, 'pi'));
  if (!tree.balanced) return tree.text;
  const { text } = tree;
  const print = (nodes, a, b) => {
    let out = '';
    let at = a;
    const split = lettersToMultiply(nodes);
    // 2π(x) is 2·π·x: pi is a number, never a function to call.
    const piPieces = new Set(letterPieces(nodes).filter((piece) => piece.word === 'pi').map((piece) => piece.at + 1));
    nodes.forEach((node, index) => {
      out += text.slice(at, node.i);
      // mx is m times x (phase 5): two letters side by side are a product, not one name.
      if (split.has(index)) out += '*';
      else if (node.k === 'g' && node.open === '(' && index > 0 && piPieces.has(index - 1) && at === node.i) out += '*';
      if (node.k === 'q') out += `((${print(node.num.body, node.num.a, node.num.b)})/(${print(node.den.body, node.den.a, node.den.b)}))`;
      else if (node.k === 'g') out += `${node.open}${print(node.body, node.a, node.b)}${CLOSER[node.open]}`;
      else if (node.k === 'f') out += `${text.slice(node.i, node.arg.i)}(${print(node.arg.body, node.arg.a, node.arg.b)})`;
      else if (node.k === 's' && node.exp) out += `^(${print(node.exp.body, node.exp.a, node.exp.b)})`;
      else out += text.slice(node.i, node.j);
      at = node.j;
    });
    return out + text.slice(at, b);
  };
  return print(tree.nodes, tree.a, tree.b);
};

// |x − 2| → abs(x-2): a bar opens after the start, an operator or an opening
// bracket, and closes otherwise. Bars that do not pair are left as typed.
const barsToAbs = (text) => {
  if (!text.includes('|')) return text;
  let out = '';
  let open = 0;
  for (const ch of text) {
    if (ch !== '|') {
      out += ch;
      continue;
    }
    const previous = out.slice(-1);
    if (open === 0 || previous === '' || /[+\-*/^(,=<>≤≥{]/.test(previous)) {
      out += 'abs(';
      open += 1;
    } else {
      out += ')';
      open -= 1;
    }
  }
  return open === 0 ? out : text;
};

/**
 * A line typed on one line (pasted, or kept from before), in the form this
 * calculator edits: no spaces, ^(…) for every power, (…)/(…) for every
 * fraction. "/" is read as the model's parser reads it: 2x/3y is 2x over 3y,
 * and a number over a number is a fraction of its own (1/2x is half of x).
 */
export const canonicalMathText = (raw) => {
  const typed = barsToAbs(String(raw ?? '')
    .replace(/[\s​-‏‪-‮⁠-⁯﻿]/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/[×·⋅∗]/g, '*')
    .replace(/÷/g, '/')
    .replace(/²/g, '^(2)')
    .replace(/³/g, '^(3)')
    .replace(/√\(/g, 'sqrt(')
    .replace(/√(\d+(?:\.\d+)?|[A-Za-z])/g, 'sqrt($1)')
    .replace(/<=|≦/g, '≤')
    .replace(/>=|≧/g, '≥')
    .replace(/pi/gi, 'π'));
  const tree = parseMathText(typed);
  if (!tree.balanced) return typed;
  const { text } = tree;
  const isNumberNode = (node) => node?.k === 'c' && isDigit(node.ch);
  const printNode = (node) => {
    if (node.k === 'raw') return node.text;
    if (node.k === 'q') return `(${printList(node.num.body)})/(${printList(node.den.body)})`; // eslint-disable-line no-use-before-define
    if (node.k === 'g') return `${node.open}${printList(node.body)}${CLOSER[node.open]}`; // eslint-disable-line no-use-before-define
    if (node.k === 'f') return `${text.slice(node.i, node.arg.i)}(${printList(node.arg.body)})`; // eslint-disable-line no-use-before-define
    if (node.k === 's') return node.exp ? `^(${printList(node.exp.body)})` : '^'; // eslint-disable-line no-use-before-define
    return node.ch;
  };
  const asGroup = (nodes) => (nodes.length === 1 && nodes[0].k === 'g' && nodes[0].open === '('
    ? printNode(nodes[0])
    : `(${nodes.map(printNode).join('')})`);
  function printList(source) {
    // A bare ^ takes what follows it: a number, a letter, a group, with a sign.
    let nodes = [];
    for (let n = 0; n < source.length; n += 1) {
      const node = source[n];
      if (node.k !== 's' || node.exp) {
        nodes.push(node);
        continue;
      }
      const termEnd = (from) => {
        let to = from;
        if (source[to]?.k === 'c' && source[to].ch === '-') to += 1;
        if (isNumberNode(source[to])) {
          while (isNumberNode(source[to])) to += 1;
          return to;
        }
        return source[to] && !isOperatorNode(source[to]) && source[to].k !== 's' ? to + 1 : from;
      };
      let end = termEnd(n + 1);
      if (end === n + 1) {
        nodes.push(node);
        continue;
      }
      // A power of the power belongs to it (x^-2^2 is x^(-(2^2)), the way the parser reads it).
      while (source[end]?.k === 's') {
        const next = source[end].exp ? end + 1 : termEnd(end + 1);
        if (next === end + 1 && !source[end].exp) break;
        end = next;
      }
      nodes.push({ k: 'raw', text: `^(${printList(source.slice(n + 1, end))})` });
      n = end - 1;
    }
    // A bare "/" makes a fraction of the term before it and the term after.
    for (;;) {
      const slash = nodes.findIndex((node) => node.k === 'c' && node.ch === '/');
      if (slash < 0) break;
      let start = slash;
      while (start > 0 && !isOperatorNode(nodes[start - 1])) start -= 1;
      let end = slash + 1;
      if (nodes[end]?.k === 'c' && nodes[end].ch === '-') end += 1;
      const firstOfRight = end;
      while (end < nodes.length && !isOperatorNode(nodes[end])) end += 1;
      const left = nodes.slice(start, slash);
      // 1/2x: a number over a number is the fraction; x multiplies it.
      // (Not with a sign below: 1/-2x is 1 over −2x to the parser.)
      if (left.length && left.every(isNumberNode) && firstOfRight === slash + 1 && isNumberNode(nodes[firstOfRight])) {
        end = firstOfRight;
        while (isNumberNode(nodes[end])) end += 1;
        while (nodes[end]?.k === 's' || nodes[end]?.k === 'raw') end += 1;
      }
      const right = nodes.slice(slash + 1, end);
      if (!left.length || !right.length || (right.length === 1 && right[0].k === 'c' && right[0].ch === '-')) {
        // Nothing to make a fraction of: the slash stays as typed.
        nodes = [...nodes.slice(0, slash), { k: 'raw', text: '/' }, ...nodes.slice(slash + 1)];
        continue;
      }
      nodes = [...nodes.slice(0, start), { k: 'raw', text: `${asGroup(left)}/${asGroup(right)}` }, ...nodes.slice(end)];
    }
    return nodes.map(printNode).join('');
  }
  return printList(tree.nodes);
};

const result = (text, caret) => ({ text, caret });

/**
 * What a key does to a line.
 *
 * @param text   the line (canonical form)
 * @param caret  where the cursor is (a caret stop)
 * @param key    one typed character ('7', 'x', '/', '^', '(', '|' …), or
 *               'ArrowLeft' | 'ArrowRight' | 'Home' | 'End' | 'Backspace' |
 *               'Delete', or { insert: 'sin()', inside: 4 } for a keypad key
 *               that types several characters (inside: where the cursor goes,
 *               counted from the start of what was typed)
 * @param maxLength the longest line allowed; a key that would pass it does nothing
 * @returns {{ text, caret }}
 */
export const applyMathKey = (text, caret, key, { maxLength = 120 } = {}) => {
  const tree = parseMathText(text);
  const stops = caretStops(tree);
  const at = stops.includes(caret) ? caret : snapCaret(tree, caret);
  const insert = (typed, inside = typed.length, from = at, to = at) => {
    const next = `${text.slice(0, from)}${typed}${text.slice(to)}`;
    return next.length > maxLength ? result(text, at) : result(next, from + inside);
  };
  if (key && typeof key === 'object') return insert(String(key.insert ?? ''), key.inside ?? String(key.insert ?? '').length);
  const before = stops.filter((stop) => stop < at).pop();
  const after = stops.find((stop) => stop > at);
  switch (key) {
    case 'ArrowLeft': return result(text, before ?? at);
    case 'ArrowRight': return result(text, after ?? at);
    case 'Home': return result(text, 0);
    case 'End': return result(text, text.length);
    default:
  }
  const context = tree.balanced ? contextAt(tree, at) : { nodes: tree.nodes, a: 0, b: text.length, owner: null, role: 'top', index: at };
  if (!context) return result(text, at);
  const previous = context.nodes[context.index - 1] || null;
  const next = context.nodes[context.index] || null;

  if (key === 'Backspace') {
    if (previous) {
      // One character goes; a fraction, a power or a bracket is stepped into.
      if (previous.k === 'c' || (previous.k === 's' && !previous.exp)) return insert('', 0, previous.i, previous.j);
      return result(text, before ?? at);
    }
    const { owner, role } = context;
    if (!owner) return result(text, at);
    const inside = (g) => text.slice(g.a, g.b);
    // At the start of a fraction's bottom: the fraction goes, its parts stay.
    if (role === 'den') return insert(`${inside(owner.num)}${inside(owner.den)}`, inside(owner.num).length, owner.i, owner.j);
    if (role === 'num') {
      if (!inside(owner.num) && !inside(owner.den)) return insert('', 0, owner.i, owner.j);
      return result(text, owner.i);
    }
    // At the start of an exponent, a root or a bracket: it goes, what is inside stays.
    const g = role === 'body' ? owner : role === 'arg' ? owner.arg : owner.exp;
    return insert(inside(g), 0, owner.i, owner.j);
  }
  if (key === 'Delete') {
    if (next && next.k === 'c') return insert('', 0, next.i, next.j);
    return result(text, after ?? at);
  }
  if (typeof key !== 'string' || key.length !== 1 || key === ' ') return result(text, at);

  if (key === '(') return insert('()', 1);
  if (key === '{') return insert('{}', 1);
  if (key === ')' || key === '}') {
    // Typing the bracket that is already there steps over it.
    return text[at] === key ? result(text, after ?? at) : result(text, at);
  }
  if (key === '|') {
    if (context.owner?.k === 'f' && context.owner.name === 'abs' && at === context.b) return result(text, after ?? at);
    return insert('abs()', 4);
  }
  if (key === '^') {
    if (!previous || isOperatorNode(previous)) return result(text, at);
    return insert('^()', 2);
  }
  if (key === '/' || key === '÷') {
    // The term before the cursor becomes the top of a fraction.
    let start = context.index;
    while (start > 0 && !isOperatorNode(context.nodes[start - 1])) start -= 1;
    const run = context.nodes.slice(start, context.index);
    if (!run.length) return insert('()/()', 1);
    const from = run[0].i;
    const top = text.slice(from, at);
    if (run.length === 1 && run[0].k === 'g' && run[0].open === '(') return insert('/()', 2);
    return insert(`(${top})/()`, top.length + 4, from, at);
  }
  if (key === '=' && previous?.k === 'c' && (previous.ch === '<' || previous.ch === '>')) {
    return insert(previous.ch === '<' ? '≤' : '≥', 1, previous.i, previous.j);
  }
  if (key === '×') return insert('*');
  if (key === '−') return insert('-');
  const typed = insert(key);
  if (typed.text === text || !isLetter(key)) return typed;
  // Words that are a symbol: sqrt opens a root, pi is π.
  const upTo = typed.text.slice(0, typed.caret);
  if (/sqrt$/i.test(upTo)) return insert('sqrt()', 5, typed.caret - 4, typed.caret - 1);
  if (/pi$/i.test(upTo)) return insert('π', 1, typed.caret - 2, typed.caret - 1);
  return typed;
};

/** A character as it is drawn: a real minus sign, a dot for times. */
export const mathGlyph = (ch) => ({ '-': '−', '*': '·', '<': '<', '>': '>' }[ch] || ch);

/** How a line reads aloud: "y = fraction 2 over 3 end fraction x + 1". */
export const spokenMathText = (raw) => {
  const tree = parseMathText(raw);
  const words = { '-': ' minus ', '+': ' plus ', '*': ' times ', '=': ' equals ', '<': ' is less than ', '>': ' is greater than ', '≤': ' is less than or equal to ', '≥': ' is greater than or equal to ', '~': ' is modeled by ', 'π': 'pi', '/': ' divided by ' };
  const say = (nodes) => nodes.map((node) => {
    if (node.k === 'q') return ` fraction ${say(node.num.body)} over ${say(node.den.body)} end fraction `;
    if (node.k === 's') return node.exp ? ` to the power ${say(node.exp.body)} end power ` : ' to the power ';
    if (node.k === 'f' && node.name === 'sqrt') return ` square root of ${say(node.arg.body)} end root `;
    if (node.k === 'f' && node.name === 'abs') return ` absolute value of ${say(node.arg.body)} end absolute value `;
    if (node.k === 'f') return ` ${node.name} of ${say(node.arg.body)} `;
    if (node.k === 'g') return ` open bracket ${say(node.body)} close bracket `;
    return words[node.ch] ?? node.ch;
  }).join('');
  return say(tree.nodes).replace(/\s+/g, ' ').trim();
};
