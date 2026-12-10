// firestore.rules as text, with the district check taken back off each
// `allow` statement, for the tests that read a rule's own wording.
//
// The district check (docs/plans/2026-12-10-rules-enforcement-draft.md) is
// added to a statement as `allow op: if (CONDITION) && (CHECK);`, where CHECK
// is one of the four district checks. It only narrows who gets in, and
// whether every statement carries it is held by
// tests/platform/districtRulesCheckCoverage.test.mjs. The tests that read a
// rule's wording (a list of keys, "teachers only", "nobody writes it") are
// about CONDITION: this gives them CONDITION exactly as it is written, so
// their assertions keep holding the behaviour they were written for.
//
// It takes off that one shape and nothing else: a statement whose condition
// ends with `&& (<a district check>(...))` but does not start with the
// matching `(` is an error, not a guess.

import { readFileSync } from 'node:fs';

import { allowStatements } from '../../rules/helpers/districtRulesWorklist.mjs';

const CHECK = /\)\s*&&\s*\((?:recordInCallerDistrict|rosterInCallerDistrict|classInCallerDistrict|roomInCallerDistrict)\([\w.]*\)\)\s*$/;

/** The text with every statement-level district check unwrapped. */
export const withoutDistrictChecks = (rulesText) => {
  const statements = allowStatements(rulesText)
    .filter(({ start, end }) => CHECK.test(rulesText.slice(start, end)))
    .sort((a, b) => b.start - a.start);
  let text = rulesText;
  for (const { start, end, line } of statements) {
    const condition = text.slice(start, end);
    const tail = condition.match(CHECK);
    const inner = condition.slice(0, tail.index + 1);
    // The condition's first `(` must close exactly where the check begins.
    let depth = 0;
    let closes = -1;
    for (let i = 0; i < inner.length; i += 1) {
      if (inner[i] === '(') depth += 1;
      else if (inner[i] === ')') { depth -= 1; if (depth === 0) { closes = i; break; } }
    }
    if (!inner.startsWith('(') || closes !== inner.length - 1) throw new Error(`firestore.rules:${line}: a district check not in the shape (CONDITION) && (CHECK)`);
    text = text.slice(0, start) + inner.slice(1, -1) + text.slice(end);
  }
  return text;
};

/** firestore.rules, read from the repository, without the statement-level district checks. */
export const readRulesWithoutDistrictChecks = () => withoutDistrictChecks(readFileSync(new URL('../../../firestore.rules', import.meta.url), 'utf8'));
