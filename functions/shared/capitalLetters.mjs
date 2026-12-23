import { sameFormulaValue } from './literalFormulaEquivalence.mjs';

/*
 * A CAPITAL COUNTS WHERE THE KEY USES THE LETTER BOTH WAYS
 * (CAPITALS-COUNT-IN-EVERY-ANSWER).
 *
 * The platform reads a typed answer without its capitals, so `a/l` is right
 * for the key `A/l`. In the key `R-r` the two letters are two quantities, and
 * read that way `r-R`, the opposite of the key, was right.
 *
 * `capitalsApart(typed, key)` gives both texts with each such capital renamed
 * to a letter neither uses, so any comparison that ignores capitals tells the
 * two apart. It gives null when the key uses no letter both ways: then
 * capitals count for nothing, as before. Words are not letters: a key such as
 * `All real numbers` is never a formula here.
 */
// Function names in any capitals, and the U between two intervals.
const NAMES = /\\[A-Za-z]+|(?<![A-Za-z])(?:sqrt|cbrt|root|log|ln|exp|(?:arc)?(?:sin|cos|tan|csc|sec|cot)|abs|pi)(?![A-Za-z])|(?<=[)\]]\s*)U(?=\s*[([])/gi;
// Letters with no other meaning to a reader (not e, i, u, n, x or y).
const SPARE = 'qzvkjwhgptmsabcdflor';

const lettersOf = (value) => String(value ?? '').replace(NAMES, ' ');

export const capitalsApart = (typed, key) => {
  const letters = lettersOf(key);
  if (/[A-Za-z]{3}/.test(letters)) return null;
  const both = [...new Set(letters.match(/[A-Z]/g) || [])].filter((capital) => letters.includes(capital.toLowerCase()));
  if (!both.length) return null;
  const used = `${typed} ${key}`.toLowerCase();
  const spare = [...SPARE].filter((letter) => !used.includes(letter));
  if (spare.length < both.length) return null;
  const rename = (value) => {
    // Commands and function names keep their spelling.
    const text = String(value ?? '');
    let out = '';
    let from = 0;
    const renamed = (part) => part.replace(/[A-Z]/g, (letter) => (both.includes(letter) ? spare[both.indexOf(letter)] : letter));
    for (const match of text.matchAll(NAMES)) {
      out += renamed(text.slice(from, match.index)) + match[0];
      from = match.index + match[0].length;
    }
    return out + renamed(text.slice(from));
  };
  return { typed: rename(typed), key: rename(key) };
};

// The parts of an equation, an inequality or a list, with what stands between
// them: `V = Rr` is ['V', '=', 'Rr'].
const SEPARATOR = /^(?:<=|>=|\\(?:leq?|geq?|lt|gt|neq?|cup)(?![A-Za-z])|[=<>≤≥≠∪,;])/;
const partsOf = (value) => {
  const text = String(value ?? '').replace(/\\left(?![A-Za-z])|\\right(?![A-Za-z])/g, '').replace(/\\[lr]vert(?![A-Za-z])/g, '|')
    .replace(/\|([^|]+)\|/g, 'abs($1)').trim();
  const parts = [''];
  let depth = 0;
  for (let index = 0; index < text.length;) {
    const separator = depth === 0 ? SEPARATOR.exec(text.slice(index))?.[0] : undefined;
    if (separator) parts.push(separator, '');
    else {
      if ('([{'.includes(text[index])) depth += 1;
      else if (')]}'.includes(text[index])) depth -= 1;
      parts[parts.length - 1] += text[index];
    }
    index += separator?.length || 1;
  }
  return parts.map((part) => part.trim());
};

/** Do two texts say the same algebra, part by part, each capital its own letter? */
export const sameAlgebra = (typed, key) => {
  const [one, two] = [partsOf(typed), partsOf(key)];
  if (one.length !== two.length) return false;
  if (one.length === 1) {
    // A pair or a set: the same brackets round a list.
    const list = /^([([{]|\\\{)([\s\S]*,[\s\S]*?)([)\]}]|\\\})$/;
    const [left, right] = [list.exec(one[0]), list.exec(two[0])];
    if (left && right) {
      if (left[1] !== right[1] || left[3] !== right[3]) return false;
      if (!left[1].endsWith('{')) return sameAlgebra(left[2], right[2]);
      // A set's members, in any order.
      const members = partsOf(right[2]).filter((part, index) => index % 2 === 0);
      const listed = partsOf(left[2]).filter((part, index) => index % 2 === 0);
      return listed.length === members.length && listed.every((member) => {
        const found = members.findIndex((other) => sameAlgebra(member, other));
        if (found >= 0) members.splice(found, 1);
        return found >= 0;
      });
    }
    return one[0] === two[0] || sameFormulaValue(one[0], two[0]);
  }
  const same = (parts) => parts.every((part, index) => (index % 2 ? part === two[index] : sameAlgebra(part, two[index])));
  return same(one) || (one.length === 3 && one[1] === '=' && same([one[2], '=', one[0]]));
};

/**
 * Does `matches(typed, key)` still hold once such capitals are told apart? It
 * does when `matches` still says so, or when the two are the same algebra:
 * `rR` is `Rr`, however strictly `matches` reads the order. So the key as
 * written is never refused.
 */
export function matchesWithCapitals(typed, key, matches) {
  if (!matches(typed, key)) return false;
  const apart = capitalsApart(typed, key);
  return !apart || Boolean(matches(apart.typed, apart.key)) || sameAlgebra(apart.typed, apart.key);
}

/**
 * The same comparison of (typed, key, ...options), telling such capitals apart.
 * A function declaration, because the comparisons are wrapped as their module
 * loads, and this one and theirs import each other.
 */
export function countingCapitals(compare) {
  return (typed, key, ...options) => matchesWithCapitals(typed, key, (left, right) => compare(left, right, ...options));
}

export default matchesWithCapitals;
