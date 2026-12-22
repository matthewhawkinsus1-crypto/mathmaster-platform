/*
 * THE NEW LOOK'S PART OF A PLACE (the build's slice 6), drawn beside today's
 * screen (studentPlaceSlot.js). All it draws itself is one
 * hidden heading, for a Path question that has none. It says two
 * things the screen marked (studentPlaceState.js) to the parts that show them:
 *
 * - the frame's Up place and breadcrumb: what is open below the place, and
 *   how to leave it (the frame's own hook, studentFrameInside.js);
 * - the question frame (StudentQuestionFrame.jsx): an open question's title,
 *   its number, and today's own Previous and Next. That frame decides layout
 *   only; the question, its tools and Submit are today's, so the calculator
 *   rules decide here as they do there.
 */
import { createElement, useLayoutEffect, useSyncExternalStore } from 'react';
import { LEVEL } from '../../../platform/student/navigationModel.js';
import { useTellFrameInside } from '../../../platform/student/nextView/studentFrameInside.js';
import { leavePlace, placeQuestionFacts, placeState, subscribePlace } from '../../../platform/student/nextView/studentPlaceState.js';
import '../../../components/student/next/studentPlaces.css';

/** The level of today's navigation each place is, and what the way out of an open question says. */
export const PLACES = Object.freeze({
  path: Object.freeze({ level: LEVEL.MATH_PATH, back: 'Back to My Path' }),
  recovery: Object.freeze({ level: LEVEL.ASSIGNMENT_RESULT, back: 'Back to Assignment' }),
  testCycle: Object.freeze({ level: LEVEL.TEST_CYCLE, back: 'Back to Test' }),
  tests: Object.freeze({ level: LEVEL.SECURE_EXAMS, back: 'Back to Tests' }),
  rewards: Object.freeze({ level: LEVEL.REWARDS, back: '' }),
  liveChallenge: Object.freeze({ level: LEVEL.LIVE_CHALLENGE, back: '' }),
});

// The Up place says where today's own button says it goes: "Back to my corrections" is "My corrections". No words: the place's name.
const upWords = (label) => {
  const where = String(label || '').replace(/^←\s*/, '').replace(/^Back to /, '');
  return where ? where[0].toUpperCase() + where.slice(1) : null;
};

export default function StudentPlace({ place, StudentQuestionSlot }) {
  const { exit, question } = useSyncExternalStore(subscribePlace, placeState, placeState);
  const { level, back } = PLACES[place];
  useTellFrameInside({ level, title: exit?.facts.title || null, upLabel: upWords(exit?.facts.label), onUp: leavePlace });
  // What opens starts at its top. The page before it may have been scrolled to the button that opened it, and on a phone
  // the question would then be above the screen.
  const opened = exit?.facts.title || '';
  useLayoutEffect(() => { if (opened) window.scrollTo(0, 0); }, [opened]);
  // A plain Path question has no heading of its own, and the question frame, which gives one, is not drawn round it.
  if (!question) return place === 'path' && exit ? createElement('h1', { className: 'mm-visually-hidden' }, `My Path: ${exit.facts.title}`) : null;
  const { title, sectionLabel, number, count, previous, next } = question.facts;
  return createElement(StudentQuestionSlot, {
    host: {
      title,
      sectionLabel,
      number,
      count,
      backLabel: exit ? back : '',
      leave: leavePlace,
      hasPrevious: Boolean(previous),
      hasNext: Boolean(next),
      previous: () => placeQuestionFacts()?.previous?.(),
      next: () => placeQuestionFacts()?.next?.(),
      // There is no list of sections to fold here, and no status panel: the frame asks once and is told nothing.
      collapsed: false,
      toggleNavigator: () => {},
      statusOpen: false,
    },
  });
}
