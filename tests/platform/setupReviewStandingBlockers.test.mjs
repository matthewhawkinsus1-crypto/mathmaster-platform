// A REVIEW OF AN EXISTING LESSON IS HELD ONLY BY WHAT IT CHANGES (audit eight:
// an Honors lesson without Honors depth kept Save Setup grey, so not even its
// due date could move). Driven in the real app by setupGuardJourneys.mjs (G5, G6).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { blockersFromThisReview, collectReviewBlockers } from '../../src/components/teacher/preflightSteps.js';

const draft = { title: 'Lines', assignedClassIds: ['h1'], assignedClassPeriods: ['Period 1'], dueAt: '2026-12-18T23:59' };
const shallow = { isHonorsReady: false, missing: ['higherOrderReasoning', 'modelingApplication', 'multipleRepresentations'] };
const all = (review) => collectReviewBlockers({ draft: review.draft, honorsSelected: Boolean(review.honorsReport), honorsReport: review.honorsReport });
const left = (opened, now) => blockersFromThisReview({ blockers: all(now), opened, now }).map((entry) => entry.rule);

test('a lesson that opened without Honors depth can have its dates and title changed', () => {
  const opened = { draft, honorsReport: shallow };
  assert.deepEqual(all(opened).map((entry) => entry.rule), ['honorsDepth'], 'it is a blocker when a lesson is made');
  assert.deepEqual(left(opened, opened), []);
  assert.deepEqual(left(opened, { ...opened, draft: { ...draft, title: 'Lines again', dueAt: '2026-12-19T23:59' } }), []);
  assert.deepEqual(left(opened, { ...opened, honorsReport: { ...shallow, missing: ['higherOrderReasoning'] } }), [], 'gaining some depth is not held against it');
  assert.deepEqual(left(opened, { ...opened, draft: { ...draft, assignedClassIds: [], assignedClassPeriods: [] } }), [], 'nor is taking a class off');
});

test('Honors depth still holds a review that brings the problem in', () => {
  const ready = { isHonorsReady: true, missing: [] };
  assert.deepEqual(left({ draft, honorsReport: ready }, { draft, honorsReport: shallow }), ['honorsDepth'], 'the questions lost their depth');
  assert.deepEqual(left({ draft, honorsReport: { ...shallow, missing: ['higherOrderReasoning'] } }, { draft, honorsReport: shallow }), ['honorsDepth'], 'or lost more of it');
  assert.deepEqual(left({ draft, honorsReport: shallow }, { draft: { ...draft, assignedClassIds: ['h1', 'h2'] }, honorsReport: shallow }), ['honorsDepth'], 'another class would receive it');
  assert.deepEqual(left({ draft, honorsReport: null }, { draft, honorsReport: shallow }), ['honorsDepth'], 'no opening report is not a pass');
});

test('each other rule stands while what it reads is untouched, and counts once it is changed', () => {
  const cases = [
    ['title', { title: '' }, { dueAt: '2026-12-19T23:59' }, { title: ' ' }],
    ['dueDate', { dueAt: '' }, { title: 'New' }, { assignedClassIds: ['h1', 'h2'] }],
    ['lateDate', { lateDueAt: '2026-12-10T23:59' }, { title: 'New' }, { lateDueAt: '2026-12-11T23:59' }],
    ['lateDate', { lateDueAt: '2026-12-10T23:59' }, { title: 'New' }, { dueAt: '2026-12-17T23:59' }],
    ['releaseDate', { releaseAt: '2026-12-20T08:00' }, { title: 'New' }, { releaseAt: '2026-12-21T08:00' }],
    ['releaseDate', { releaseAt: '2026-12-20T08:00' }, { title: 'New' }, { dueAt: '2026-12-19T23:59' }],
    ['dolWindow', { dolEnabled: true, dolMinutesBeforeEnd: 90 }, { title: 'New' }, { dolMinutesBeforeEnd: 80 }],
  ];
  for (const [rule, broken, elsewhere, touched] of cases) {
    const opened = { draft: { ...draft, ...broken } };
    assert.deepEqual(all(opened).map((entry) => entry.rule), [rule]);
    assert.deepEqual(left(opened, { draft: { ...opened.draft, ...elsewhere } }), [], `${rule}, something else changed`);
    assert.deepEqual(left(opened, { draft: { ...opened.draft, ...touched } }), [rule], `${rule}, changed and still broken`);
    assert.deepEqual(left({ draft }, opened), [rule], `${rule}, broken by this review`);
  }
});

test('a blocker without a rule, and a review with no opening state, are never waved through', () => {
  const now = { draft, honorsReport: shallow };
  assert.equal(blockersFromThisReview({ blockers: [{ stepId: 'check', message: 'x' }], opened: now, now }).length, 1);
  assert.equal(blockersFromThisReview({ blockers: all(now), opened: null, now }).length, 1);
});

test('only a review of an existing lesson is judged this way', () => {
  const modal = readFileSync('src/components/teacher/LessonPreflightModal.jsx', 'utf8');
  assert.match(modal, /if \(!isUpdateMode\) return summarizePreflightReadiness\(\{ blockers, validationErrors, bundleIsValid: preflightModel\.isValid \}\);/);
  assert.match(modal, /const newErrors = newlyIntroducedPreflightErrors\(opened\.validationErrors, validationErrors\);/);
  assert.match(modal, /validationErrors: newErrors,/, 'an error the lesson opened with is not counted');
  // Save asks the server about a secure Test again, so the button waits for it here too.
  assert.match(modal, /&& \(!testCyclePreview \|\| \(serverCyclePreflight\?\.loading === false && serverCyclePreflight\.blocked !== true\)\)/);
  assert.match(modal, /openedReview\.current\.draft === draft && openedReview\.current\.source === workingAssignmentV5/, 'the opening state stops moving at the first change');
});
