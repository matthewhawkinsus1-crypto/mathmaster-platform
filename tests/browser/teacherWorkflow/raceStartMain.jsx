/*
 * A STUDENT'S LIVE CHALLENGE SCREEN AS A CLASSIC ROUND STARTS.
 *
 * The real LiveChallengeStudent over the in-memory Firestore: one room, its
 * first round `?in=<seconds>` away (default 8), one player. No server: the
 * clock falls back to this device's own. Driven by the Journeys beside it.
 */
import { createRoot } from 'react-dom/client';
import { MathfieldElement } from 'mathlive';
import LiveChallengeStudent from '../../../src/components/liveChallenge/LiveChallengeStudent.jsx';
import { harnessStore, Timestamp } from './fakeFirestore.js';
import '../../../src/index.css';
import '../../../src/App.css';

MathfieldElement.fontsDirectory = '/node_modules/mathlive/fonts';

const STUDENT = 'harness-student';
const ROOM = 'race-start';
const wait = Number(new URLSearchParams(window.location.search).get('in') || 8);
const startsAtMs = Date.now() + wait * 1000;
const at = (seconds) => Timestamp.fromMillis(startsAtMs + seconds * 1000);
const invite = { studentId: STUDENT, roomId: ROOM, playerKey: 'p1', alias: 'Silver Panther 21', status: 'running' };
harnessStore.set(`liveChallengeInvites/${STUDENT}`, invite);
harnessStore.set(`liveChallengeRooms/${ROOM}`, {
  title: 'Unit rates', status: 'running', currentRound: 0, roundCount: 5, roundSeconds: 60, activeRoundSeconds: 60,
  startsAt: at(0), roundStartedAt: at(0), endsAt: at(60), roundEndsAt: at(60), timingMode: 'timed',
  currentQuestion: { questionInstanceId: 'q1', prompt: 'A car goes 120 miles in 2 hours. How many miles does it go in 1 hour?', standard: '6.2A', responseFields: [{ id: 'a', label: 'Miles', inputProfile: 'number' }] },
});
harnessStore.set(`liveChallengeRooms/${ROOM}/players/p1`, { alias: invite.alias, joined: true, score: 0, correctCount: 0 });

createRoot(document.getElementById('root')).render(<LiveChallengeStudent invite={invite} studentProfile={{ studentId: STUDENT }} onExit={() => {}} />);
