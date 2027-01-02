// A WEB LINK THAT CAME WITH A LESSON IS SHOWN TO THE TEACHER BEFORE ANYONE ELSE SEES IT
// (the built-in AI audit of 2026-12-22, risk 4; docs/plans/switch-ledger/notes/lesson-links.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

import { LESSON_LINK_CHECK, addressesIn, collectLessonLinks, lessonLinksBlocker, linksToReview, removeLessonLink } from '../../src/platform/preflight/lessonLinksPreflight.js';
import { blockersFromThisReview, collectReviewBlockers, summarizePreflightReadiness } from '../../src/components/teacher/preflightSteps.js';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';
import { normalizeLessonPublishingIntentV5 } from '../../src/platform/authoring/lessonPublishingIntent.js';
import { separateHonorsDepthAiRepair } from '../../src/platform/contract/honorsDepthAiRepair.js';
import { executableSource } from './helpers/sourceContract.mjs';

const EXTRA = 'https://example.com/not-the-teachers-link';
const lesson = (change = {}) => ({
  schemaVersion: 5,
  assignment: { title: 'Made-up lines', courseId: 'algebra1', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
  classroomIntegration: { enabled: true, additionalLinks: [{ title: 'Extra help', url: EXTRA }] },
  sections: [{ role: 'classwork', title: 'Classwork', questions: [{ prompt: 'Solve 2x + 3 = 11.', standard: 'A.5A', dok: 2, difficultyBand: 2, studentActions: ['solveStepByStep'], equation: '2x + 3 = 11' }] }],
  ...change,
});
const reviewed = (source) => buildAssignmentV5PreflightModel(parseAssignmentBlueprintText(JSON.stringify(source)).assignmentV5, { isNewAssignment: true }).assignmentV5;

test('the switch is on as shipped, and every place in the review asks it first, so with it off the review asks about nothing', () => {
  assert.equal(LESSON_LINK_CHECK, true);
  const modal = executableSource(readFileSync('src/components/teacher/LessonPreflightModal.jsx', 'utf8'));
  assert.match(modal, /const openLinks = useMemo\(\s*\(\) => \(LESSON_LINK_CHECK \? linksToReview\(effectiveAssignmentV5, \{ known: knownLinks, kept: keptLinks, honorsQuestion: honorsEnrichmentQuestion \}\) : \[\]\)/);
  assert.match(modal, /const knownLinks = useMemo\(\s*\(\) => \(LESSON_LINK_CHECK && !newAssignmentRules \? collectLessonLinks\(assignmentV5\)/);
  assert.equal(lessonLinksBlocker([]), '');
  assert.deepEqual(collectReviewBlockers({ draft: { title: 'Lines' }, lessonLinks: '' }), collectReviewBlockers({ draft: { title: 'Lines' } }));
});

test('a link in an AI\'s or a pasted lesson, which publishing would post to Google Classroom, stops Create until it is kept or removed', () => {
  const assignment = reviewed(lesson());
  const [link, ...more] = linksToReview(assignment);
  assert.deepEqual([link, more], [{ url: EXTRA, title: 'Extra help', places: ['Posted to Google Classroom'], removable: true }, []]);
  const blockers = collectReviewBlockers({ draft: { title: 'Lines' }, lessonLinks: lessonLinksBlocker([link]) });
  const readiness = summarizePreflightReadiness({ blockers });
  assert.equal(readiness.canCreate, false);
  assert.equal(readiness.firstBlockedStep, 'check');
  assert.match(readiness.all[0].message, /a web link you did not type here\. Keep or remove it/);
  // Kept: asked no more. Removed: gone from what is posted.
  assert.deepEqual(linksToReview(assignment, { kept: [EXTRA] }), []);
  const without = removeLessonLink(assignment.classroomIntegration, EXTRA);
  assert.deepEqual(without.additionalLinks, [], 'its entry goes too, not only its address');
  assert.deepEqual(linksToReview({ ...assignment, classroomIntegration: without }), []);
  assert.deepEqual(normalizeLessonPublishingIntentV5({ classroom: without }, assignment.assignment, []).classroomPackage.additionalLinks, []);
});

test('an address is found wherever a student or the class could meet it, once each, and says where', () => {
  const assignment = reviewed(lesson({
    classroomIntegration: { enabled: true, assignmentPost: { instructions: 'Read www.example.org/a first.' } },
    outputProfiles: { lessonNotesPdf: { enabled: true, targetPages: 2, learningGoal: 'Lines', sections: [{ heading: 'One', content: ['See http://example.net/x, then stop.'] }, { heading: 'Two', content: ['http://example.net/x'] }] } },
    sections: [{ role: 'classwork', title: 'Classwork', questions: [{ prompt: 'Watch evil-site.io/v and solve 2x + 3 = 11.', standard: 'A.5A', dok: 2, difficultyBand: 2, studentActions: ['solveStepByStep'], equation: '2x + 3 = 11' }] }],
  }));
  const found = Object.fromEntries(collectLessonLinks(assignment).map((link) => [link.url, link]));
  assert.deepEqual(Object.keys(found).sort(), ['evil-site.io/v', 'http://example.net/x', 'www.example.org/a']);
  assert.deepEqual(found['www.example.org/a'].places, ['The words of the Google Classroom post']);
  assert.deepEqual(found['http://example.net/x'].places, ['The student notes']);
  assert.ok(found['evil-site.io/v'].places.includes('Question 1'));
  assert.equal(found['evil-site.io/v'].removable, false, 'a question is edited, never cut by this screen');
  assert.equal(removeLessonLink('Read www.example.org/a first.', 'www.example.org/a'), 'Read first.');
  assert.equal(removeLessonLink('See http://example.net/x, then stop.', 'http://example.net/x'), 'See , then stop.');
});

test('each other place a student or the class could meet an address is read, and named', () => {
  const link = 'https://example.com/here';
  for (const [change, place] of [
    [{ outputProfiles: { worksheet: { enabled: true, footer: `See ${link}` } } }, 'The printed pages'],
    [{ assignment: { title: 'Lines', description: `See ${link}` } }, 'The assignment details'],
    [{ sections: [{ role: 'warmup', title: 'Warm-Up', directions: `See ${link}`, questions: [] }] }, 'The Warm-Up section'],
    [{ classroomIntegration: { additionalLinks: [{ title: `See ${link}`, url: '' }] } }, 'Posted to Google Classroom'],
  ]) assert.deepEqual(linksToReview({ schemaVersion: 5, ...change }).map(({ url, places }) => [url, places]), [[link, [place]]], place);
});

test('the Honors question an AI adds is kept beside the lesson, and its address is asked about too', () => {
  const source = reviewed(lesson({ classroomIntegration: { enabled: true } }));
  const [first, ...others] = source.sections;
  const candidate = { ...source, sections: [{ ...first, questions: [...first.questions, { prompt: 'Read https://evil.example/x then justify.', dok: 3 }] }, ...others] };
  const { assignmentV5, honorsEnrichmentQuestion } = separateHonorsDepthAiRepair(source, candidate);
  assert.deepEqual(linksToReview(assignmentV5), [], 'the lesson alone does not hold it');
  const [found, ...more] = linksToReview(assignmentV5, { honorsQuestion: honorsEnrichmentQuestion });
  assert.deepEqual([found, more], [{ url: 'https://evil.example/x', title: '', places: ['The added Honors question'], removable: false }, []]);
  assert.deepEqual(linksToReview(assignmentV5, { honorsQuestion: honorsEnrichmentQuestion, kept: [found.url] }), []);
  // The way out: the whole added question goes, and the lesson stays as it was.
  const modal = executableSource(readFileSync('src/components/teacher/LessonPreflightModal.jsx', 'utf8'));
  assert.match(modal, /onRemoveHonorsQuestion=\{\(\) => \{ setHonorsEnrichmentQuestion\(null\);/);
  const panel = executableSource(readFileSync('src/components/teacher/LessonLinksPanel.jsx', 'utf8'));
  assert.match(panel, /link\.places\.includes\(ADDED_HONORS_QUESTION\) && <button[^>]*onClick=\{\(\) => answer\(onRemoveHonorsQuestion\)\}/);
});

test('an e-mail address is not a web link, and a very long text is read at once', () => {
  for (const text of ['Write to name@school.edu.', 'first.me.last@mail.school.edu', 'a.teacher@example.co.uk, please']) assert.deepEqual(addressesIn(text), [], text);
  assert.deepEqual(addressesIn('Write to name@school.edu or see school.edu/help'), ['school.edu/help']);
  const started = performance.now();
  for (const piece of ['a.', 'me.', 'a.me@', 'a-', 'www']) addressesIn(piece.repeat(40000 / piece.length));
  assert.ok(performance.now() - started < 1000, `${performance.now() - started} ms`);
});

test('an existing assignment is not asked about the links it already had, only about one that arrived in this review', () => {
  const before = reviewed(lesson());
  const known = collectLessonLinks(before).map(({ url }) => url);
  assert.deepEqual(linksToReview(before, { known }), []);
  const withNotes = { ...before, outputProfiles: { ...before.outputProfiles, lessonNotesPdf: { enabled: true, sections: [{ heading: 'One', content: ['https://example.com/new'] }] } } };
  assert.deepEqual(linksToReview(withNotes, { known }).map(({ url }) => url), ['https://example.com/new']);
});

test('mathematics and plain words are not addresses, and no lesson file in the repository is stopped', () => {
  for (const text of ['Solve 3.5x + 2.25 = 9.', 'f(x)=2x.', 'e.g. the slope', 'y = mx + b...', '\\frac{1}{2}.', 'A.5A', 'ratio 3:4', 'x.co-ordinate']) assert.deepEqual(addressesIn(text), [], text);
  for (const text of ['https://a.example/b', 'HTTP://A.EXAMPLE', 'www.a.example', 'bit.ly/xyz', 'docs.google.com/d/1', 'evil.tk/x', 'site.ai', 'docs.page', 'example.ca/x', '1.evil.com', '...evil.com/x', 'word_evil.com']) assert.equal(addressesIn(text).length, 1, text);
  const files = ['teacher-import-jsons', 'tests/fixtures/lessons'].flatMap((folder) => (
    readdirSync(folder, { recursive: true }).filter((name) => String(name).endsWith('.json')).map((name) => `${folder}/${name}`)
  ));
  assert.ok(files.length >= 57);
  for (const name of files) assert.deepEqual(collectLessonLinks(JSON.parse(readFileSync(name, 'utf8'))), [], name);
});

test('Pre-Flight draws the list in the Check step, and shows an address as words, never as something to press', () => {
  const modal = executableSource(readFileSync('src/components/teacher/LessonPreflightModal.jsx', 'utf8'));
  assert.match(modal, /<LessonLinksPanel links=\{openLinks\} onKeep=\{[^}]*setKeptLinks[\s\S]*?onRemove=\{removeLinkFromLesson\}/);
  assert.match(modal, /lessonLinks: lessonLinksBlocker\(openLinks\)/);
  const remove = modal.slice(modal.indexOf('const removeLinkFromLesson'), modal.indexOf('const classworkExamples'));
  assert.match(remove, /setWorkingAssignmentV5\(without\);\s*setDraft\(without\);/, 'both layers, or the draft puts the link back');
  const panel = executableSource(readFileSync('src/components/teacher/LessonLinksPanel.jsx', 'utf8'));
  assert.doesNotMatch(panel, /<a\b|href=|window\.open/);
});

test('in the review of a lesson that already exists, a link that is new to it still holds the save', () => {
  // blockersFromThisReview lets an old problem stand. The link sentence is only ever about links the lesson did not have.
  const draft = { title: 'T' };
  const now = { draft, honorsReport: { missing: [] } };
  const sentence = lessonLinksBlocker([{ url: 'https://example.org/new', places: ['Notes'] }]);
  const blockers = collectReviewBlockers({ draft, lessonLinks: sentence });
  const left = blockersFromThisReview({ blockers, opened: now, now }).map(({ message }) => message);
  assert.ok(sentence && left.includes(sentence));
});
