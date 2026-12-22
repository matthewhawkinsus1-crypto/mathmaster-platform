/*
 * HOW A PLACE OF TODAY'S GETS ITS BOX (the build's slice 6), kept small: this
 * is in the first load of a build with the switch on, and the box is not.
 *
 * src/app/lazyScreens.js calls it only inside a fold. `load` is today's
 * import() of the screen. The box (studentPlaceSlot.js) is fetched beside it,
 * when the student opens the place. If the box cannot load, the screen comes
 * alone, which is today's screen; if the screen cannot, that fails as today.
 *
 * The box is handed the two parts the first load already has. A later file
 * that imported them would split them out of App's file.
 */
import { StudentFrameBoundary } from './studentFrameSlot.js';
import { StudentQuestionSlot } from './studentQuestionSlot.js';

export function inPlace(load, place) {
  return () => Promise.all([load(), globalThis.__NEW_STUDENT_VIEW__ ? import('./studentPlaceSlot.js').catch(() => null) : null])
    .then(([screen, box]) => (box ? { default: box.placeScreen(screen.default, place, { StudentFrameBoundary, StudentQuestionSlot }) } : screen));
}
