/*
 * WHEN THE NOTICE AND THE CLOSED SCREEN COME AND GO
 * (docs/plans/2026-12-28-maintenance-mode.md, sections 3 and 5).
 *
 * The page hears of a closing from the record platformFlags/maintenance. But
 * reopening by the clock writes nothing, and a device's own clock can be
 * wrong. So the times are the server's, which it is asked for, and:
 *
 *   - the closed screen shows only once the server has answered this page. If
 *     it never does, only the notice shows: a fault here must not lock anybody
 *     out;
 *   - it goes away only when the server says MathMaster is open, whatever the
 *     record or the clock says (a restore can put back an old record), or, with
 *     no answer, once the closing's own last moment has passed;
 *   - the pages ask at slightly different moments, so that they do not all
 *     arrive at once.
 */
import { PHASE, believedFlag, maintenanceStateOf } from '../../../functions/shared/maintenance.mjs';

const SECOND = 1000;
/** Up to this long after closing, or after the return time, before a page asks. */
export const ASK_WITHIN_MS = Object.freeze({ announced: 10 * SECOND, closing: 15 * SECOND, opening: 30 * SECOND });
/** Asked again: after no answer or an unexpected one, and while closed. */
export const ASK_AGAIN_MS = 30 * SECOND;
export const ASK_WHILE_CLOSED_MS = 5 * 60 * SECOND;
/** The longest the page goes without looking at the time (a browser slows or stops the timers of a sleeping tab). */
const LOOK_EVERY_MS = 60 * SECOND;

const NOTHING = Object.freeze({ show: 'nothing' });

/**
 * `ask()` gives the server's maintenanceStatus; `onView(view)` is told what to
 * show: { show: 'nothing' | 'notice' | 'closed' | 'let-in', state, nowMs }.
 */
export const createMaintenanceWatch = ({ ask, onView, clock = () => Date.now(), random = Math.random, setTimer = (work, ms) => setTimeout(work, ms), clearTimer = (id) => clearTimeout(id) }) => {
  let known = null;
  let ahead = null; // the server's clock less this device's, once it has answered
  let closed = null; // the closing the server last said is running
  let letIn = false;
  let openAsOf = null; // the closing the server said is NOT running, though the record says so
  let asking = false;
  let unanswered = false; // the last asking got no answer: the next has its own time, and nothing brings it forward
  let askAt = null;
  let timer = null;
  let ended = false;

  const now = () => clock() + (ahead ?? 0);
  const within = (ms) => Math.round(random() * ms);
  const askIn = (ms) => {
    const at = clock() + ms;
    if (askAt === null || at < askAt) askAt = at;
  };

  const viewOf = (state) => {
    const nowMs = now();
    if (closed) return letIn ? { show: 'let-in', state: closed, nowMs } : { show: 'closed', state: { ...closed, overdue: nowMs >= closed.reopensAtMs }, nowMs };
    if (state.phase === PHASE.ANNOUNCED || state.phase === PHASE.LAST_CALL) return { show: 'notice', state, nowMs };
    // By the server's own time it is closed: the screen need not wait for the answer about this person.
    if (state.phase === PHASE.CLOSED && ahead !== null && openAsOf !== state.closesAtMs) return { show: 'closed', state, nowMs };
    return NOTHING;
  };

  const look = () => {
    if (ended) return;
    const state = maintenanceStateOf(known, now());
    if (unanswered && (closed || state.phase !== PHASE.OPEN)) { /* asked again at its own time */ }
    else if (state.phase === PHASE.CLOSED && !closed) askIn(ahead === null ? 0 : openAsOf === state.closesAtMs ? ASK_AGAIN_MS : within(ASK_WITHIN_MS.closing));
    else if (closed && state.phase !== PHASE.CLOSED) askIn(within(ASK_WITHIN_MS.opening));
    else if (state.phase !== PHASE.OPEN && ahead === null) askIn(within(ASK_WITHIN_MS.announced));
    else if (state.phase === PHASE.OPEN && !closed) { askAt = null; unanswered = false; }
    onView(viewOf(state));
    if (askAt !== null && askAt <= clock() && !asking) { answer(); return; }
    clearTimer(timer);
    timer = null;
    if (state.phase === PHASE.OPEN && !closed) return;
    const next = [askAt === null ? null : askAt - clock(), state.closesAtMs - now(), state.closesAtMs - 15 * 60 * SECOND - now(), state.reopensAtMs - now(), LOOK_EVERY_MS].filter((ms) => ms !== null && ms > 0);
    timer = setTimer(look, Math.max(Math.min(...next), 50));
  };

  const answer = async () => {
    asking = true;
    askAt = null;
    clearTimer(timer);
    timer = null;
    const sent = clock();
    let status = null;
    try {
      status = await ask();
    } catch { /* no answer: what shows stays, and it is asked again */ }
    asking = false;
    unanswered = !status || !Number.isFinite(status.serverNowMs);
    if (unanswered) {
      askIn(ASK_AGAIN_MS + within(ASK_AGAIN_MS));
      // Past the closing's own last moment the server opens by itself: the screen does not wait for an answer that may never come.
      if (closed && now() >= closed.opensByItselfAtMs && maintenanceStateOf(known, now()).phase !== PHASE.CLOSED) closed = null;
    } else {
      ahead = status.serverNowMs - (sent + clock()) / 2;
      if (status.phase === PHASE.CLOSED) {
        closed = { phase: PHASE.CLOSED, closesAtMs: status.closesAtMs, reopensAtMs: status.reopensAtMs, opensByItselfAtMs: status.opensByItselfAtMs, kind: status.kind, overdue: status.overdue === true };
        letIn = status.letIn === true;
        openAsOf = null;
        askIn(ASK_WHILE_CLOSED_MS + within(ASK_WITHIN_MS.opening));
      } else {
        closed = null;
        letIn = false;
        const state = maintenanceStateOf(known, now());
        // Asked just before it closed, the server says when, not that it is open.
        const closingToo = status.closesAtMs === state.closesAtMs;
        openAsOf = state.phase === PHASE.CLOSED && !closingToo ? state.closesAtMs : null;
      }
    }
    look();
  };

  return {
    /** The record, each time it is read; null when there is none. */
    flagChanged(data) {
      known = believedFlag(known, data ?? null, now());
      look();
    },
    look,
    stop() {
      ended = true;
      clearTimer(timer);
    },
  };
};
