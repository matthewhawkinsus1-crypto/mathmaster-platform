// WHAT IS TAKEN OUT OF A LESSON'S TEXT BEFORE ANY OF IT LEAVES MATHMASTER
// (docs/plans/2026-12-17-platform-ai-proposal.md, A2 step 2, and its section A6).
//
// A fixed list of patterns, applied in code, in order. It is imperfect and says so: a name in a picture, or an
// unusual name in running text, is not caught. The screen tells the teacher not to upload files with student
// information; this is the second line, not the first. Pure.

const PATTERNS = Object.freeze([
  // Email addresses.
  ['email', /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email]'],
  // Web addresses (a link can carry an account id).
  ['link', /\bhttps?:\/\/\S+|\bwww\.\S+/gi, '[link]'],
  // Phone numbers: 10 digits with separators, optionally with +1 or a bracketed area code.
  ['phone', /(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}\b/g, '[phone]'],
  // Social security numbers.
  ['ssn', /\b\d{3}-\d{2}-\d{4}\b/g, '[id]'],
  // Student and other ID numbers: a run of 6 to 12 digits standing alone (a lesson's own numbers are shorter).
  ['id', /(?<![\d.,])\d{6,12}(?![\d.,]\d)(?!\d)/g, '[id]'],
  // A label that introduces a person, and the rest of its line: "Name: Ada Lovelace", "Student - Ben Ortiz".
  ['label', /^[ \t]*(?:student|name|teacher|instructor|parent|guardian|period\s*\d*\s*roster|roster)\b[ \t]*(?:name)?[ \t]*[:\-–][^\n]*$/gim, '[removed]'],
  // The same label in the middle of a line: "... Name: Ada Lovelace Contact ...": the label's one to three capitalised words.
  ['inlineLabel', /\b(?:[Ss]tudent|[Nn]ame|[Tt]eacher|[Ii]nstructor|[Pp]arent|[Gg]uardian|STUDENT|NAME|TEACHER)[ \t]*(?:name)?[ \t]*:[ \t]*[A-Z][A-Za-z'’-]{1,24}(?:[ \t]+[A-Z][A-Za-z'’-]{1,24}){0,2}/g, '[removed]'],
  // A "Last, First" pair of capitalised words on its own line, as a class list prints one.
  ['listedName', /^[ \t]*[A-Z][a-z'’-]{1,24},[ \t]+[A-Z][a-z'’-]{1,24}(?:[ \t]+[A-Z]\.?)?[ \t]*$/gm, '[removed]'],
]);

/** The text with each pattern's matches replaced, and how many of each were found (counts only: never what was found). */
export const redactLessonText = (text) => {
  let out = String(text ?? '');
  const counts = {};
  for (const [name, pattern, replacement] of PATTERNS) {
    let found = 0;
    out = out.replace(pattern, () => { found += 1; return replacement; });
    if (found) counts[name] = found;
  }
  return { text: out, counts };
};

export const REDACTION_PATTERN_NAMES = Object.freeze(PATTERNS.map(([name]) => name));
