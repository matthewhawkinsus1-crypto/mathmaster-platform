/*
 * A UNIT TYPED IN A BOX WHOSE LABEL ALREADY SHOWS IT (audits of #702 and
 * #714, 2026-12-05).
 *
 * A number box labelled "Height after 3 bounces (feet)" refused `15 feet`, one
 * labelled "(a) Speed, in miles per hour" refused `60 mph`, and "Bacteria after
 * 5 hours" refused `960 bacteria`. The number was right; the student only
 * wrote the unit the label had already named, as they are taught to.
 *
 * THE RULE. A box whose key is one number takes that number followed by the
 * unit its label (or its authored `unit`) shows, in any obvious spelling of
 * that unit: `15 ft`, `15 feet`, `15 foot`; `60 mph`, `60 mi/h`,
 * `60 miles per hour`. The number is then graded exactly as it would be
 * alone, so a wrong number with the right unit is still wrong. A different
 * unit is never removed, so `60 km/h`, `15 in` or `960 hours` are refused as
 * before. A box whose label names no unit this module knows takes no unit.
 *
 * WHERE THE LABEL SHOWS A UNIT (the only places read):
 *   - an authored `unit` on the field;
 *   - a bracket in the label: "(feet)", "(feet, nearest thousandth)",
 *     "(cubic units)", "(in dollars)";
 *     "($)";
 *   - "in <unit>" at the end of the label, or before its bracket, or between
 *     commas: "Speed, in miles per hour", "How much, in dollars?", "Total
 *     sales, in dollars, for that many boxes" ("in terms of k" names no unit);
 *   - where none of those names a unit, the thing the label ASKS how many of:
 *     "How many boxes …?", "The least whole number of minutes after which …".
 *     "The cost at that number of hours" asks for a cost, not hours, and a
 *     label with two unit words has one unit: "the cost at that number of
 *     hours, in dollars" takes dollars and never hours;
 *   - the thing counted, at the start of the label: "Bacteria after 5 hours",
 *     "Number of students" — for the counted nouns listed below, or any noun
 *     after "Number of".
 *
 * THE EDITOR REWRITES SOME UNIT WORDS as they are typed, because they start with
 * a maths name: "seconds" arrives as \sec onds, "minutes" as
 * \operatorname{\mathrm{mi}}\nu tes, "degrees" as \degree rees. Those are
 * read back (wordsAsTyped), only in what follows the number in a box that takes
 * a unit. No other answer is touched.
 *
 * TWO OF THESE READINGS LIVE IN fieldUnitReading.mjs: what a label asks how many
 * of, and the editor's spellings. This module rides in every student's first
 * load, and they are not needed until an answer is marked, so they register
 * themselves here from there. Every surface that marks a field loads them with
 * the form comparators (formSpecificFieldGrading.mjs). Without them a box takes
 * the units it took before, never more.
 *
 * Read by the assignment field matcher (answerUtils.matchesFieldAnswer) from
 * the field itself, and stored as `units` in a Path, test or Live Challenge
 * private grading at issue (withFieldUnitGrading, as lineFormPolicy stores its
 * decision), so an item issued before this keeps the grading it was issued
 * with.
 */

// Each unit, with the spellings a student plausibly types for it, apart from
// its own name. A spelling is compared without case, spaces or the editor's
// text wrappers. One line a unit, `name: spelling, spelling`; for a regular
// plural (`miles`) the singular is read without being listed.
export const UNITS = Object.fromEntries(`
feet: ft, foot, ft.
inches: in, inch, in.
yards: yd, yds
miles: mi
meters: m, metre, metres
centimeters: cm, centimetre, centimetres
millimeters: mm
kilometers: km, kilometre, kilometres
miles per hour: mph, mi/h, mi/hr, mile per hour, miles/hour, miles/hr, miles an hour
kilometers per hour: km/h, kph, km/hr, kilometres per hour
feet per second: ft/s, ft/sec, fps, foot per second, feet/second
meters per second: m/s, m/sec, metres per second, meters/second
seconds: s, sec, secs
minutes: min, mins
hours: h, hr, hrs
days:
weeks: wk, wks
months: mo
years: yr, yrs
dollars: usd
cents: ¢
degrees: °, deg
pounds: lb, lbs
ounces: oz
gallons: gal
liters: l, litre, litres
grams: g
kilograms: kg
units:
joules:
square units: sq units, sq. units, units^2, units^{2}, units²
cubic units: cu units, units^3, units^{3}, units³
square feet: sq ft, sq. ft., sq. ft, ft^2, ft^{2}, ft², square foot
cubic feet: cu ft, ft^3, ft^{3}, ft³, cubic foot
square meters: sq m, m^2, m^{2}, m²
square inches: sq in, in^2, in^{2}, in², square inch
cubic centimeters: cm^3, cm^{3}, cm³, cc`.trim().split('\n').map((line) => {
  const [unit, spellings] = line.split(':');
  // "miles per hour" and "feet" are no regular plurals; their singulars are listed.
  return [unit, [...(/(?<!he)s$/.test(unit) ? [unit.slice(0, -1)] : []), ...spellings.split(',').map((spelling) => spelling.trim()).filter(Boolean)]];
}));

// Things a label counts at its start ("Bacteria after 5 hours"). A count is
// its own unit: `960 bacteria`. The irregular plurals carry their singular.
const COUNTED = 'bacteria/bacterium people/person fish students cells rabbits bees trees birds insects animals plants tickets visitors members users followers subscribers downloads views pages books cars games songs coins cookies shirts seats bricks tiles squares dots handshakes'
  .split(' ').map((word) => {
    const [plural, singular = plural.replace(/s$/, '')] = word.split('/');
    return singular === plural ? [plural] : [plural, singular];
  });

const SPELLING_TO_UNIT = new Map();
const squash = (text) => String(text ?? '').toLowerCase().replace(/[\s.]+/g, '');
Object.entries(UNITS).forEach(([unit, spellings]) => {
  [unit, ...spellings].forEach((spelling) => {
    // A spelling shared by two units is no unit: never guessed.
    const key = squash(spelling);
    SPELLING_TO_UNIT.set(key, SPELLING_TO_UNIT.has(key) && SPELLING_TO_UNIT.get(key) !== unit ? null : unit);
  });
});
COUNTED.forEach((forms) => forms.forEach((form) => SPELLING_TO_UNIT.set(squash(form), forms[0])));

/** The unit a written name stands for (`ft` → feet), or null. */
export const unitNamed = (text) => {
  const key = squash(String(text ?? '').replace(/^\s*in\s+/i, ''));
  return key ? SPELLING_TO_UNIT.get(key) ?? null : null;
};

const spellingsOf = (unit) => {
  const counted = COUNTED.find((forms) => forms[0] === unit);
  return counted || [unit, ...(UNITS[unit] || [])];
};

// The longer readings (what a label asks how many of, and the editor's spelling
// of a unit word), registered by fieldUnitReading.mjs where answers are marked.
let reading = null;
export const registerFieldUnitReading = (functions) => { reading = functions; };

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/**
 * The units a field's label (or its authored `unit`) shows, as unit names
 * ('feet', 'miles per hour', 'bacteria'). A stored decision (`units`, from
 * withFieldUnitGrading) is read as it was stored.
 */
export const fieldUnits = (field = {}) => {
  if (!isObject(field)) return [];
  if (Array.isArray(field.units)) return field.units.filter((unit) => typeof unit === 'string' && spellingsOf(unit).length);
  const found = new Set();
  const add = (text) => {
    const unit = unitNamed(text);
    if (unit) found.add(unit);
  };
  if (typeof field.unit === 'string') add(field.unit);
  // A part marker, "(a) …", is not a unit: "(g)" is not grams.
  const label = typeof field.label === 'string' ? field.label.replace(/[’']/g, '\'').replace(/^\s*\([a-z]\)\s*/i, '') : '';
  if (label) {
    // "(feet)", "(feet, nearest thousandth)", "(in dollars)", "($)".
    for (const [, inside] of label.matchAll(/\(([^()]*)\)/g)) {
      inside.split(/[,;]/).forEach((part) => add(/^\s*(?:in\s+)?\\?\$\s*$/.test(part) ? 'dollars' : part));
    }
    // "…, in miles per hour" at the end, or before the bracket; "…, in dollars, for …".
    const before = label.replace(/\([^()]*\)/g, '').trim();
    const tail = /\bin\s+([a-z²³^{}/ .]+?)\s*[:=?]?\s*$/i.exec(before);
    if (tail) add(tail[1]);
    for (const [, inside] of before.matchAll(/,\s*in\s+([a-z²³^{}/ .]+?)\s*(?=,)/gi)) add(inside);
    // "How many boxes …?", "The least whole number of minutes …", when no unit is shown above.
    const asked = !found.size && reading?.thingAsked(before);
    if (asked) found.add(asked);
    // "Bacteria after 5 hours", "Number of students".
    const counted = /^\s*(?:(number of)\s+)?([a-z]+)\b/i.exec(before);
    const noun = counted?.[2].toLowerCase();
    // Never part of the longer unit just read: "Number of miles per hour" is not miles.
    if (counted && !(asked && counted[1] && asked.includes(noun))) {
      const listed = COUNTED.find((forms) => forms.includes(noun));
      if (listed) found.add(listed[0]);
      else if (counted[1] && noun.endsWith('s') && noun.length > 2) found.add(noun);
    }
  }
  return [...found];
};

// Where a field takes a number followed by its unit: its key is one plain
// number (a fraction or a decimal), never an expression whose letters could
// be read as a unit.
const PLAIN_NUMBER_KEY = /^[+\-−]?\$?(?:\d{1,3}(?:,\d{3})+|\d+)?(?:\.\d+)?(?:\s*\/\s*\d+)?%?$|^[+\-−]?\\[dt]?frac\{\d+\}\{\d+\}$/;
const isPlainNumberKey = (key) => {
  const text = String(key ?? '').trim();
  return text !== '' && /\d/.test(text) && PLAIN_NUMBER_KEY.test(text);
};

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Spaces the editor or a keyboard puts between a number and its unit.
const GAP = '(?:\\s|\\\\ |\\\\,|\\\\;|\\\\:|~)*';
const spellingPattern = (spelling) => spelling
  .split(/\s+/)
  .map((word) => escape(word).replace(/\\\^\\\{(\d)\\\}|\\\^(\d)/g, (_, braced, bare) => `\\^(?:\\{${braced || bare}\\}|${braced || bare})`))
  .join(GAP);

const unitSuffix = (unit) => new RegExp(
  `^([\\s\\S]*?[0-9}%.])${GAP}(?:\\\\(?:text|mathrm|operatorname|mbox|textrm)\\{${GAP})?\\\\?(?:${spellingsOf(unit)
    .slice()
    .sort((a, b) => b.length - a.length)
    .map(spellingPattern)
    .join('|')})${GAP}\\}?\\.?\\s*$`,
  'i',
);

/**
 * The answer with the field's own unit taken off its end, or null when it
 * has none of the field's units (or the field takes no unit). Only the unit
 * is removed; the number is left exactly as typed.
 */
export const answerWithoutFieldUnit = (answer, field = {}, candidates = []) => {
  const text = String(answer ?? '').trim();
  if (!text || !/[A-Za-z°¢²³]/.test(text)) return null;
  const units = fieldUnits(field);
  if (!units.length) return null;
  const keys = (candidates.length ? candidates : [field.answer, field.expected]).filter((key) => key !== undefined && key !== null);
  if (!keys.length || !keys.every(isPlainNumberKey)) return null;
  const typed = reading ? reading.wordsAsTyped(text) : text;
  for (const unit of units) {
    const match = unitSuffix(unit).exec(text) || (typed === text ? null : unitSuffix(unit).exec(typed));
    if (match && match[1].trim()) return match[1].trim();
  }
  return null;
};

/**
 * A Path private grading with each field's label units stored on it, read
 * from the question it was issued from (its responseFields, in order), as
 * lineFormPolicy.withLineFormGrading stores its decision.
 */
export const withFieldUnitGrading = (question = {}, grading = {}) => {
  const authored = Array.isArray(question?.responseFields) ? question.responseFields : [];
  if (!Array.isArray(grading?.fields)) return grading;
  return {
    ...grading,
    fields: grading.fields.map((field, index) => {
      if (Array.isArray(field?.units)) return field;
      const units = fieldUnits(authored[index] || {});
      return units.length ? { ...field, units } : field;
    }),
  };
};
