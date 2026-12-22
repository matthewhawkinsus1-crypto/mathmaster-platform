/*
 * PLANE SPACE IN VIEW STUDENT WORK: what the student built, and the moves.
 *
 * The generic reading of a tool's work prints arrays as rows of numbers,
 * which tells a teacher little. This writes the work the way a teacher would:
 * a build as its three equations and how the planes meet; a turn as the system
 * it started from, each move with the equation it made, and the system it
 * ended on. A move that is not a legal one is named as refused, and nothing
 * after it is listed as done.
 *
 * It decides nothing and holds no answer: the same exact arithmetic the
 * grader uses (planeSpaceMath.mjs), read back as words. Returns
 * [{ label, value }], or null when the work is not this tool's (the generic
 * reading is then used).
 *
 * Pure. Called only while the Plane Space switch is on
 * (responseInspectorView.mjs), so an off build drops it.
 */
import {
  PLANE_NAMES,
  applyMove,
  copyPlanes,
  equationText,
  isBuildablePlane,
  isPlaneTriple,
  meetingSentences,
  moveText,
  refusalWords,
  systemText,
  turnSystemOf,
  TURN_LIMITS,
} from './planeSpaceMath.mjs';

const buildFacts = (work) => {
  const planes = work?.planes;
  if (!(isPlaneTriple(planes) && planes.every(isBuildablePlane))) return null;
  return [
    ...planes.map((plane, index) => ({ label: `Plane ${PLANE_NAMES[index]}`, value: equationText(plane) })),
    { label: 'How the planes meet', value: meetingSentences(planes).join(' ') },
  ];
};

const turnFacts = (question, work) => {
  const system = turnSystemOf(question);
  if (!system || !Array.isArray(work?.moves)) return null;
  const moves = work.moves;
  const facts = [{ label: 'Started from', value: systemText(system) }];
  let rows = copyPlanes(system);
  if (moves.length > TURN_LIMITS.moves) {
    facts.push({ label: 'Moves', value: `Refused: ${refusalWords('too-many')} (${moves.length} were sent).` });
  } else {
    for (let index = 0; index < moves.length; index += 1) {
      const done = applyMove(rows, moves[index]);
      if (!done.ok) {
        facts.push({ label: `Move ${index + 1}`, value: `Refused: ${refusalWords(done.reason)}. Nothing after it was done.` });
        break;
      }
      rows = done.rows;
      const target = moves[index].target;
      facts.push({ label: `Move ${index + 1}`, value: `${moveText(moves[index])}, which makes ${PLANE_NAMES[target]}: ${equationText(rows[target])}` });
    }
  }
  facts.push({ label: 'Ended on', value: moves.length ? systemText(rows) : 'No move was made.' });
  return facts;
};

export const planeSpaceWorkFacts = (question, work) => {
  try {
    return question?.mode === 'turn' ? turnFacts(question, work) : buildFacts(work);
  } catch {
    return null;
  }
};
