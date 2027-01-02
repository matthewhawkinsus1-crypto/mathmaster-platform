/*
 * THE NEW STUDENT VIEW'S PLACES AND ITS ONE "UP A LEVEL" PLACE
 * (docs/plans/2026-12-14-student-view-design.md, "The information
 * architecture" and "The one 'up a level' place"; the build's slice 1b).
 *
 * Read only by the new view's later files, which a device that is not opted
 * in never loads, so with the build's switch off nothing imports this.
 *
 * Pure: no React, no storage, no clock. The levels, their parents and the
 * Back destination are today's navigationModel.js: this file only decides
 * where they are drawn.
 *
 * - The rail (laptop and tablet) has six places, in the pictures' order and
 *   with the pictures' names. The phone's bottom bar has four of them and
 *   More (slice 1c), which holds Rewards and Tests.
 * - Every level belongs to one place, the one marked as current: a question
 *   of an assignment is in Assignments. A screen with more than one parent
 *   (a result, a Test Cycle card) is in the place it was opened from. A level
 *   under no place but Home (College & Career, Live Challenge) is in Home, as
 *   today's tree and resolveBack have it, so the rail and the Up place agree.
 * - The Up place is the first thing in the top bar on every screen. On a
 *   place itself it is that place's name, as the page's heading, with no
 *   arrow; one level down it is a button naming the level above, as the
 *   student came (resolveBack).
 */
import { LEVEL, LEVEL_LABEL, breadcrumb, normalizeOrigin, resolveBack } from '../navigationModel.js';

export const STUDENT_FRAME_PLACES = Object.freeze([
  Object.freeze({ id: LEVEL.HOME, label: 'Home' }),
  Object.freeze({ id: LEVEL.ASSIGNMENTS, label: 'Assignments' }),
  Object.freeze({ id: LEVEL.GRADES, label: 'Grades' }),
  Object.freeze({ id: LEVEL.MATH_PATH, label: 'My Path' }),
  Object.freeze({ id: LEVEL.REWARDS, label: 'Rewards' }),
  Object.freeze({ id: LEVEL.SECURE_EXAMS, label: 'Tests' }),
]);

/** The phone's bottom bar, before its More (slice 1c). */
export const STUDENT_PHONE_BAR_PLACES = Object.freeze([LEVEL.HOME, LEVEL.ASSIGNMENTS, LEVEL.GRADES, LEVEL.MATH_PATH]);

const PLACE_BY_ID = new Map(STUDENT_FRAME_PLACES.map((place) => [place.id, place]));

// "this assignment" is written to sit inside a sentence; on a button it starts one.
const sentenceStart = (words) => (words ? words.charAt(0).toUpperCase() + words.slice(1) : words);

export const isStudentFramePlace = (level) => PLACE_BY_ID.has(level);

/** The place a level is in: the one the rail and the bottom bar mark as current. */
export const studentFramePlaceFor = (level, { origin = null } = {}) => {
  if (PLACE_BY_ID.has(level)) return PLACE_BY_ID.get(level);
  // A level with more than one parent is in the place it was opened from.
  const from = origin ? normalizeOrigin(level, origin) : null;
  const path = from && from !== level ? [...breadcrumb(from), level] : breadcrumb(level);
  for (let i = path.length - 2; i >= 0; i -= 1) {
    if (PLACE_BY_ID.has(path[i])) return PLACE_BY_ID.get(path[i]);
  }
  return PLACE_BY_ID.get(LEVEL.HOME);
};

/**
 * What the Up place draws for a level.
 *
 * { kind: 'place', label }            a place itself: its name, as a heading
 * { kind: 'up', level, label, name }  a button: `label` is what it says
 *                                      ("‹ Assignments" without the arrow),
 *                                      `name` its accessible name
 *
 * `parentTitle` is the level above's own title when it is not a place (an
 * assignment's name above its question): "‹ Lesson 4", not "‹ this
 * assignment". Without one, the level's own words are used.
 */
export const studentUpPlace = (level, { origin = null, parentTitle = '' } = {}) => {
  if (PLACE_BY_ID.has(level)) return { kind: 'place', label: PLACE_BY_ID.get(level).label };
  const back = resolveBack(level, { origin });
  if (!back) return { kind: 'place', label: PLACE_BY_ID.get(LEVEL.HOME).label };
  const title = String(parentTitle || '').trim();
  const words = PLACE_BY_ID.get(back.level)?.label || title || LEVEL_LABEL[back.level] || back.shortLabel;
  return { kind: 'up', level: back.level, label: sentenceStart(words), name: `Up to ${words}` };
};

// The trail ends in what is open. An assignment's page is there before any work is done on it, so it is no "result".
const CRUMB_LABEL = Object.freeze({ ...LEVEL_LABEL, [LEVEL.ASSIGNMENT_RESULT]: LEVEL_LABEL[LEVEL.ASSIGNMENT] });

/**
 * The breadcrumb's trail (laptop only; none for a student who declutters):
 * Home down to the level, each a place's name or the level's own words, the
 * screen with more than one parent under the place it was opened from.
 * `titles` names a level by its own title ({ assignment: 'Lesson 4' }).
 */
export const studentFrameCrumbs = (level, { origin = null, titles = {} } = {}) => {
  const from = origin ? normalizeOrigin(level, origin) : null;
  const path = from && from !== level ? [...breadcrumb(from), level] : breadcrumb(level);
  return path.map((step) => ({
    level: step,
    label: PLACE_BY_ID.get(step)?.label || String(titles[step] || '').trim() || sentenceStart(CRUMB_LABEL[step] || step),
  }));
};
