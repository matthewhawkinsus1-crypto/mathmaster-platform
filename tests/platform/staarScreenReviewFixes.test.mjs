/*
 * STAAR MODE, FIXES FROM THE 2026-12-05 REVIEW OF PR #708.
 *
 *   1. A screen-reader user still hears where they are. The STAAR screen makes
 *      everything beside it `inert` (staarInert.js); `inert` silences a live
 *      region, and the workspace's "Practice, question 2 of 5. <prompt>"
 *      announcer, the screen's name and the Live Challenge / Spotlight
 *      announcements all sit beside it. They stay reachable; everything else
 *      beside it is still shut off.
 *   2. "Answered" is what the question's record says. A question whose section
 *      closed before it was started reads "closed" in the navigator; the
 *      Items strip, the progress bar, the review page and Submit must still
 *      call it not answered.
 *   3. In a teacher's preview of a STAAR section the Teacher review panel
 *      (flag or fix a question) is above the test screen, not under it.
 *
 * The browser half of each is in tests/browser/teacherWorkflow/staarModeJourneys.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeInertBehind, STAAR_KEEP_REACHABLE } from '../../src/platform/staar/staarInert.js';
import { buildStaarItems, isAnsweredRecord, staarProgressPercent, staarReviewSummary } from '../../src/platform/staar/staarTestModel.js';
import { describeNavigatorQuestion } from '../../src/platform/student/assignmentNavigator.js';
import { normalizeQuestionRecord } from '../../src/attemptPolicy.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

// Just enough DOM for makeInertBehind: elements with data attributes, children
// and a parent; `matches` understands a list of [data-…] selectors.
const element = (name, data = [], children = []) => {
  const node = {
    name,
    attributes: new Set(data.map((key) => `data-${key}`)),
    children,
    parentElement: null,
    hasAttribute: (key) => node.attributes.has(key),
    setAttribute: (key) => { node.attributes.add(key); },
    removeAttribute: (key) => { node.attributes.delete(key); },
    matches: (selector) => selector.split(',').map((part) => part.trim().replace(/^\[|\]$/g, '')).some((key) => node.attributes.has(key)),
  };
  children.forEach((child) => { child.parentElement = node; });
  return node;
};

const studentScreen = () => {
  const shell = element('staar-shell');
  const announcer = element('question-announcer', ['question-announcer']);
  const sectionTabs = element('section-tabs');
  const workspace = element('workspace', [], [sectionTabs, announcer, shell]);
  const screenAnnouncement = element('screen-announcement', ['screen-announcement']);
  const classroomAnnouncement = element('classroom-announcement', ['classroom-announcement']);
  const identityBar = element('identity-bar');
  const skipLink = element('skip-link');
  const identityShell = element('identity-shell', [], [skipLink, screenAnnouncement, classroomAnnouncement, identityBar, workspace]);
  const root = element('root', [], [identityShell]);
  return { root, shell, announcer, sectionTabs, screenAnnouncement, classroomAnnouncement, identityBar, skipLink };
};
const inert = (node) => node.hasAttribute('inert');

test('the live regions beside the STAAR screen stay audible; everything else beside it is shut off', () => {
  const screen = studentScreen();
  const undo = makeInertBehind(screen.shell, screen.root);
  for (const live of [screen.announcer, screen.screenAnnouncement, screen.classroomAnnouncement]) {
    assert.equal(inert(live), false, `${live.name} must stay in the accessibility tree`);
  }
  for (const covered of [screen.sectionTabs, screen.identityBar, screen.skipLink]) {
    assert.equal(inert(covered), true, `${covered.name} is behind the test screen`);
  }
  assert.equal(inert(screen.shell), false);
  undo();
  for (const covered of [screen.sectionTabs, screen.identityBar, screen.skipLink]) assert.equal(inert(covered), false, `${covered.name} comes back`);
});

test('the kept regions are the ones the app draws, and the screen uses the helper', () => {
  // Each name in the list is the attribute a real live region carries.
  assert.match(read('src/components/common/QuestionAnnouncer.jsx'), /role="status" aria-live="polite"[^>]*data-question-announcer=""/);
  const shellViews = read('src/app/student/studentShellViews.jsx');
  assert.match(shellViews, /role="status" aria-live="polite" aria-atomic="true" data-screen-announcement/);
  assert.match(shellViews, /role="status" aria-live="polite" aria-atomic="true" data-classroom-announcement/);
  assert.deepEqual(STAAR_KEEP_REACHABLE.split(',').map((part) => part.trim()), [
    '[data-question-announcer]', '[data-screen-announcement]', '[data-classroom-announcement]',
  ]);
  // The workspace's announcer is beside the STAAR wrapper, not inside it.
  const view = executableSource(read('src/app/student/assignmentWorkspaceView.jsx'));
  assert.match(view, /<QuestionAnnouncer[\s\S]{0,400}?\/>\s*\{placeQuestionStage\(/);
  // The screen shuts off what is behind it with the helper, not a loop of its own.
  const shell = executableSource(read('src/components/staar/StaarShell.jsx'));
  assert.match(shell, /useEffect\(\(\) => makeInertBehind\(shellRef\.current, /);
  assert.doesNotMatch(shell, /setAttribute\('inert'/);
});

test('a question its section closed on before it was started is not answered on the STAAR screen', () => {
  const never = normalizeQuestionRecord(undefined);
  const closed = describeNavigatorQuestion({ record: never, maximumAttempts: 3, sectionClosed: true });
  // What the navigator says of it, and why the status alone cannot decide.
  assert.equal(closed.status, 'closed');
  assert.equal(isAnsweredRecord(never), false);
  const missed = normalizeQuestionRecord({ status: 'incorrect', totalAttempts: 1, attempts: [{ correct: false }] });
  assert.equal(isAnsweredRecord(missed), true);
  assert.equal(isAnsweredRecord(normalizeQuestionRecord({ status: 'correct', totalAttempts: 1 })), true);

  const items = buildStaarItems({
    entries: [
      { index: 0, status: 'correct', answered: true },
      { index: 1, status: closed.status, answered: isAnsweredRecord(never) },
    ],
    current: 0,
  });
  assert.deepEqual(items.map((item) => item.answered), [true, false]);
  assert.equal(staarProgressPercent(items), 50);
  assert.deepEqual(staarReviewSummary(items).unanswered, [2]);
  // Without the record's word, the status still decides as before.
  assert.equal(buildStaarItems({ entries: [{ index: 0, status: 'tryAgain' }] })[0].answered, true);
});

test('the workspace gives the STAAR screen each question\'s record, and the screen answers from it', () => {
  const view = executableSource(read('src/app/student/assignmentWorkspaceView.jsx'));
  const place = region(view, 'const placeQuestionStage = (stage) => (', '    ));', 'the STAAR wrapper');
  assert.match(place, /recordOf: \(entry\) => workingTracker\?\.\[entry\.index\]/);
  const section = executableSource(read('src/components/staar/StaarSection.jsx'));
  assert.match(section, /answered: isAnsweredRecord\(normalizeQuestionRecord\(recordOf\(entry\)\)\)/);
});

test('in a teacher\'s preview, the Teacher review panel is above the STAAR screen', () => {
  const css = read('src/components/staar/StaarShell.css');
  const shellZ = Number(css.match(/\.staar-shell \{[\s\S]*?z-index: (\d+);/)[1]);
  const lifted = css.match(/body\.mm-staar-active \[data-teacher-question-review\] \{ z-index: (\d+) !important; \}/);
  assert.ok(lifted, 'the STAAR stylesheet lifts the panel while the screen is up');
  assert.ok(Number(lifted[1]) > shellZ, `panel ${lifted[1]} must be above the screen ${shellZ}`);
  const panel = executableSource(read('src/components/teacher/TeacherQuestionReviewPanel.jsx'));
  assert.match(panel, /return createPortal\(\s*<div data-teacher-question-review="" style=\{\{ position: 'fixed'/);
});
