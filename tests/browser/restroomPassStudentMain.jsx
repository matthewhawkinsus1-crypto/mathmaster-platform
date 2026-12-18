// THE STUDENT'S RESTROOM PASS CARD, mounted as Home mounts it once the server says "on" (build step 3), with a
// stand-in server: the client restroomPassClient.js would be, answering from the scenario in the address and from
// what the driver pushes. Driven by tests/browser/restroomPassStudent.mjs.
//
//   ?scenario=open|line|beforeOpen|notInSession|afterClose|lunch|short|closedToday|unknownTimes|broken|limit
//   &history=some|empty|broken (the student's own passes this year)
//             |twoPasses|noPasses|passUsed|inLine|next|notNow|out|back
// window.__push({ ticket, board }) changes the live ticket or line, as the teacher's actions would;
// window.__calls lists the callables the card made.
import React from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import '../../src/App.css';
import RestroomPassCard from '../../src/components/student/restroomPass/RestroomPassCard.jsx';

const params = new URLSearchParams(window.location.search);
const scenario = params.get('scenario') || 'open';
const minutes = (offset) => new Date(Date.now() + offset * 60_000).toISOString();
const base = () => ({
  on: true, window: 'open', opensAt: minutes(-10), closesAt: minutes(40), endsAt: minutes(60), noPassStartMinutes: 20, noPassEndMinutes: 10,
  nextWeekStarts: '2027-01-18', waiting: 0, classId: 'class-a', at: minutes(0),
});
const SCENARIOS = {
  open: () => base(),
  line: () => ({ ...base(), waiting: 3 }),
  beforeOpen: () => ({ ...base(), window: 'beforeOpen', opensAt: minutes(5) }),
  notInSession: () => ({ ...base(), window: 'notInSession' }),
  afterClose: () => ({ ...base(), window: 'afterClose', closesAt: minutes(-1) }),
  lunch: () => ({ ...base(), window: 'noPassPeriod' }),
  short: () => ({ ...base(), window: 'tooShort' }),
  closedToday: () => ({ ...base(), window: 'closedToday' }),
  unknownTimes: () => ({ ...base(), window: 'timesUnknown' }),
  broken: () => ({ on: true, state: 'S20' }),
  limit: () => ({ ...base(), passesLeftThisWeek: 0, weeklyLimit: 2 }),
  twoPasses: () => ({ ...base(), passes: ['gold', 'bronze'], usableTiers: ['gold', 'bronze'] }),
  noPasses: () => ({ ...base(), passes: [], usableTiers: [] }),
  passUsed: () => ({ ...base(), passes: ['silver'], usableTiers: [] }),
  inLine: () => ({ ...base(), waiting: 3, ticket: { status: 'waiting', lineToken: 't3' }, requestId: 'rp_1' }),
  next: () => ({ ...base(), waiting: 2, ticket: { status: 'waiting', lineToken: 't1' }, requestId: 'rp_1' }),
  notNow: () => ({ ...base(), waiting: 2, ticket: { status: 'notNow', lineToken: 't2' }, requestId: 'rp_1' }),
  out: () => ({ ...base(), ticket: { status: 'out', goAt: minutes(-3) }, requestId: 'rp_1' }),
  emergencyOut: () => ({ ...base(), ticket: { status: 'out', goAt: minutes(-2) }, requestId: 'rp_1', emergency: true }),
  // A pass the teacher gave, after a reload: out, and not an Emergency pass.
  givenOut: () => ({ ...base(), ticket: { status: 'out', goAt: minutes(-3) }, requestId: 'rp_1', emergency: false }),
  back: () => ({ ...base(), ticket: { status: 'backClaimed', goAt: minutes(-6) }, requestId: 'rp_1' }),
  inLineBeforeOpen: () => ({ ...base(), window: 'beforeOpen', opensAt: minutes(5), waiting: 1, ticket: { status: 'waiting', lineToken: 't1' }, requestId: 'rp_1' }),
};
const BOARDS = { line: ['t1', 't2', 't3'], inLine: ['t1', 't2', 't3'], next: ['t1', 't2'], notNow: ['t1', 't2'], inLineBeforeOpen: ['t1'] };

// The student's own passes this year, as listMyRestroomPasses answers (?history=some|empty|broken).
const history = params.get('history') || 'some';
const HISTORIES = {
  some: [
    { date: '2027-01-11', period: 'Period 3', start: '2027-01-11T15:20:00.000Z', end: '2027-01-11T15:24:00.000Z', minutes: 4, emergency: false },
    { date: '2027-01-08', period: 'Period 3', start: '2027-01-08T15:20:00.000Z', end: '2027-01-08T15:21:00.000Z', minutes: 1, emergency: true },
    { date: '2027-01-07', period: 'Period 5', start: '2027-01-07T18:00:00.000Z', end: '2027-01-07T18:00:20.000Z', minutes: 0, emergency: false },
    { date: '2026-12-15', period: 'Period 3', start: '2026-12-15T15:40:00.000Z', end: '2026-12-15T15:47:00.000Z', minutes: 7, emergency: false },
  ],
  empty: [],
};

// The stand-in server.
const listeners = { ticket: null, board: null };
let board = { waiting: BOARDS[scenario] || [], outCount: 0 };
let ticket = SCENARIOS[scenario]?.()?.ticket ?? null;
window.__calls = [];
const stand = {
  state: async () => { window.__calls.push('restroomPassState'); return { ...SCENARIOS[scenario](), ticket, ...(ticket ? { requestId: 'rp_1' } : {}) }; },
  request: async ({ kind, tier = null }) => {
    window.__calls.push(`requestRestroomPass:${kind}${tier ? `:${tier}` : ''}`);
    ticket = kind === 'emergency' ? { status: 'out', goAt: minutes(0) } : { status: 'waiting', lineToken: 'mine' };
    if (kind !== 'emergency') board = { ...board, waiting: [...board.waiting, 'mine'] };
    listeners.board?.(board);
    return { requestId: 'rp_1', ticket };
  },
  leave: async () => {
    window.__calls.push('leaveRestroomPassLine');
    board = { ...board, waiting: board.waiting.filter((token) => token !== 'mine') };
    ticket = null;
    listeners.board?.(board);
    listeners.ticket?.(null);
    return { status: 'left' };
  },
  back: async () => {
    window.__calls.push('markRestroomPassBack');
    ticket = { ...ticket, status: 'backClaimed' };
    listeners.ticket?.(ticket);
    return { status: 'backClaimed' };
  },
  history: async () => {
    window.__calls.push('listMyRestroomPasses');
    if (history === 'broken') throw new Error('stand-in: the history could not load');
    return { passes: HISTORIES[history] || [] };
  },
  watchTicket: (requestId, onValue) => { listeners.ticket = onValue; onValue(ticket); return () => { listeners.ticket = null; }; },
  watchBoard: (classId, onValue) => { listeners.board = onValue; onValue(board); return () => { listeners.board = null; }; },
};
window.__push = ({ ticket: nextTicket, board: nextBoard } = {}) => {
  if (nextBoard !== undefined) { board = nextBoard; listeners.board?.(board); }
  if (nextTicket !== undefined) { ticket = nextTicket; listeners.ticket?.(ticket); }
};
window.__minutesFromNow = minutes;

function Page() {
  return <div style={{ maxWidth: 920, margin: '0 auto', padding: 'clamp(16px, 4vw, 34px) clamp(12px, 3vw, 20px)' }}><RestroomPassCard client={stand} /></div>;
}
createRoot(document.getElementById('root')).render(<Page />);
