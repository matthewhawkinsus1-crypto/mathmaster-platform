/*
 * src/app/lazyScreens.js AS THE BUILD SHIPS IT, WITH NEW_STUDENT_VIEW OFF, for the tests that read its lines.
 *
 * A screen the new student view replaces is chosen in a fold of the build's switch:
 *
 *   export const Name = globalThis.__NEW_STUDENT_VIEW__
 *     ? newStudentScreen(<today's line>, () => import('../components/student/next/New.jsx'), 'Opening …')
 *     : <today's line>;
 *
 * This answers the source with each such choice replaced by its off side, today's line, which is what the build keeps
 * (newStudentViewFold.test.mjs). It throws when the switch is used in the file in any other shape, or when the two copies
 * of today's line differ, so a test that reads its answer cannot pass on a screen that would not ship.
 */
import assert from 'node:assert/strict';

const CHOICE = /^(export const [A-Za-z0-9]+ = )globalThis\.__NEW_STUDENT_VIEW__\n {2}\? newStudentScreen\((studentScreen\([^\n]+'\)), \(\) => import\('\.\.\/components\/student\/next\/[A-Za-z]+\.jsx'\), '[^']+'\)\n {2}: (studentScreen\([^\n]+'\);)$/gm;

export const asShipped = (source) => {
  let chosen = 0;
  const shipped = source.replace(CHOICE, (_, name, wrapped, today) => {
    assert.equal(`${wrapped};`, today, `${name}the new view must fall back to today's screen`);
    chosen += 1;
    return `${name}${today}`;
  });
  assert.equal(chosen, (source.match(/globalThis\.__NEW_STUDENT_VIEW__/g) || []).length, 'every use of the switch in lazyScreens.js is one of these choices');
  return shipped;
};
