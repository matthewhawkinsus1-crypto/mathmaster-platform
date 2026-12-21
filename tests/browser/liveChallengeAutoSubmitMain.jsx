/*
 * LIVE CHALLENGE AUTO-SUBMIT, IN A REAL BROWSER.
 *
 * The real QuestionEngine and the real Step Algebra workspace, mounted as the
 * Live Challenge round mounts them (serverGrading, autoSubmitWhenSolved), with
 * a stub for the one thing that is not the browser's: the server. The stub
 * records every submission with its time, so liveChallengeAutoSubmit.mjs can
 * check the sequence: solved -> a visible "sending" note -> one submission.
 *
 *   ?auto=0   the host does not ask for auto-submit (every other screen)
 *   ?fail=1   the server refuses the send (a blocked result)
 *   ?q=<structure>&seed=<seed>   a Solver Race round AS ISSUED: the catalogue
 *             structure (`linearInequality_positive_coefficient`, …;
 *             `inequality` names that one) drawn from the seed exactly as the
 *             room draws it, then put through the server's public payload
 *             (buildPublicToolPayload) and rebuilt the way the round screen
 *             rebuilds it (questionFromToolPayload). Nothing is set by hand.
 */
import React, { useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import QuestionEngine from '../../src/QuestionEngine.jsx';
import { buildQuestionDraftKey } from '../../src/questionDraftStorage.js';
import { SOLVER_RACE_CATALOG, generateSolverRaceQuestion } from '../../functions/shared/solverRace.mjs';
import { buildPublicToolPayload } from '../../functions/shared/pathToolContracts.mjs';
import { questionFromToolPayload } from '../../src/platform/path/pathToolResponses.js';
import '../../src/index.css';
import '../../src/App.css';

const params = new URLSearchParams(window.location.search);
const auto = params.get('auto') !== '0';
const fail = params.get('fail') === '1';
const PLAIN = Object.freeze({ questionId: 'lc-auto-1', type: 'stepAlgebra', pathToolId: 'stepAlgebra', prompt: 'Solve for x.', equation: 'x + 6 = 21', solveFor: 'x' });
// ?q=…: a Solver Race round as issued (see above).
const structureName = params.get('q') === 'inequality' ? 'linearInequality_positive_coefficient' : params.get('q');
const STRUCTURE = structureName ? SOLVER_RACE_CATALOG.find((entry) => entry.id === `solverRace_${structureName}`) : null;
const ISSUED = STRUCTURE ? generateSolverRaceQuestion(STRUCTURE, params.get('seed') || 'auto-submit-0') : null;
const QUESTION = ISSUED
  ? Object.freeze({ ...questionFromToolPayload(buildPublicToolPayload(ISSUED)), questionId: `lc-auto-${structureName}` })
  : PLAIN;
const calls = [];
const t0 = performance.now();

function Harness() {
  const draftKey = useMemo(() => buildQuestionDraftKey({ studentId: 'auto-student', assignmentId: 'lc-auto', questionIndex: 0, variantIndex: 0, sessionMode: 'graded' }), []);
  const serverGrading = useMemo(() => ({
    pathToolId: 'stepAlgebra',
    submit: async (raw) => {
      calls.push({ at: Math.round(performance.now() - t0), final: raw?.finalEquation ?? raw?.finalRelation ?? null });
      return fail
        ? { isCorrect: false, status: 'attempted', blocked: true, message: 'The server did not take that.', attemptCount: 0, remainingAttempts: 3 }
        : { isCorrect: true, status: 'correct', message: 'Correct', attemptCount: 1, remainingAttempts: 2 };
    },
  }), []);
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <QuestionEngine
        question={QUESTION}
        questionRecord={null}
        generationKey="lc-auto|auto-student|0"
        onGrade={() => null}
        onStepGrade={() => {}}
        studentProfile={{}}
        activityRole="practice"
        maximumAttempts={3}
        draftKey={draftKey}
        assignmentId="lc-auto"
        executionScope="student"
        serverGrading={serverGrading}
        onResponseStateChange={() => {}}
        autoSubmitWhenSolved={auto}
        graphingCalculatorAllowed={false}
      />
    </div>
  );
}

window.__mmAuto = {
  calls: () => calls.map((call) => ({ ...call })),
  // The round as the browser holds it, and the room's own answer, for the driver to read.
  question: () => ({ ...QUESTION }),
  expected: () => ISSUED?.expectedFinalRelation ?? null,
  now: () => Math.round(performance.now() - t0),
  clearStorage: () => { window.localStorage.clear(); return true; },
};
// When the "sending" note first shows, in the page's own clock.
let sendingSeenAt = null;
new MutationObserver(() => {
  if (sendingSeenAt === null && document.querySelector('[data-auto-send]')) sendingSeenAt = Math.round(performance.now() - t0);
}).observe(document.documentElement, { childList: true, subtree: true });
window.__mmAuto.sendingSeenAt = () => sendingSeenAt;

createRoot(document.getElementById('root')).render(<Harness />);
