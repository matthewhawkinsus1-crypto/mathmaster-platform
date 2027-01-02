// THE NEW STUDENT VIEW'S FRAME, ITS PURE PARTS (the student view build, slice
// 1b: docs/plans/2026-12-19-student-view-build-design-check.md, sections 5
// and 8): the places and the one Up place, the layout and its em widths, and
// what the frame draws for each accommodation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LEVEL, resolveBack } from '../../src/platform/student/navigationModel.js';
import {
  STUDENT_FRAME_PLACES,
  STUDENT_PHONE_BAR_PLACES,
  studentFramePlaceFor,
  studentUpPlace,
} from '../../src/platform/student/nextView/studentFramePlaces.js';
import {
  STUDENT_LAYOUT,
  STUDENT_LAYOUT_QUERIES,
  studentLayoutForSize,
  studentLayoutFromQueries,
} from '../../src/platform/student/nextView/studentFrameLayout.js';
import { STUDENT_FRAME_SUPPORT_CLASS, studentFrameSupport } from '../../src/platform/student/nextView/studentFrameSupport.js';
import { getStudentSupportPresentation } from '../../src/studentSupport.js';

test('the rail has the pictures\' six places in order, and the phone bar four of them', () => {
  assert.deepEqual(STUDENT_FRAME_PLACES.map((place) => place.label), ['Home', 'Assignments', 'Grades', 'My Path', 'Rewards', 'Tests']);
  assert.deepEqual(STUDENT_PHONE_BAR_PLACES, [LEVEL.HOME, LEVEL.ASSIGNMENTS, LEVEL.GRADES, LEVEL.MATH_PATH]);
  for (const id of STUDENT_PHONE_BAR_PLACES) assert.ok(STUDENT_FRAME_PLACES.some((place) => place.id === id), id);
});

test('every level is in one place; a result is in the place it was opened from', () => {
  assert.equal(studentFramePlaceFor(LEVEL.ASSIGNMENT_QUESTION).id, LEVEL.ASSIGNMENTS);
  assert.equal(studentFramePlaceFor(LEVEL.PATH_QUESTION).id, LEVEL.MATH_PATH);
  assert.equal(studentFramePlaceFor(LEVEL.PRACTICE_HISTORY).id, LEVEL.MATH_PATH);
  assert.equal(studentFramePlaceFor(LEVEL.ASSIGNMENT_RESULT, { origin: LEVEL.GRADES }).id, LEVEL.GRADES);
  assert.equal(studentFramePlaceFor(LEVEL.ASSIGNMENT_RESULT, { origin: LEVEL.HOME }).id, LEVEL.HOME);
  assert.equal(studentFramePlaceFor(LEVEL.ASSIGNMENT_RESULT).id, LEVEL.ASSIGNMENTS);
  assert.equal(studentFramePlaceFor(LEVEL.TEST_CYCLE, { origin: LEVEL.SECURE_EXAMS }).id, LEVEL.SECURE_EXAMS);
  // An origin the level does not accept is ignored, as resolveBack ignores it.
  assert.equal(studentFramePlaceFor(LEVEL.ASSIGNMENT_RESULT, { origin: LEVEL.REWARDS }).id, LEVEL.ASSIGNMENTS);
  // Under no place but Home: in Home, where resolveBack sends its Up.
  assert.equal(studentFramePlaceFor(LEVEL.CCMR).id, LEVEL.HOME);
  assert.equal(studentFramePlaceFor(LEVEL.LIVE_CHALLENGE).id, LEVEL.HOME);
  for (const place of STUDENT_FRAME_PLACES) assert.equal(studentFramePlaceFor(place.id), place);
});

test('the Up place: a place\'s own name with no arrow, else the level above from resolveBack', () => {
  for (const place of STUDENT_FRAME_PLACES) assert.deepEqual(studentUpPlace(place.id), { kind: 'place', label: place.label });
  // Its destination is resolveBack's, for every level and every origin it accepts.
  for (const level of Object.values(LEVEL)) {
    if (STUDENT_FRAME_PLACES.some((place) => place.id === level)) continue;
    for (const origin of [null, LEVEL.HOME, LEVEL.ASSIGNMENTS, LEVEL.GRADES, LEVEL.SECURE_EXAMS, LEVEL.REWARDS]) {
      const up = studentUpPlace(level, { origin });
      const back = resolveBack(level, { origin });
      assert.equal(up.kind, 'up', `${level} from ${origin}`);
      assert.equal(up.level, back.level, `${level} from ${origin}`);
    }
  }
  assert.deepEqual(studentUpPlace(LEVEL.ASSIGNMENT_RESULT, { origin: LEVEL.GRADES }), { kind: 'up', level: LEVEL.GRADES, label: 'Grades', name: 'Up to Grades' });
  assert.deepEqual(studentUpPlace(LEVEL.PRACTICE_HISTORY), { kind: 'up', level: LEVEL.MATH_PATH, label: 'My Path', name: 'Up to My Path' });
  // The level above by its own title when it is not a place, else its own words.
  assert.deepEqual(studentUpPlace(LEVEL.ASSIGNMENT_QUESTION, { parentTitle: 'Lesson 4' }), { kind: 'up', level: LEVEL.ASSIGNMENT, label: 'Lesson 4', name: 'Up to Lesson 4' });
  assert.deepEqual(studentUpPlace(LEVEL.ASSIGNMENT_QUESTION), { kind: 'up', level: LEVEL.ASSIGNMENT, label: 'This assignment', name: 'Up to this assignment' });
  // A title never renames a place.
  assert.equal(studentUpPlace(LEVEL.ASSIGNMENT, { parentTitle: 'Lesson 4' }).label, 'Assignments');
});

test('the layout is chosen by width in em: phone, tablet from 37.5em, wide from 64em', () => {
  assert.deepEqual(STUDENT_LAYOUT_QUERIES, {
    tabletUp: '(min-width: 37.5em)',
    wide: '(min-width: 64em)',
    sidewaysPhone: '(max-height: 499.98px) and (pointer: coarse)',
  });
  // The pictures' three sizes.
  assert.equal(studentLayoutForSize({ width: 1366, height: 768 }), STUDENT_LAYOUT.WIDE);
  assert.equal(studentLayoutForSize({ width: 360, height: 740, coarsePointer: true }), STUDENT_LAYOUT.PHONE);
  assert.equal(studentLayoutForSize({ width: 430, height: 932, coarsePointer: true }), STUDENT_LAYOUT.PHONE);
  // The edges.
  assert.equal(studentLayoutForSize({ width: 599, height: 900 }), STUDENT_LAYOUT.PHONE);
  assert.equal(studentLayoutForSize({ width: 600, height: 900 }), STUDENT_LAYOUT.TABLET);
  assert.equal(studentLayoutForSize({ width: 1023, height: 768 }), STUDENT_LAYOUT.TABLET);
  assert.equal(studentLayoutForSize({ width: 1024, height: 768 }), STUDENT_LAYOUT.WIDE);
  // A phone on its side is still a phone; a laptop window as short is not.
  assert.equal(studentLayoutForSize({ width: 844, height: 390, coarsePointer: true }), STUDENT_LAYOUT.PHONE);
  assert.equal(studentLayoutForSize({ width: 844, height: 390, coarsePointer: false }), STUDENT_LAYOUT.TABLET);
  assert.equal(studentLayoutForSize({ width: 1024, height: 768, coarsePointer: true }), STUDENT_LAYOUT.WIDE);
});

test('at 200% text a 1366-px Chromebook gets the tablet layout, and a tablet the phone\'s', () => {
  assert.equal(studentLayoutForSize({ width: 1366, height: 768, textPx: 32 }), STUDENT_LAYOUT.TABLET);
  assert.equal(studentLayoutForSize({ width: 1920, height: 1080, textPx: 32 }), STUDENT_LAYOUT.TABLET);
  assert.equal(studentLayoutForSize({ width: 2560, height: 1440, textPx: 32 }), STUDENT_LAYOUT.WIDE);
  assert.equal(studentLayoutForSize({ width: 1024, height: 768, textPx: 32 }), STUDENT_LAYOUT.PHONE);
  assert.equal(studentLayoutForSize({ width: 820, height: 1180, textPx: 24 }), STUDENT_LAYOUT.PHONE);
  assert.equal(studentLayoutForSize({ width: 1024, height: 768, textPx: 24 }), STUDENT_LAYOUT.TABLET);
});

test('the queries\' answers decide the layout, a sideways phone first', () => {
  assert.equal(studentLayoutFromQueries({}), STUDENT_LAYOUT.PHONE);
  assert.equal(studentLayoutFromQueries({ tabletUp: true }), STUDENT_LAYOUT.TABLET);
  assert.equal(studentLayoutFromQueries({ tabletUp: true, wide: true }), STUDENT_LAYOUT.WIDE);
  assert.equal(studentLayoutFromQueries({ tabletUp: true, wide: true, sidewaysPhone: true }), STUDENT_LAYOUT.PHONE);
});

const frameFor = (accommodations = [], extra = {}) => studentFrameSupport(getStudentSupportPresentation({ accommodations, ...extra }));

test('with no accommodation the frame draws all of its parts and no support class', () => {
  const frame = frameFor();
  assert.deepEqual(frame.classNames, []);
  assert.equal(frame.breadcrumb, true);
  assert.equal(frame.pointsChip, true);
  assert.equal(frame.countBadges, true);
  assert.equal(frame.noticeLimit, Infinity);
  assert.equal(frame.countdownTime, true);
  assert.equal(frame.foldTaskOnPhone, true);
  assert.equal(frame.idleOverlay, false);
  assert.deepEqual(studentFrameSupport(null), frame);
});

test('large text and high contrast put today\'s two support classes on the frame, and nothing else', () => {
  assert.deepEqual(frameFor(['large-text']).classNames, [STUDENT_FRAME_SUPPORT_CLASS.largeText]);
  assert.deepEqual(frameFor(['high-contrast']).classNames, [STUDENT_FRAME_SUPPORT_CLASS.highContrast]);
  assert.deepEqual(STUDENT_FRAME_SUPPORT_CLASS, { largeText: 'mathmaster-support-large-text', highContrast: 'mathmaster-support-high-contrast' });
  for (const accommodation of ['large-text', 'high-contrast']) {
    const frame = frameFor([accommodation]);
    assert.equal(frame.breadcrumb && frame.pointsChip && frame.countBadges && frame.countdownTime && frame.foldTaskOnPhone, true, accommodation);
  }
});

test('declutter draws less: no breadcrumb, points chip or count badges, one notice at a time', () => {
  const frame = frameFor(['declutter-ui']);
  assert.equal(frame.breadcrumb, false);
  assert.equal(frame.pointsChip, false);
  assert.equal(frame.countBadges, false);
  assert.equal(frame.noticeLimit, 1);
  assert.deepEqual(frame.classNames, []);
  assert.equal(frame.countdownTime, true);
});

test('an inclusion student gets all six together in the frame', () => {
  const frame = frameFor([], { inclusionStatus: true });
  assert.deepEqual(frame.classNames, [STUDENT_FRAME_SUPPORT_CLASS.largeText, STUDENT_FRAME_SUPPORT_CLASS.highContrast]);
  assert.equal(frame.breadcrumb, false);
  assert.equal(frame.pointsChip, false);
  assert.equal(frame.countBadges, false);
  assert.equal(frame.noticeLimit, 1);
  assert.equal(frame.countdownTime, false);
  assert.equal(frame.foldTaskOnPhone, false);
  assert.equal(frame.idleOverlay, false);
});

test('the frame\'s pure parts are later files: nothing today\'s first load imports names them', () => {
  for (const file of ['src/app/student/studentShellViews.jsx', 'src/app/student/next/studentFrameSlot.js', 'src/App.jsx']) {
    const source = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
    for (const name of ['studentFramePlaces', 'studentFrameLayout', 'studentFrameSupport', 'studentFrameLevel', 'StudentFrameParts', 'studentNext.css']) {
      assert.equal(source.includes(name), false, `${file} names ${name}`);
    }
  }
});

test('the breadcrumb runs from Home to the level, by place names, under the place a result was opened from', async () => {
  const { studentFrameCrumbs } = await import('../../src/platform/student/nextView/studentFramePlaces.js');
  assert.deepEqual(studentFrameCrumbs(LEVEL.HOME), [{ level: LEVEL.HOME, label: 'Home' }]);
  assert.deepEqual(studentFrameCrumbs(LEVEL.ASSIGNMENT_QUESTION, { titles: { [LEVEL.ASSIGNMENT]: 'Lesson 4' } }).map((crumb) => crumb.label), ['Home', 'Assignments', 'Lesson 4', 'This question']);
  assert.deepEqual(studentFrameCrumbs(LEVEL.ASSIGNMENT_RESULT, { origin: LEVEL.GRADES }).map((crumb) => crumb.level), [LEVEL.HOME, LEVEL.GRADES, LEVEL.ASSIGNMENT_RESULT]);
  assert.deepEqual(studentFrameCrumbs(LEVEL.PATH_QUESTION).map((crumb) => crumb.label), ['Home', 'My Path', 'This session', 'This question']);
  // An assignment's page opens before any work is done on it: the trail never calls it a result.
  for (const origin of [null, LEVEL.GRADES]) assert.equal(studentFrameCrumbs(LEVEL.ASSIGNMENT_RESULT, { origin }).at(-1).label, 'This assignment');
  // Its last crumb but one is where the Up place goes.
  for (const [level, origin] of [[LEVEL.ASSIGNMENT_RESULT, LEVEL.GRADES], [LEVEL.ASSIGNMENT_QUESTION, null], [LEVEL.TEST_CYCLE, LEVEL.SECURE_EXAMS]]) {
    const crumbs = studentFrameCrumbs(level, { origin });
    assert.equal(crumbs.at(-2).level, studentUpPlace(level, { origin }).level, level);
  }
});

test('App\'s screen state is today\'s level, with the origin it was opened from', async () => {
  const { studentFrameLevelFor } = await import('../../src/platform/student/nextView/studentFrameLevel.js');
  const at = (state) => { const { level, origin, ownsItsExit } = studentFrameLevelFor(state); return [level, origin, ownsItsExit]; };
  assert.deepEqual(at({}), [LEVEL.HOME, null, false]);
  assert.deepEqual(at({ dashboardMode: 'assignmentsCenter' }), [LEVEL.ASSIGNMENTS, null, false]);
  assert.deepEqual(at({ dashboardMode: 'grades' }), [LEVEL.GRADES, null, false]);
  assert.deepEqual(at({ dashboardMode: 'rewards' }), [LEVEL.REWARDS, null, false]);
  assert.deepEqual(at({ dashboardMode: 'mathPath' }), [LEVEL.MATH_PATH, null, false]);
  assert.deepEqual(at({ dashboardMode: 'secureExams' }), [LEVEL.SECURE_EXAMS, null, false]);
  assert.deepEqual(at({ dashboardMode: 'liveChallenge' }), [LEVEL.LIVE_CHALLENGE, null, true]);
  assert.deepEqual(at({ dashboardMode: 'testCycle', testCycleOrigin: LEVEL.GRADES }), [LEVEL.TEST_CYCLE, LEVEL.GRADES, true]);
  assert.deepEqual(at({ dashboardMode: 'somethingNew' }), [LEVEL.HOME, null, false]);
  assert.deepEqual(at({ activeView: 'assignmentResult', resultRoute: { origin: LEVEL.GRADES } }), [LEVEL.ASSIGNMENT_RESULT, LEVEL.GRADES, false]);
  // An origin the result does not accept is today's default parent.
  assert.deepEqual(at({ activeView: 'assignmentResult', resultRoute: { origin: LEVEL.REWARDS } }), [LEVEL.ASSIGNMENT_RESULT, LEVEL.ASSIGNMENTS, false]);
  assert.deepEqual(at({ activeView: 'assignment' }), [LEVEL.ASSIGNMENT, null, true]);
  // A place's level, and the Up place, agree with what the level says.
  const { level, origin } = studentFrameLevelFor({ activeView: 'assignmentResult', resultRoute: { origin: LEVEL.HOME } });
  assert.equal(studentFramePlaceFor(level, { origin }).id, LEVEL.HOME);
  assert.equal(studentUpPlace(level, { origin }).level, LEVEL.HOME);
});

test('the frame\'s own files import nothing from appUrl.js: the shell hands studentPathFor over (frame.pathFor)', () => {
  // Imported by the chrome's parts, appUrl was split into a file of its own, named in the entry's preload list: with the
  // switch on, every page's first load grew, sign-in's included (SV-1b, the integrator lead's question).
  const own = ['src/app/student/next/StudentFrameChrome.js', 'src/app/student/next/StudentFrameParts.jsx', 'src/app/student/next/studentFrameSlot.js',
    'src/platform/student/nextView/studentFramePlaces.js', 'src/platform/student/nextView/studentFrameLayout.js',
    'src/platform/student/nextView/studentFrameSupport.js', 'src/platform/student/nextView/studentFrameLevel.js'];
  for (const file of own) assert.doesNotMatch(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'), /routes\/appUrl/, file);
});
