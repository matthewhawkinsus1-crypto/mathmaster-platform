/*
 * THE LONGER READINGS OF A BOX'S UNIT, LOADED WHERE ANSWERS ARE MARKED.
 *
 * The rule is fieldUnits.mjs, which rides in every student's first load. The
 * two readings below are only needed to mark an answer, so they live here and
 * register themselves with it: the thing a label asks how many of, and the
 * words the maths editor rewrites as they are typed. formSpecificFieldGrading.mjs
 * loads this for every surface that marks a field. My Math Path (the server's
 * and the teacher's simulation) reads the rule through this module
 * (tests/platform/numberBoxOwnUnit.test.mjs pins each).
 */
import { UNITS, registerFieldUnitReading, unitNamed } from './fieldUnits.mjs';

export * from './fieldUnits.mjs';

// Where a label asks how many of something. The words before "number of" are
// only the ones that lead to the thing asked ("m, the least whole number of
// …"), so "at that number of hours" and "for that many boxes" are not read.
const HOW_MANY = /\bhow many\s+/i;
const NUMBER_OF = /(?:^|:)\s*(?:\(?[a-z][).,]\s*)?(?:about\s+)?(?:(?:the|an?)\s+)?(?:(?:least|greatest|smallest|largest|fewest|maximum|minimum|total|exact)\s+)?(?:whole\s+)?number of\s+/i;
// The words that follow, up to the first that is not a plain word: "sq." and
// "feet²" are words here, so an exponent is never lost.
const WORDS = /^(?:(?:sq|cu)\.|[a-z]+(?:\^\{?\d\}?|[²³])?)(?:\s+(?:(?:sq|cu)\.|[a-z]+(?:\^\{?\d\}?|[²³])?))*/i;
// "How many more boxes": words that change neither the thing nor its size.
const FILLERS = new Set(['more', 'fewer', 'additional', 'extra', 'other', 'total', 'whole', 'full', 'complete', 'entire', 'different', 'distinct', 'separate']);
// "How many thousand dollars": 5 is 5 thousand dollars, never 5 dollars.
const MULTIPLIERS = new Set(['dozen', 'hundred', 'thousand', 'million', 'billion', 'trillion']);
// Plural words that count nothing with a unit: objects of the mathematics itself.
const NOT_COUNTED = new Set(['times', 'ways', 'solutions', 'zeros', 'roots', 'products', 'candidates', 'terms', 'factors', 'intercepts']);
const PLURALS = new Set(['feet', 'people', 'bacteria', 'fish']);
const isPlural = (word) => PLURALS.has(word) || (/[^su]s$/.test(word) && word.length > 3);
const LENGTHS = new Set(['feet', 'inches', 'yards', 'miles', 'meters', 'centimeters', 'millimeters', 'kilometers', 'units']);
const TWO_WORD_UNITS = /^(?:light years|(?:nautical|passenger) miles|(?:kilowatt|watt|amp|man|person) hours|(?:foot|inch) pounds|(?:fluid|troy) ounces|(?:board|acre) feet|newton meters|cube units|(?:half|quarter) .*)$/;
const POWERS = { square: 'square', sq: 'square', 'sq.': 'square', squared: 'square', cubic: 'cubic', cu: 'cubic', 'cu.': 'cubic', cubed: 'cubic' };
const lengthNamed = (word) => (LENGTHS.has(unitNamed(word)) ? unitNamed(word) : null);

/**
 * The thing the words name, or null when they name none this reads for sure.
 * The WHOLE unit or nothing: "square feet" is never feet, "light years" are
 * never years, and "gallons per minute" are never gallons.
 */
const thingNamed = (words) => {
  const [first, second, third, fourth] = words;
  if (!first) return null;
  if (FILLERS.has(first)) return thingNamed(words.slice(1));
  if (MULTIPLIERS.has(first)) {
    const thing = thingNamed(words.slice(1));
    return thing && `${first} ${thing}`;
  }
  // "square feet", "sq. ft", "feet squared"; "square tiles" are tiles.
  const length = POWERS[first] ? lengthNamed(second) : POWERS[second] && lengthNamed(first);
  if (length) return third === 'per' ? null : `${POWERS[first] || POWERS[second]} ${length}`;
  const [, base, power] = /^([a-z]+)\^?\{?([23²³])/.exec(first) || [];
  if (base) return second === 'per' || !lengthNamed(base) ? null : `${/[2²]/.test(power) ? 'square' : 'cubic'} ${lengthNamed(base)}`;
  // A rate is read whole, and only one that is known.
  if (second === 'per') return fourth === 'per' || POWERS[fourth] ? null : unitNamed(`${first} per ${third}`);
  if (/^an?$/.test(second)) return unitNamed(`${first} per ${third}`) || thingNamed([first]);
  if (/^(?:and|or)$/.test(second)) return null;
  // "light years" are not years; "vigorous minutes" are minutes, and "sales dollars" dollars.
  if (isPlural(second || '') && UNITS[unitNamed(second)] && !UNITS[unitNamed(first)] && third !== 'per') {
    return TWO_WORD_UNITS.test(`${first} ${second}`) ? `${first} ${second}` : unitNamed(second);
  }
  const word = isPlural(first) ? first : isPlural(second || '') && third !== 'per' ? second : '';
  return word && !NOT_COUNTED.has(word) ? unitNamed(word) || word : null;
};
/** The thing a label asks how many of, or null. */
const thingAsked = (label) => {
  const found = HOW_MANY.exec(label) || NUMBER_OF.exec(label);
  if (!found) return null;
  const rest = label.slice(found.index + found[0].length);
  const [text] = WORDS.exec(rest) || [''];
  // "feet$^2$": a power this does not read.
  if (/^[\s$\\]*[\^²³]/.test(rest.slice(text.length))) return null;
  return thingNamed(text.toLowerCase().split(/\s+/).filter(Boolean));
};

// Letters the editor turns into a symbol wherever it meets them, in the middle
// of a word too: "visitors" is sent as visit\lor s, "candles" as c\land les.
const TYPED_AS = { lor: 'or', land: 'and', cap: 'nn', cup: 'union', subset: 'sub', supset: 'sup', neg: 'not' };
/**
 * What follows the number, as it was typed. The editor turns a maths name into
 * a command wherever it meets one, so a word that holds one arrives in pieces.
 * Only the end of the answer, after its last digit, is read back, and what is
 * read counts only if it is exactly the box's own unit.
 */
const wordsAsTyped = (text) => {
  const [, number, end] = /^([\s\S]*\d[}%.]*)(\D*)$/.exec(text) || [];
  if (!end || !/[\\<>]/.test(end)) return text;
  return number + end
    .replace(/\\(lor|land|cap|cup|subset|supset|neg)(?![A-Za-z]) ?/g, (_, name) => TYPED_AS[name])
    .replace(/\\operatorname\{\\mathrm\{([A-Za-z]+)\}\}/g, '$1')
    .replace(/\\(?:operatorname|mathrm)\{([A-Za-z]+)\}/g, '$1')
    .replace(/\\degree\s*(?=[A-Za-z])/g, 'deg')
    .replace(/\\degree(?![A-Za-z])/g, '°')
    // "floors", "millimeters", "points", "kilograms": a symbol with a place to fill.
    .replace(/\\left\\l(floor|ceil)\s*([A-Za-z]*)\\right\\r\1/g, '$1$2')
    .replace(/\\placeholder\{\}|\\to(?![A-Za-z])/g, '')
    .replace(/\\([A-Za-z]+) ?/g, '$1')
    .replace(/[_^{}]/g, '')
    .replace(/</g, 'lt')
    .replace(/>/g, 'gt');
};

registerFieldUnitReading({ thingAsked, wordsAsTyped });
