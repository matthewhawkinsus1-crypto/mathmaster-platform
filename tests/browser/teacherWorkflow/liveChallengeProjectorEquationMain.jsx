/*
 * THE REAL PROJECTOR ON A SOLVER RACE ROUND AS ISSUED (?q=<structure>).
 *
 * The question is drawn from a seed and put through the server's public
 * payload, the two things the room does; nothing about it is set by hand.
 * ?equation=<text> puts another equation of the same kind in it.
 * window.__show('?q=…') shows another round on the same page, the projector
 * mounted anew: a page load for each of 300 equations took six minutes.
 * ?plain=1 is a question whose prompt already says its equation.
 * ?skill=<code> is a question from the bank, tagged with that standard.
 */
import React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import LiveChallengeArenaProjector from '../../../src/components/liveChallenge/LiveChallengeArenaProjector.jsx';
import { SOLVER_RACE_CATALOG, generateSolverRaceQuestion } from '../../../functions/shared/solverRace.mjs';
import { buildPublicToolPayload } from '../../../functions/shared/pathToolContracts.mjs';
import '../../../src/index.css';
import '../../../src/App.css';

const root = createRoot(document.getElementById('root'));
window.__show = (search) => {
  const params = new URLSearchParams(search);
  const structure = SOLVER_RACE_CATALOG.find((entry) => entry.id === params.get('q')) || SOLVER_RACE_CATALOG[0];
  const issued = generateSolverRaceQuestion(structure, params.get('seed') || 'projector-0');
  const long = params.get('equation');
  if (long) issued.equation = long;
  const question = params.get('plain') === '1' ? { ...issued, prompt: `Solve $${issued.equation}$.` } : issued;
  const payload = buildPublicToolPayload(question);
  if (long) payload.tool = { ...payload.tool, equation: long, equationLatex: undefined };
  const startsAt = Date.now() - 2000;
  const room = {
    roomId: 'projector-equation', title: 'Made-up class', status: 'running', challengeMode: 'solverRace',
    solverRaceFocus: 'mixed', solverRaceDifficulty: 'ramp', roundCount: 10, currentRound: 0, roundState: 'open',
    currentQuestion: { prompt: question.prompt, challengeFamily: question.challengeFamily, ...payload },
    timingMode: 'timed', startsAt, roundStartedAt: startsAt, endsAt: startsAt + 600000, roundEndsAt: startsAt + 600000,
  };
  const skill = params.get('skill');
  if (skill) Object.assign(room, { challengeMode: 'standard', currentQuestion: { prompt: 'Which value of x makes 3x + 4 = 19 true?', teksCode: skill, difficultyBand: 3 } });
  window.__equation = question.equation;
  flushSync(() => root.render(<LiveChallengeArenaProjector key={search} room={room} joinedCount={2} answeredCount={0} />));
};
window.__show(window.location.search);
