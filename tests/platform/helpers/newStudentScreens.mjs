/*
 * src/app/lazyScreens.js AS THE BUILD SHIPS IT, WITH NEW_STUDENT_VIEW OFF, for the tests that read its lines.
 *
 * A place that stays today's screen inside the new look's box (slice 6) is chosen in a fold of the build's switch:
 *
 *   export const Name = globalThis.__NEW_STUDENT_VIEW__
 *     ? lazy(inPlace(<today's import()>, 'place'))
 *     : <today's line>;
 *
 * or, for a student screen of its own, `studentScreen(inPlace(<today's import()>, 'place'), 'Opening …')`.
 *
 * This answers the source with each such choice replaced by its off side, today's line, which is what the build keeps
 * (newStudentViewFold.test.mjs). It throws when a declaration uses the switch in any other shape, or when the two copies
 * of today's line differ, so a test that reads its answer cannot pass on a screen that would not ship.
 */
import assert from 'node:assert/strict';

const PLACE = /^(export const [A-Za-z0-9]+ = )globalThis\.__NEW_STUDENT_VIEW__\n {2}\? (lazy|studentScreen)\(inPlace\((\(\) => import\('[^\n']+'\)), '[A-Za-z]+'\)((?:, '[^\n']+')?)\)\n {2}: ((?:lazy|studentScreen)\([^\n]+\);)$/gm;

export const asShipped = (source) => {
  const shipped = source.replace(PLACE, (_, name, by, wrapped, opening, today) => {
    assert.equal(`${by}(${wrapped}${opening});`, today, `${name}the new view must fall back to today's screen`);
    return `${name}${today}`;
  });
  assert.doesNotMatch(shipped, /^export const [A-Za-z0-9]+ = globalThis/m, 'a declaration that uses the switch has this one shape');
  return shipped;
};
