/*
 * STAAR MODE IS AN OPTION ON A V5 ASSIGNMENT OR SECTION, OFF BY DEFAULT
 * (src/platform/staar/staarPresentation.js; plan: docs/plans/
 * 2026-12-04-staar-mode-and-dol5-review.md, run B).
 *
 * What these protect:
 *   - `presentation: "staar"` is accepted on the file and on a section by the
 *     schema, the compile, Pre-Flight and the import check, and a value
 *     MathMaster does not know is refused in words an author can act on;
 *   - it survives to the saved assignment (create and update) and back;
 *   - without it nothing changes: no field appears, every section is "default";
 *   - the runtime resolves a section's own value over the assignment's.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { normalizeAssignmentV5 } from '../../src/platform/contract/assignmentSchemaV5.js';
import { validateLessonSupportsV5 } from '../../src/platform/contract/lessonSupportsV5.js';
import { presentationErrors } from '../../src/platform/staar/staarPresentationRules.js';
import { canonicalV5PersistencePatch, storedAssignmentToV5 } from '../../src/platform/contract/storedAssignmentV5.js';
import {
  DEFAULT_PRESENTATION, STAAR_PRESENTATION, normalizePresentation, presentationPersistenceField,
  resolveSectionPresentation,
} from '../../src/platform/staar/staarPresentation.js';

const LESSON = JSON.parse(readFileSync(new URL('../../teacher-import-jsons/algebra1-dol3/Algebra1_DOL3_Review.json', import.meta.url), 'utf8'));
const withPresentation = ({ top, section } = {}) => ({
  ...structuredClone(LESSON),
  ...(top === undefined ? {} : { presentation: top }),
  sections: LESSON.sections.map((entry) => ({ ...structuredClone(entry), ...(section === undefined ? {} : { presentation: section }) })),
});

test('the value reads one way, and anything else is not a presentation', () => {
  assert.equal(normalizePresentation('staar'), STAAR_PRESENTATION);
  assert.equal(normalizePresentation('  STAAR '), STAAR_PRESENTATION);
  assert.equal(normalizePresentation('default'), DEFAULT_PRESENTATION);
  [undefined, null, '', '  ', 'star', 'secure', 5, true, {}].forEach((value) => assert.equal(normalizePresentation(value), null, JSON.stringify(value)));
});

// Judged with the authoring rules a new assignment's compile and Pre-Flight run
// (validateLessonSupportsV5), not in the schema the student app loads.
test('the authoring rules accept it on the file and on a section, and refuse a value they do not know', () => {
  assert.deepEqual(presentationErrors(withPresentation({ top: 'staar' })), []);
  assert.deepEqual(presentationErrors(withPresentation({ section: 'staar' })), []);
  assert.deepEqual(presentationErrors(withPresentation({ top: 'staar', section: 'default' })), []);
  assert.deepEqual(presentationErrors(withPresentation()), []);
  const top = validateLessonSupportsV5(withPresentation({ top: 'star' })).errors.join('\n');
  assert.match(top, /The assignment's presentation "star" is not a presentation MathMaster knows\. Use "staar"/);
  const section = validateLessonSupportsV5(withPresentation({ section: 'test-lock' })).errors.join('\n');
  assert.match(section, /Section 1 presentation "test-lock" is not a presentation/);
  const misplaced = validateLessonSupportsV5({ ...withPresentation(), assignment: { ...LESSON.assignment, presentation: 'staar' } }).errors.join('\n');
  assert.match(misplaced, /assignment\.presentation belongs on the top level/);
});

test('normalising keeps it as written, and adds nothing where it was absent', () => {
  const normalized = normalizeAssignmentV5(withPresentation({ top: 'STAAR', section: 'Staar' }));
  assert.equal(normalized.presentation, 'STAAR');
  assert.equal(normalized.sections[0].presentation, 'Staar', 'read case-blind where it is used (resolveSectionPresentation)');
  assert.equal(resolveSectionPresentation(normalized, { sectionId: normalized.sections[0].id }), 'staar');
  const plain = normalizeAssignmentV5(withPresentation());
  assert.equal('presentation' in plain, false, 'no field on an assignment that did not ask');
  assert.equal('presentation' in plain.sections[0], false);
});

test('compile, Pre-Flight and the import check accept it, and keep it on the section and the file', () => {
  const compiled = compileTeacherImport(JSON.stringify(withPresentation({ top: 'staar', section: 'staar' })));
  assert.deepEqual(compiled.model.errors, []);
  assert.equal(compiled.model.isValid, true);
  assert.equal(compiled.model.assignmentV5.presentation, 'staar');
  assert.equal(compiled.model.assignmentV5.sections[0].presentation, 'staar');
  assert.equal(compiled.questions.length, LESSON.sections[0].questions.length, 'every question still compiles');
  // A misspelling stops the import at compile, in the same words Pre-Flight uses.
  assert.throws(() => compileTeacherImport(JSON.stringify(withPresentation({ section: 'star' }))), /Section 1 presentation "star" is not a presentation MathMaster knows/);
});

test('it is saved with the assignment, and a stored assignment round-trips it', () => {
  const compiled = compileTeacherImport(JSON.stringify(withPresentation({ top: 'staar' }))).model.assignmentV5;
  const patch = canonicalV5PersistencePatch(compiled);
  assert.equal(patch.presentation, 'staar');
  const back = storedAssignmentToV5({ ...patch, id: 'a1' });
  assert.equal(back.presentation, 'staar');
  // A section's own travels inside its section.
  const sectionOnly = canonicalV5PersistencePatch(compileTeacherImport(JSON.stringify(withPresentation({ section: 'staar' }))).model.assignmentV5);
  assert.equal('presentation' in sectionOnly, false);
  assert.equal(sectionOnly.sections[0].presentation, 'staar');
  // An assignment without it is stored exactly as before: no new field.
  const plain = canonicalV5PersistencePatch(compileTeacherImport(JSON.stringify(withPresentation())).model.assignmentV5);
  assert.equal('presentation' in plain, false);
  assert.deepEqual(presentationPersistenceField({}), {});
  assert.deepEqual(presentationPersistenceField({ presentation: 'nonsense' }), {});
});

test('the create path stores the file\'s presentation with the rest of the assignment', () => {
  const source = readFileSync(new URL('../../src/app/teacher/workspaceAssignmentActions.js', import.meta.url), 'utf8');
  const base = source.slice(source.indexOf('const assignmentPayloadBase = {'), source.indexOf('createdAt: new Date(),', source.indexOf('const assignmentPayloadBase = {')));
  assert.match(base, /\.\.\.presentationPersistenceField\(reviewedV5\),/);
});

test('a section is shown the way its own value says, else the assignment\'s, else the ordinary way', () => {
  const assignment = {
    presentation: 'staar',
    sections: [
      { id: 's-warm', role: 'warmup' },
      { id: 's-pr', role: 'practice', presentation: 'default' },
      { id: 's-dol', role: 'dol', presentation: 'staar' },
    ],
  };
  assert.equal(resolveSectionPresentation(assignment, { sectionId: 's-warm' }), 'staar', 'inherits the file\'s');
  assert.equal(resolveSectionPresentation(assignment, { sectionId: 's-pr' }), 'default', 'opts out');
  assert.equal(resolveSectionPresentation(assignment, { role: 'practice' }), 'default', 'found by role');
  assert.equal(resolveSectionPresentation({ sections: assignment.sections }, { role: 'dol' }), 'staar');
  assert.equal(resolveSectionPresentation({ sections: assignment.sections }, { role: 'warmup' }), 'default', 'off by default');
  assert.equal(resolveSectionPresentation({}, { role: 'practice' }), 'default');
  assert.equal(resolveSectionPresentation(null), 'default');
});
