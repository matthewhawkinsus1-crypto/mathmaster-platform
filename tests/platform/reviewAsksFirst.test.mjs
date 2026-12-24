/*
 * THE REVIEW BEFORE ASSIGNING ASKS BEFORE IT ADVISES.
 *
 * A teacher needs a title, two dates and a class. Two panels of advice about
 * the lesson ("What students will actually do", "Section Balance & Rigor")
 * filled the first screen, above all of them. They open the last step now,
 * Check, beside the review's other advice.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const modal = executableSource(readFileSync('src/components/teacher/LessonPreflightModal.jsx', 'utf8'));
const step = (name) => region(modal, `const render${name} = () => (`, '\n  );\n', `the ${name} step`);
const FIELDS = ['Assignment title<input', 'Library folder<input', 'Regular due date<input', 'Final late due date<input', 'Automatic release (optional)<input'];
const ADVICE = ['<RepresentationAudit questions={previewQuestions} warnings={authoringWarnings} headingLevel={isNarrow ? 3 : 4} />', '<SectionBalanceRigorAudit assignmentV5={effectiveAssignmentV5} />'];

test('step 1 opens on the title, folder and dates: nothing but a phone\'s list of what to fix comes before them', () => {
  const details = step('Details');
  const title = details.indexOf(FIELDS[0]);
  assert.ok(title > 0);
  const above = details.slice(0, title);
  assert.deepEqual([...above.matchAll(/<([A-Z]\w+)/g)].map((match) => match[1]), ['StepBlockers']);
  assert.doesNotMatch(above, /<(strong|h\d|p)\b/, 'no panel of words');
  for (const field of FIELDS) assert.equal(details.split(field).length, 2, `${field} is there, once`);
});

test('the advice is kept, once, at the start of the last step', () => {
  const check = step('Check');
  for (const panel of ADVICE) {
    assert.equal(modal.split(panel).length, 2, `${panel} is drawn once`);
    assert.ok(check.includes(panel), `${panel} is in Check`);
    assert.ok(check.indexOf(panel) < check.indexOf('preflightModel.questionGeneration'), 'before the other checks');
  }
  const audit = executableSource(readFileSync('src/components/teacher/RepresentationAudit.jsx', 'utf8'));
  assert.match(audit, /<h4 aria-level=\{headingLevel\}[^>]*>\s*What students will actually do/, 'its heading is at the level the review gives it');
});
