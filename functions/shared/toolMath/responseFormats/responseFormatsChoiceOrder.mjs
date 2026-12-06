/*
 * THE ORDER A GENERATED ANSWER FORMATS QUESTION SHOWS ITS CHOICES IN.
 *
 * An assignment-local Question Family fills one template for every student.
 * Its options, tiles and rows are written in one order, so without this the
 * right answer would sit in the same place for everyone, and a template that
 * lists the key first would show it first. This orders each list the way STAAR
 * shows it, from the filled question itself (never from a student):
 *
 *   - multiselect options and match-table rows: a seeded shuffle;
 *   - a drop-down's options and the tile bank: numbers from least to greatest
 *     (as STAAR lists them), and any words shuffled;
 *   - tiles that are only a relation or operation symbol (≤ < ≥ > = + −) stay
 *     last, shuffled among themselves (in the order written, a template that
 *     lists ≤ before < would show the key in the same place for everyone).
 *
 * Sorting numbers is STAAR's order, so it cannot hide the key by itself: a
 * template whose distractors all sit on one side of its key would put the key
 * in the same place every time. Each generator chooses its distractors so the
 * key moves (algebra1Dol5StaarFormatPractice.test.mjs checks every version).
 *
 * Grading is by id, so order never changes a verdict. Entries are moved as
 * they are written, never given ids here: a key names an option's label or an
 * id its author wrote, never a position (responseFormatsModel's keyed option
 * lookup), so a key follows its option to wherever it lands. Pinning an entry's
 * authored position as an id made a numeral key ambiguous — options "2", "3",
 * "1" keyed "3" named id "3" and the label of another option — and Pre-Flight
 * refused the question.
 *
 * The seed is the filled instance (the family id and its values), so the
 * device and the server, which both fill the template from the same pin, show
 * and grade the same question.
 *
 * Pure, and no imports: questionFamilyTemplate.mjs is on the student's first
 * load, and this must not pull the tool's model in with it.
 */

const SYMBOL_ONLY = /^[≤<≥>=+−-]$/;

/** A choice's label as plain text: $…$, \frac{a}{b} and spacing removed. */
const plain = (choice) => {
  const label = choice && typeof choice === 'object' ? choice.label : choice;
  return String(label ?? '')
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)')
    .replace(/\\(left|right)/g, '')
    .replace(/[$\s{}]/g, '')
    .replace(/[−–]/g, '-');
};

/** The number a label shows (7, −3, 2.5, −5/2, (−5)/(2)), or null for words. */
export const numericValueOf = (choice) => {
  const text = plain(choice);
  const match = /^(-?)\(?(-?\d+(?:\.\d+)?)\)?(?:\/\(?(-?\d+(?:\.\d+)?)\)?)?$/.exec(text);
  if (!match) return null;
  const top = Number(match[2]) * (match[1] ? -1 : 1);
  const bottom = match[3] === undefined ? 1 : Number(match[3]);
  if (!Number.isFinite(top) || !Number.isFinite(bottom) || bottom === 0) return null;
  return top / bottom;
};

const shuffled = (items, shuffle, salt) => (items.length > 1 ? shuffle(items, salt) : [...items]);

/** Numbers ascending, then words shuffled, then lone symbols shuffled. */
const numbersThenWords = (items, shuffle, salt) => {
  const numbers = [];
  const words = [];
  const symbols = [];
  items.forEach((item) => {
    const value = numericValueOf(item);
    if (value !== null) numbers.push({ item, value });
    else if (SYMBOL_ONLY.test(plain(item))) symbols.push(item);
    else words.push(item);
  });
  numbers.sort((left, right) => left.value - right.value);
  return [...numbers.map(({ item }) => item), ...shuffled(words, shuffle, salt), ...shuffled(symbols, shuffle, `${salt}:symbols`)];
};

/**
 * The filled question with its choices in display order. `shuffle(items, salt)`
 * is the template's own deterministic shuffle, already keyed by the instance.
 * Anything that is not a generated Answer Formats question comes back as it is.
 */
export const orderResponseFormatChoices = (question, shuffle) => {
  if (!question || typeof question !== 'object' || question.type !== 'responseFormats') return question;
  const out = { ...question };
  if (Array.isArray(out.options)) out.options = shuffled(out.options, shuffle, 'options');
  if (Array.isArray(out.rows)) out.rows = shuffled(out.rows, shuffle, 'rows');
  if (Array.isArray(out.tiles)) out.tiles = numbersThenWords(out.tiles, shuffle, 'tiles');
  if (Array.isArray(out.dropdowns)) {
    out.dropdowns = out.dropdowns.map((dropdown, index) => (
      dropdown && typeof dropdown === 'object' && Array.isArray(dropdown.options)
        ? { ...dropdown, options: numbersThenWords(dropdown.options, shuffle, `dropdown:${index}`) }
        : dropdown
    ));
  }
  return out;
};
