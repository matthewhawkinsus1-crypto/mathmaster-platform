// THE LAST PLACES THAT NAMED A TOOL THE SIGNED-IN PERSON'S DISTRICT DOES NOT HAVE (SCREENS_FOLLOW_DISTRICT; the owner's
// HT1 and HT2). Beside screensFollowDistrict.test.mjs, which holds the switch itself and every other place:
//
//   - a student's closed lesson and grades, and the lesson check, without Google Classroom;
//   - the case review without the Discipline Tracker;
//   - the guide and the tooltip of the AI lesson build, where there is none;
//   - Grade Export's review without the question only TEAMS asks.
//
// Each case is a page of its own, whose modules start before the sign-in, as the app's do.

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { executableSource } from './helpers/sourceContract.mjs';
import { DISTRICT_FEATURE_IDS } from '../../functions/shared/districtProfile.mjs';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const read = (file) => executableSource(readFileSync(`${repo}${file}`, 'utf8'));
const without = (...off) => ({ features: Object.fromEntries(DISTRICT_FEATURE_IDS.map((id) => [id, !off.includes(id)])), gradebook: { name: '' }, settings: {} });

const page = (list, { on = true } = {}) => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
  globalThis.__SCREENS_FOLLOW_DISTRICT__ = ${on};
  const { missingGradeWarning } = await import('./src/platform/student/studentGradeCenterModel.js');
  const { validateLessonPublishingIntent } = await import('./src/platform/authoring/lessonPublishingIntent.js');
  const { buildConductRecords } = await import('./src/platform/caseReview/conductRecords.js');
  const { buildStudentCaseReview } = await import('./src/platform/caseReview/studentCaseReview.js');
  const { shownGuides } = await import('./src/platform/teacher/guides/guideShelf.js');
  const { caseInputs } = await import('./tests/platform/helpers/caseReviewFixture.mjs');
  globalThis.mathmasterDistrict = ${JSON.stringify(list)};
  const conduct = buildConductRecords({ conductEvidence: { incidents: [], contacts: [] } });
  console.log(JSON.stringify({
    missing: missingGradeWarning({ missing: 3 }).text,
    topic: validateLessonPublishingIntent({ classroomPackage: { enabled: true, topic: {} } }).errors,
    conduct: [conduct.lines[0], conduct.note, buildConductRecords().note],
    source: JSON.stringify(buildStudentCaseReview(caseInputs())).match(/"label":"(Conduct records[^"]*)"/)[1],
    guides: shownGuides('preview').map((entry) => entry.id),
  }));
`], { cwd: repo, encoding: 'utf8' }));

const NOTE = (where) => `Only what was recorded in MathMaster: ${where}. A type that is not listed has no record there, which is not evidence that it did not happen. Campus and district records outside MathMaster are not included.`;
const TODAY = page(null, { on: false });
const { guides: ALL_GUIDES, ...TODAYS_WORDS } = TODAY;

test('the current district, and a page with the switch off, read what they always did', () => {
  assert.deepEqual(TODAYS_WORDS, {
    missing: '3 missing — your Classroom grade may be lower',
    topic: ['Classroom topic name is missing.'],
    conduct: ['No conduct records in the Discipline Tracker for this window.', NOTE('the Discipline Tracker and Parent Contacts'), NOTE('the Discipline Tracker and Parent Contacts')],
    source: 'Conduct records (Discipline Tracker)',
  });
  assert.ok(ALL_GUIDES.includes('build-lesson'));
  assert.deepEqual(page(null), TODAY, 'on, for the current district');
  assert.deepEqual(page(without(...DISTRICT_FEATURE_IDS), { on: false }), TODAY, 'off, whatever is left on the page');
  assert.deepEqual(page(without()), TODAY, 'another district that has every tool');
});

test('each tool a district lacks takes its own words away and no others', () => {
  assert.deepEqual(page(without('lmsSync')), { ...TODAY,
    missing: '3 missing — not counted in this grade', topic: ['Topic name is missing.'] });
  assert.deepEqual(page(without('disciplineTracker')), { ...TODAY,
    conduct: ['No conduct records for this window.', NOTE('Parent Contacts'), NOTE('Parent Contacts')], source: 'Conduct records' });
  assert.deepEqual(page(without('aiAssist')), { ...TODAY, guides: ALL_GUIDES.filter((id) => id !== 'build-lesson') });
});

/** A whole line of a screen: today's words are the last part of `the question ? the other district's : today's`. */
const ON = 'globalThis.__SCREENS_FOLLOW_DISTRICT__ && ';
test('a student\'s closed lesson, and the tooltip of the AI repair', () => {
  const result = read('src/components/student/StudentAssignmentResult.jsx');
  const opening = '. Opening it again gives you every question with full solutions — your recorded answers are not replayed, and the scores above are the record. Nothing you do there changes this grade';
  assert.ok(result.includes(`{'${opening}' + (${ON}lacksClassroom() ? '.' : ' or your Google Classroom score.')}`));
  const trying = '. Trying it again changes nothing here — not this grade';
  assert.ok(result.includes(`{${ON}lacksClassroom() ? '${trying}.' : '${trying} or your Google Classroom score.'}`));
  assert.equal(result.match(/Google Classroom score/g).length, 2);
  assert.ok(read('src/components/teacher/LessonPreflightModal.jsx').includes(`: ${ON}lacksAiBuild() ? 'Build a request for an outside AI to repair this question.' : 'Repair this question with MathMaster AI, or build a request for an outside AI.'}`));
});

test('Grade Export\'s review asks nothing about overwriting where there is no gradebook sync', () => {
  const screen = read('src/components/teacher/GradeTransferCenter.jsx');
  const hidden = `{!(${ON}lacksGradebook()) && `;
  assert.ok(screen.includes(`${hidden}<dt>In {EXPORT_WORDS.gradebook}</dt>}${hidden}<dd>{!plan.overwrite\n`));
  const row = screen.slice(screen.indexOf(`${hidden}<dd>{!plan.overwrite`));
  assert.equal(row.slice(0, row.indexOf('</dd>}')).match(/Overwrite existing grades\?/g).length, 3);
  assert.equal(screen.match(/Overwrite existing grades\?/g).length, 3);
});

test('the four questions ask four switches that exist', async () => {
  const words = await import('../../src/platform/rewards/practicePassWords.js');
  try {
    for (const [name, feature] of [['lacksGradebook', 'gradebookSync'], ['lacksClassroom', 'lmsSync'], ['lacksTracker', 'disciplineTracker'], ['lacksAiBuild', 'aiAssist']]) {
      assert.ok(DISTRICT_FEATURE_IDS.includes(feature), feature);
      globalThis.mathmasterDistrict = without(feature);
      assert.equal(words[name](), true, name);
      globalThis.mathmasterDistrict = without(...DISTRICT_FEATURE_IDS.filter((id) => id !== feature));
      assert.equal(words[name](), false, name);
      globalThis.mathmasterDistrict = null;
      assert.equal(words[name](), false, `${name}, the current district`);
    }
  } finally { delete globalThis.mathmasterDistrict; }
});
