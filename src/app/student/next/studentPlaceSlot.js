/*
 * WHERE THE NEW STUDENT VIEW MEETS TODAY'S PLACES (the build's slice 6): My
 * Path, Recovery, the Test Cycle, Tests and Rewards, inside the new frame.
 *
 * A later file: studentPlaceLoad.js fetches it beside a place's own screen, on
 * a build with the switch on.
 *
 * What it guarantees while on:
 * - Today's screen is the screen. It is drawn once, with the props App gave
 *   it, so what it reads, what it saves and what it grades are today's.
 * - The new look is a box around it (`svp`), a stylesheet that only reaches
 *   inside that box, and StudentPlace.jsx, drawn beside it, which tells the
 *   frame the way out and lays out an open question.
 * - "Hide grade", pressed on Home or Grades, hides the grades on these places too (the owner's answer 181): the screen
 *   hands its number to `placeGrade`, and a sentence that says one to `placeGradeWords`. A sentence that tells it
 *   without a number ("that whole range is below …") goes to `placeGradeAway`.
 * - While no frame is drawn (today's view, a secure Test in progress, a frame
 *   that failed) today's screen has no box, no style and nothing beside it.
 * - The new parts that cannot load or draw leave today's screen, with its own
 *   Back button (studentPlaces.css hides that only while the frame draws one).
 *
 * The screens do not import this: they read `globalThis.mathmasterPlace`,
 * inside the fold, because an import from a later file moves files of the
 * build (the question frame's slot has the same note).
 *
 * Plain JS (createElement, no JSX), so a node test can draw it.
 */
import { Fragment, createElement, useSyncExternalStore } from 'react';
import StudentPlace from './StudentPlace.jsx';
import { placeExit, placeQuestion } from '../../../platform/student/nextView/studentPlaceState.js';
import HiddenGradeMask from '../../../components/student/HiddenGradeMask.jsx';
import { useGradesHidden } from '../../../platform/student/nextView/studentGradeHidden.js';

// The frame marks the page while it is drawn (StudentFrameChrome.js): not for a student on today's view, a teacher's
// preview, a secure Test in progress, or a frame that failed.
const frameIsDrawn = () => typeof document !== 'undefined' && document.documentElement?.dataset?.studentFrame === 'drawn';
const watchFrame = (onChange) => {
  if (typeof MutationObserver !== 'function') return () => {};
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-student-frame'] });
  return () => observer.disconnect();
};

/**
 * A grade, or its mask while this student hides grades. `words`: a sentence, whose percents alone are masked, but for the
 * teacher's own rule ("passing is 70%"). `away`: a sentence that is not drawn at all.
 */
function PlaceGrade({ studentId, value, words, away }) {
  const [hidden] = useGradesHidden(studentId);
  if (!hidden) return value;
  if (away) return null;
  if (!words) return createElement(HiddenGradeMask);
  return String(value).split(/((?<![\d.]|passing is )\d+(?:\.\d+)?%)/).map((part, index) => createElement(Fragment, { key: index }, index % 2 ? createElement(HiddenGradeMask) : part));
}
const placeGrades = (studentId) => ({
  placeGrade: (value) => createElement(PlaceGrade, { studentId, value }),
  placeGradeWords: (value) => createElement(PlaceGrade, { studentId, value, words: true }),
  placeGradeAway: (value) => createElement(PlaceGrade, { studentId, value, away: true }),
});

/** `today`: today's screen. `place`: which one it is (StudentPlace.jsx, studentPlaces.css). The rest: studentPlaceLoad.js. */
export function placeScreen(today, place, { StudentFrameBoundary, StudentQuestionSlot, Beside = StudentPlace }) {
  const Screen = (props) => {
    const framed = useSyncExternalStore(watchFrame, frameIsDrawn, () => false);
    globalThis.mathmasterPlace = { placeExit, placeQuestion, ...placeGrades(props.studentId) };
    // The same element either way, so today's screen is never drawn afresh when the frame comes or goes. With no frame it has no box.
    return createElement(
      'div',
      framed ? { className: `svp svp--${place}`, 'data-student-place': place } : { style: { display: 'contents' } },
      framed ? createElement(StudentFrameBoundary, { key: 'beside' }, createElement(Beside, { place, StudentQuestionSlot })) : null,
      createElement(today, { key: 'today', ...props }),
    );
  };
  return Screen;
}
