// Where program LOGIC decides something by a Texas-specific word. Used by
// texasLogicGuard.test.mjs; kept apart so the scan itself can be tested
// against text that must and must not be caught.
//
// The words: TEKS, STAAR, CCMR, TSIA (TSIA2 included). A word in content, in
// a label, in a field's name or in a comment is NOT counted: Texas is content
// (decision log 2026-12-09, Q10). What is counted is the program DECIDING by
// one, in the shapes a decision takes in this code:
//
//   compared text      framework === 'teks'      'staar' !== presentation
//   a case             case 'tsia2':
//   a text test        name.startsWith('TEKS')   kinds.includes('ccmr')
//   a pattern          /^TEKS\./.test(code)      code.match(/STAAR/)
//   a compared name    examType === EXAM_TYPES.TSIA2    focusedTeks === entry.code
//   a yes/no question  isCcmrFramework(x)        hasStaarToolbar
//
// It is a MEASURE, not a proof. It does not see a table keyed by a Texas word
// ({ staar: … }[kind]) or a branch on a value that only happens to be Texas's.
// It is enough to tell whether the amount of Texas in logic is going down.

import { readFileSync } from 'node:fs';
import { programText, scanDistrictNames } from './districtNameScan.mjs';

const ROOT = new URL('../../../', import.meta.url);

/** The program that runs for a district. `scripts/` builds content and releases; it is not scanned. */
export const TEXAS_SCANNED_ROOTS = Object.freeze(['src', 'functions', 'functions-path-admin', 'extensions']);
const PROGRAM_FILE = /\.(?:js|jsx|mjs|cjs|ts|tsx)$/;

const WORD = '(?:teks|staar|ccmr|tsia)';
const quoted = (quote) => `${quote}[^'"\`\\n]*${WORD}[^'"\`\\n]*${quote}`;
const TEXT = `(?:${quoted("'")}|${quoted('"')}|${quoted('`')})`;
const NAME = `[\\w$.?]*${WORD}[\\w$]*`;
const COMPARE = '(?:===|!==|==|!=)';

/** Any capitalisation of the word: compared, tested or matched. */
const DECIDED_BY_WORD = new RegExp([
  `${COMPARE}\\s*${TEXT}|${TEXT}\\s*${COMPARE}`,
  `\\bcase\\s+${TEXT}\\s*:`,
  `\\.(?:includes|startsWith|endsWith|indexOf|has|match|test|search)\\(\\s*${TEXT}`,
  `/[^/\\n]*${WORD}[^/\\n]*/[gimsuy]*\\s*\\.(?:test|exec)\\(`,
  `\\.(?:match|matchAll|test|search|replace|split)\\(\\s*/[^/\\n]*${WORD}`,
  `new RegExp\\(\\s*['"\`][^'"\`\\n]*${WORD}`,
  `${COMPARE}\\s*${NAME}\\b|\\b${NAME}\\s*${COMPARE}`,
].join('|'), 'gi');

/** A yes/no question named after the word: isTeksSkillId, hasStaarToolbar. Case matters ("canonicalCcmr" is not "can…"). */
const ASKED_BY_NAME = /\b(?:is|has|should|can|needs|uses)(?:[A-Z][a-z0-9]*)*?(?:T(?:eks|EKS)|S(?:taar|TAAR)|C(?:cmr|CMR)|T(?:sia|SIA))\w*/g;

/** How many times the text decides something by a Texas word. */
export const countTexasDecisions = (text) => {
  const source = String(text);
  // A yes/no name that is itself being compared is one decision, not two.
  const compared = [...source.matchAll(DECIDED_BY_WORD)].map((match) => [match.index, match.index + match[0].length]);
  const asked = [...source.matchAll(ASKED_BY_NAME)].filter((match) => !compared.some(([from, to]) => match.index >= from && match.index < to));
  return compared.length + asked.length;
};

/** { [path]: count } for every program file that decides something by a Texas word (comments left out). */
export const scanTexasDecisions = ({ roots = TEXAS_SCANNED_ROOTS } = {}) => {
  // scanDistrictNames walks the roots and finds the files that hold a word at all.
  const candidates = Object.keys(scanDistrictNames(new RegExp(WORD, 'gi'), { roots })).filter((path) => PROGRAM_FILE.test(path));
  const counts = {};
  candidates.forEach((path) => {
    const count = countTexasDecisions(programText(path, readFileSync(new URL(path, ROOT), 'utf8')));
    if (count) counts[path] = count;
  });
  return counts;
};
