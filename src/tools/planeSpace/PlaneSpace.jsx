import React, { useEffect, useRef, useState } from 'react';
import ToolShell, { ResultPill, TaskCard } from '../shared/ToolShell';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import FocusSafeButton from '../../components/common/FocusSafeButton.jsx';
import useFieldUndoHistory from '../shared/useFieldUndoHistory.js';
import useToolSubmission from '../shared/useToolSubmission';
import useReportToolWork from '../shared/useReportToolWork.js';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import { SubmitText, useTeacherView, useToolRuntimeContext } from '../shared/ToolRuntimeContext';
import { planeSpaceGrader } from '../../../functions/shared/serverGrading/tools/planeSpace.mjs';
import { resolvePlaneSpaceMode } from '../../../functions/shared/serverGrading/declarations/planeSpace.mjs';
import {
  PLANE_NAMES,
  TURN_LIMITS,
  applyMove,
  buildGoalOf,
  buildStartOf,
  copyPlanes,
  describeMeeting,
  equationText,
  isBuildablePlane,
  isPlaneTriple,
  meetingSentences,
  moveText,
  planeSitsWords,
  refusalWords,
  replayMoves,
  samePlaneNumbers,
  soloCount,
  throughPointOf,
  turnSystemOf,
} from '../../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs';
import PlaneSpacePicture from './PlaneSpacePicture.jsx';
import { BuildControls, MoveLog, PlaneChooser, TurnControls, nudgedPlane } from './planeSpaceControls.jsx';
import { createPlaneSpaceSound } from './planeSpaceSound.js';
import './planeSpace.css';

/*
 * PLANE SPACE (docs/plans/2026-12-22-tools-reimagined.md, concept 1).
 *
 * BUILD IT. Three planes in a box. The student tilts and slides them until
 * they meet the way the task asks. The work is twelve whole numbers.
 *
 * TURN THE PLANES. A system with one solution. The student adds a multiple of
 * one equation to another (the plane turns about the line the two share, and
 * the point where all three meet never moves), or multiplies or divides one
 * (the plane is renamed and does not move), until each equation names one
 * letter alone. The work is the list of moves.
 *
 * Either way the shared grader, which the server runs as the authority, works
 * out the verdict from that work alone. There is no answer to compare against,
 * here or anywhere. The moves are replayed by the server on the question's own
 * system; what this screen shows of them is its own replay, for the picture.
 *
 * Two equal routes to every action: every one is a real button beside the
 * picture (planeSpaceControls.jsx), and the picture also takes the mouse
 * (PlaneSpacePicture.jsx). What the picture shows is said in words, in a live
 * region, each time it changes.
 *
 * The point where all three meet is a dot with no numbers on it, and is not
 * drawn at all where the activity withholds verdicts.
 *
 * A teacher looking at the item (a preview before assigning) is told, under
 * the buttons, how it is marked and what View Student Work will show.
 *
 * Sound is off unless the student turns it on (planeSpaceSound.js). Planes
 * glide to a new place, or jump when the device asks for reduced motion.
 */

const BUILD_TASKS = {
  onePoint: 'Tilt and slide the planes until all three meet in exactly one point.',
  throughPoint: 'Tilt and slide the planes until all three pass through the starred point, and meet only there.',
  noSolutionNoParallel: 'Tilt and slide the planes so that no point is on all three, with no two planes parallel.',
  sharedLine: 'Tilt and slide the planes until all three share one whole line.',
};
const BUILD_STEPS = [
  'Choose a plane: press its equation, or press the plane in the picture.',
  'Tilt it with the x, y and z buttons, or drag its knob. Slide it with the "equals" buttons, or drag the plane.',
  'Read how the planes meet under the equations. Turn the view with the arrow buttons to look from another side.',
];
const TURN_TASK = 'Turn the planes, one move at a time, until each equation names one letter alone.';
const TURN_STEPS = [
  'Choose the plane to change: press its equation, or press the plane in the picture.',
  'Add a multiple of another plane to it: choose the other plane and how many times, watch the plane turn, then press "Do this move".',
  'Multiply or divide an equation to tidy it. The plane does not move.',
];

// A saved draft comes back only if it is three planes the controls can reach.
const restorePlanes = (start) => (value) => (
  isPlaneTriple(value) && value.every(isBuildablePlane) ? { value, issues: [] } : { value: start, issues: ['unreadable-planes'] }
);
// A saved list of moves comes back as far as its moves are legal ones on this question's system.
const restoreMoves = (system) => (value) => {
  if (!system) return { value: [], issues: [] };
  const list = Array.isArray(value) ? value : [];
  const replay = replayMoves(system, list);
  if (Array.isArray(value) && replay.legal) return { value, issues: [] };
  return { value: list.slice(0, replay.applied), issues: ['moves-repaired'] };
};

export default function PlaneSpace({ questionData = {}, onAction }) {
  const mode = resolvePlaneSpaceMode(questionData);
  const turning = mode === 'turn';
  const { verdictsWithheld, questionTerminal } = useToolRuntimeContext();
  const teacherView = useTeacherView();
  const { feedback, submit, clearFeedback } = useToolSubmission(onAction);
  const start = buildStartOf(questionData);
  const system = turnSystemOf(questionData);
  const [planes, setPlanes] = usePersistentToolState('planes', start, { normalize: restorePlanes(start) });
  const [moves, setMoves] = usePersistentToolState('moves', [], { normalize: restoreMoves(system) });
  const [selected, setSelected] = useState(0);
  // The planes while a drag is under way. Only the finished drag becomes work, so one drag is one Undo.
  const [dragPlanes, setDragPlanes] = useState(null);
  const [partnerChoice, setPartnerChoice] = useState(1);
  const [dial, setDial] = useState(0);
  const [renamed, setRenamed] = useState(null);
  const [note, setNote] = useState('');
  const [said, setSaid] = useState('');
  // Sound is off until the student turns it on, on every question.
  const [soundOn, setSoundOn] = useState(false);
  const soundRef = useRef(null);
  useEffect(() => () => soundRef.current?.close(), []);
  const play = (which) => {
    if (!soundOn) return;
    if (!soundRef.current) soundRef.current = createPlaneSpaceSound();
    soundRef.current[which]();
  };
  // Undo is the work bar's (one Undo for one history); the tool keeps only Start over.
  useFieldUndoHistory({
    questionData,
    fields: { planes: [planes, setPlanes], moves: [moves, setMoves] },
    onRestore: () => { clearFeedback(); setDial(0); setNote(''); setSaid('A change was taken back.'); },
  });

  const work = turning ? { moves } : { planes };
  useReportToolWork(work);

  const locked = questionTerminal === true;

  if (turning && !system) {
    return (
      <ToolShell title="Plane Space" subtitle="Three planes, and how they meet." badge="Turn the planes">
        <p role="alert" data-plane-space-state="no-system">This activity cannot be shown. Tell your teacher.</p>
      </ToolShell>
    );
  }

  // Turn: the system as the moves so far leave it, and as the dial would leave it.
  const rows = turning ? replayMoves(system, moves).rows : null;
  const partner = partnerChoice === selected ? [0, 1, 2].find((index) => index !== selected) : partnerChoice;
  const dialed = turning && dial !== 0 ? applyMove(rows, { type: 'add', target: selected, source: partner, k: dial }) : null;
  const preview = dialed?.ok ? dialed.rows[selected] : null;

  const shown = turning ? (dialed?.ok ? dialed.rows : rows) : (dragPlanes || planes);
  const meeting = describeMeeting(shown);
  // Where verdicts are withheld (a Test, an exit ticket) nothing tells how the planes meet: not the words on
  // screen, not what a screen reader is told, not the picture's label. They say what was built and which plane is chosen.
  const tellsHowTheyMeet = !verdictsWithheld;
  const sentences = tellsHowTheyMeet ? meetingSentences(shown) : [];
  const builtWords = shown.map((plane, index) => `Plane ${PLANE_NAMES[index]}: ${equationText(plane)}.`);
  // The picture of each plane alone, in words (Q226): where it sits in the box. It is about one plane at a
  // time, so it is said in every role, and tells nothing of how the planes lie against each other.
  const sitsWords = shown.map((plane) => planeSitsWords(plane));
  const goal = buildGoalOf(questionData);
  const star = !turning && goal === 'throughPoint' ? throughPointOf(questionData) : null;
  const showMeetingPoint = !verdictsWithheld && meeting.all === 'point';

  const changePlanes = (next) => {
    if (samePlaneNumbers(next, planes)) return;
    clearFeedback();
    setNote('');
    setPlanes(next);
    play('tick');
  };
  const step = (column, delta) => {
    const next = nudgedPlane(planes[selected], column, delta);
    if (!next) return;
    const all = copyPlanes(planes);
    all[selected] = next;
    changePlanes(all);
  };

  const choose = (index) => { setSelected(index); setDial(0); };
  const doMove = (move) => {
    if (moves.length >= TURN_LIMITS.moves) { setNote(`That is ${TURN_LIMITS.moves} moves, the most one answer can hold. Undo some, or start over.`); return; }
    const done = applyMove(rows, move);
    if (!done.ok) { setNote(`That move cannot be done: ${refusalWords(done.reason)}.`); return; }
    clearFeedback();
    setNote('');
    setDial(0);
    setMoves([...moves, move]);
    play(move.type === 'add' ? 'move' : 'tick');
    if (move.type !== 'add') setRenamed((last) => ({ index: move.target, count: (last?.count || 0) + 1 }));
    const alone = soloCount(done.rows);
    // A move that adds turns the plane, so where it now sits is said too (Q226); a rename leaves it where it was.
    setSaid(`Move ${moves.length + 1}: ${moveText(move)}. Plane ${PLANE_NAMES[move.target]} is now ${equationText(done.rows[move.target])}.${move.type === 'add' ? ` ${planeSitsWords(done.rows[move.target])}` : ''}${verdictsWithheld ? '' : ` ${alone} of 3 equations ${alone === 1 ? 'names' : 'name'} one letter alone.`}`);
  };
  const startOver = () => {
    clearFeedback();
    setNote('');
    setDial(0);
    if (turning) { setMoves([]); setSaid('Back to the system you were given.'); } else changePlanes(copyPlanes(start));
  };
  const untouched = turning ? moves.length === 0 : samePlaneNumbers(planes, start);

  const check = () => {
    const result = gradeToolCheck(planeSpaceGrader(), questionData, work);
    if (!result.graded) { setNote('This activity cannot be marked right now. Tell your teacher.'); return; }
    if (!result.isComplete) { setNote(turning ? 'No move has been made yet. Make a move first.' : 'Nothing has been moved yet. Tilt or slide a plane first.'); return; }
    setNote('');
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode, parts: result.parts });
  };

  const shownParts = (feedback?.metadata?.parts || []).filter((part) => part.graded !== false);
  // The picture in words, in pieces a screen reader can be stepped through (the integrator, after the screen audit of
  // patch 10 counted nine sentences in one label): a one-sentence name on the picture, then one piece for each plane, and
  // where verdicts are told a last piece on how the planes meet. Where they are withheld no piece says how they meet.
  const picture = `Three planes in a box; plane ${PLANE_NAMES[selected]} is chosen.`;
  const picturePieces = [
    ...builtWords.map((words, index) => `${words} ${sitsWords[index]}`.trim()),
    ...(tellsHowTheyMeet ? [`How the planes meet: ${sentences.join(' ')}`] : []),
  ];
  const alone = turning ? soloCount(rows) : 0;

  return (
    <ToolShell
      title="Plane Space"
      subtitle={turning ? 'Three planes that meet in one point. Turn them, one move at a time, and the point never moves.' : 'Three planes in a box. Tilt and slide them, and watch how they meet.'}
      badge={turning ? 'Turn the planes' : 'Build it'}
      widthProfile="wide"
    >
      <TaskCard question={questionData} task={turning ? TURN_TASK : BUILD_TASKS[goal]} steps={turning ? TURN_STEPS : BUILD_STEPS} stepsAreControls />
      <div
        className="mm-plane-space"
        data-plane-space-mode={mode}
        data-plane-space-meeting={tellsHowTheyMeet ? meeting.all : 'withheld'}
        data-plane-space-dot={String(showMeetingPoint)}
        data-plane-space-planes={JSON.stringify(shown)}
        data-plane-space-moves={turning ? moves.length : undefined}
      >
        <PlaneSpacePicture
          planes={shown}
          selected={selected}
          onSelect={choose}
          editable={!turning && !locked}
          onDrag={setDragPlanes}
          onDragEnd={changePlanes}
          star={star}
          hinge={turning && dial !== 0 ? [selected, partner] : null}
          showMeetingPoint={showMeetingPoint}
          renamed={renamed}
          label={picture}
          pieces={picturePieces}
        />
        <div className="ps-controls">
          <PlaneChooser planes={turning ? rows : shown} selected={selected} onSelect={choose} label={turning ? 'Choose the plane to change' : 'Choose a plane'} />
          {turning ? (
            <TurnControls
              rows={rows}
              target={selected}
              partner={partner}
              dial={dial}
              preview={preview}
              disabled={locked}
              onPartner={(index) => { setPartnerChoice(index); setDial(0); }}
              onDial={setDial}
              onLockIn={() => doMove({ type: 'add', target: selected, source: partner, k: dial })}
              onRename={doMove}
            />
          ) : (
            <BuildControls plane={planes[selected]} letter={PLANE_NAMES[selected]} disabled={locked} onStep={step} />
          )}
          {/* One paragraph, heading and sentences together, and the heading ends in a full stop. A screen reader was
              listened to (Orca; the accessibility lane, 30 December): with the heading and the sentences as bare
              pieces side by side it ran them together ("How the planes meetA and B…") and, reading down the page,
              said the heading and skipped the sentences. Where verdicts are withheld the chosen plane comes first,
              because that is the news after each change; the other two follow. The space after the heading is outside
              the <strong>: at its end the space was dropped when the box was announced ("meet.A and B"), heard again
              with Orca. */}
          <div className="ps-meeting" role="status" aria-live="polite" data-plane-space-description="">
            <p>
              {turning ? (
                <>
                  <strong>Where you are.</strong>{' '}
                  <span>{said || 'All three planes meet in one point. Each move keeps that point where it is.'} </span>
                  <span data-plane-space-alone={tellsHowTheyMeet ? alone : undefined}>{said || !tellsHowTheyMeet ? '' : `${alone} of 3 equations ${alone === 1 ? 'names' : 'name'} one letter alone.`}</span>
                </>
              ) : (
                <>
                  <strong>{tellsHowTheyMeet ? 'How the planes meet.' : 'What you have built.'}</strong>{' '}
                  {tellsHowTheyMeet
                    ? sentences.map((sentence) => <span key={sentence}>{sentence} </span>)
                    : (
                      <>
                        <span data-plane-space-sits="">Plane {PLANE_NAMES[selected]} is chosen. {builtWords[selected]} {sitsWords[selected]} </span>
                        {builtWords.map((words, index) => (index === selected ? null : <span key={words}>{words} </span>))}
                      </>
                    )}
                </>
              )}
            </p>
          </div>
          {turning ? <MoveLog moves={moves} /> : null}
          <div className="ps-row">
            <button type="button" className="ps-submit" data-mm-enter-action="submit" data-plane-space-submit="" disabled={locked} onClick={check}><SubmitText>Submit</SubmitText></button>
            <FocusSafeButton data-plane-space-reset="" enabled={!locked && !untouched} onClick={startOver}>Start over</FocusSafeButton>
            <button type="button" data-plane-space-sound="" aria-pressed={soundOn} style={{ marginLeft: 'auto' }} onClick={() => setSoundOn((on) => !on)}>Sound: {soundOn ? 'on' : 'off'}</button>
          </div>
          <p className="ps-note" role="alert" data-plane-space-note="">{note}</p>
          {teacherView ? (
            <p className="ps-teacher" data-plane-space-teacher-note="">
              <strong>For the teacher. </strong>
              {turning
                ? 'This item has no answer key. The server replays the student\'s own moves on this system, refuses a move that is not a legal one, and marks one part for each of x, y and z standing alone. View Student Work lists every move and the equation it made.'
                : 'This item has no answer key: any three planes that meet the task are right. The server works out how the planes meet from the twelve whole numbers the student built. View Student Work shows the three equations and how they meet.'}
              {' '}The point where the planes meet is a dot with no numbers on it, and is not drawn where verdicts are withheld.
            </p>
          ) : null}
          {feedback ? (
            <div data-plane-space-result="">
              <ResultPill ok={feedback.isCorrect}>
                {turning
                  ? (feedback.isCorrect ? 'Each equation names one letter alone.' : 'Not every equation names one letter alone yet.')
                  : (feedback.isCorrect ? 'Your planes meet the way the task asks.' : 'Your planes do not meet the way the task asks yet.')}
              </ResultPill>
              <ul style={{ margin: '8px 0 0', paddingLeft: 22 }}>
                {shownParts.map((part) => <li key={part.id} data-plane-space-part={part.id} data-passed={String(part.isCorrect)}>{part.isCorrect ? '✓' : '✗'} {part.label}</li>)}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </ToolShell>
  );
}
