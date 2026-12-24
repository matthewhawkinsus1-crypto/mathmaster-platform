/*
 * THE LIVE CHALLENGE PROJECTOR, IN ITS LOBBY, for its Start button.
 *
 * The real LiveChallengeArenaProjector and one student ready. No server: a press writes "started" on the page.
 */
import { createRoot } from 'react-dom/client';
import LiveChallengeArenaProjector from '../../../src/components/liveChallenge/LiveChallengeArenaProjector.jsx';
import { installTextScale } from '../../../src/platform/layout/textScale.js';
import '../../../src/index.css';
import '../../../src/App.css';

// The browser's text-size setting as a number, as main.jsx installs it.
installTextScale(window);

const title = new URLSearchParams(window.location.search).get('title') || 'Period 3 Warm-Up Challenge';
const room = { roomId: 'r1', title, status: 'lobby', eligibleCount: 24, currentRound: 0, roundCount: 5, roundSeconds: 60 };
const nothing = () => {};
createRoot(document.getElementById('root')).render(<LiveChallengeArenaProjector room={room} joinedCount={1} onExit={nothing} onStart={() => { document.body.dataset.started = "yes"; }} onToggleMute={nothing} onEnableAudio={nothing} />);
