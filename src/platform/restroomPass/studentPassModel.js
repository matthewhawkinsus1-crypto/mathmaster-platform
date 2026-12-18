/*
 * WHAT A STUDENT'S RESTROOM PASS CARD SHOWS (docs/plans/2026-12-16-restroom-pass-district-design.md, 2.2 to 2.4;
 * #775's states S1 to S27; build step 3). Pure: the same inputs give the same card.
 *
 *   studentPassCard({ answer, ticket, board, ui, nowMs })
 *
 *   answer   restroomPassState's answer for the student (functions/lib/restroomPassStore.js studentState)
 *   ticket   the student's own ticket as the device reads it live (restroomPassTickets/{requestId}), or null
 *   board    the class's line as the device reads it live (restroomPassBoards/{classId}): tokens and a count only
 *   ui       what the student is doing on this screen: { confirmingEmergency, choosingTier, emergency, closed }
 *   nowMs    the server's time now (the device's clock corrected by the answer's `at`)
 *
 * Answers null when there is no card (the pass is not on for this student), or { state, title, lines, actions,
 * line, timer }. Every state's words are studentPassWords' (functions/shared/restroomPass.mjs), ending with the
 * in-person line. A marked student's answer is an unmarked student's in a class with no limit, so nothing here can
 * tell them apart.
 *
 * Loaded only by the pass's own later chunk: never by a file in any first load (the closure test,
 * tests/platform/restroomPassStep3.test.mjs).
 */
import { PASS_TIERS, studentPassWords, studentStateForWindow } from '../../../functions/shared/restroomPass.mjs';

const MINUTE_MS = 60_000;
const minutesUntil = (iso, nowMs) => Math.max(1, Math.ceil((Date.parse(iso) - nowMs) / MINUTE_MS));
const weekdayOf = (dateKey) => new Date(`${dateKey}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
const clockOf = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const tierName = (tier) => `${tier.charAt(0).toUpperCase()}${tier.slice(1)}`;

/** The window as it stands now, from the answer's times: the server decides again on every request. */
export const windowNow = (answer, nowMs) => {
  const at = (iso) => (iso ? Date.parse(iso) : null);
  const ends = at(answer.endsAt);
  if (ends !== null && nowMs >= ends) return 'notInSession';
  if (answer.window === 'beforeOpen' && at(answer.opensAt) !== null && nowMs >= at(answer.opensAt)) return nowMs >= at(answer.closesAt) ? 'afterClose' : 'open';
  if (answer.window === 'open' && at(answer.closesAt) !== null && nowMs >= at(answer.closesAt)) return 'afterClose';
  return answer.window;
};

/** Each button of a state: what it does, and how it looks. */
const ACTIONS = Object.freeze({
  'Ask to go': { id: 'request', tone: 'primary' },
  'Get in line': { id: 'request', tone: 'primary' },
  Emergency: { id: 'confirmEmergency', tone: 'danger' },
  'Go now': { id: 'emergency', tone: 'danger' },
  Cancel: { id: 'cancel', tone: 'plain' },
  'Leave the line': { id: 'leave', tone: 'plain' },
  "I'm back": { id: 'back', tone: 'primary' },
});

const card = (state, values, extra = {}) => {
  const words = studentPassWords(state, values);
  const actions = words.buttons.map((label) => {
    if (ACTIONS[label]) return { ...ACTIONS[label], label };
    // "Use Gold", "Use Silver" (S22): ask to go with that pass.
    const tier = label.startsWith('Use ') ? label.slice(4).toLowerCase() : null;
    return { id: 'request', tone: 'primary', label, tier };
  });
  return Object.freeze({ state, title: words.title, lines: words.lines, actions, line: extra.line ?? null, timer: extra.timer ?? null });
};

/** The pass the student would use: the highest they may use now (#775 19.4). */
const chosenTier = (answer) => [...(answer.usableTiers || [])].sort((a, b) => PASS_TIERS.indexOf(b) - PASS_TIERS.indexOf(a))[0] ?? null;

export const studentPassCard = ({ answer = null, ticket = null, board = null, ui = {}, nowMs = Date.now() } = {}) => {
  if (!answer || answer.on !== true) return null;
  if (answer.state === 'S20') return card('S20', {});
  // A pass the teacher closed: the ticket is gone (S26), until the student moves on.
  if (ui.closed) return card('S26', {});
  const own = ticket ?? answer.ticket ?? null;
  const waiting = Array.isArray(board?.waiting) ? board.waiting.length : Number(answer.waiting) || 0;
  const window = windowNow(answer, nowMs);
  if (own) {
    const place = own.lineToken && Array.isArray(board?.waiting) ? board.waiting.indexOf(own.lineToken) + 1 : 0;
    const line = place > 0 ? { count: waiting, place } : null;
    if (own.status === 'notNow') return card('S12', {}, { line });
    if (own.status === 'waiting') {
      if (window === 'beforeOpen') return card('S25', { place: place || 1, startMinutes: answer.noPassStartMinutes, minutes: minutesUntil(answer.opensAt, nowMs) }, { line });
      return place === 1 ? card('S9', {}, { line }) : card('S8', { place: place || '…' }, { line });
    }
    if (own.status === 'backClaimed') return card('S11', {});
    if (own.status === 'out') {
      const timer = { startedAt: own.goAt };
      // An Emergency pass: just taken on this screen, or (after a reload) as the server's answer says.
      const emergency = ui.emergency === true || answer.emergency === true;
      return emergency ? card('S17', {}, { timer }) : card('S10', { startedAt: clockOf(own.goAt) }, { timer });
    }
  }
  if (ui.confirmingEmergency) return card('S16', {});
  const windowState = studentStateForWindow({ state: window }, { waiting });
  const values = {};
  if (windowState === 'S2') Object.assign(values, { minutes: minutesUntil(answer.opensAt, nowMs), startMinutes: answer.noPassStartMinutes });
  if (windowState === 'S3') Object.assign(values, { endMinutes: answer.noPassEndMinutes, minutesLeft: minutesUntil(answer.endsAt, nowMs) });
  if (windowState === 'S7') Object.assign(values, { waiting, place: waiting + 1 });
  const asking = ['S2', 'S6', 'S7', 'S21'].includes(windowState);
  // Limits and passes, only where the student could ask (a marked student's answer carries neither).
  if (asking && Number.isInteger(answer.passesLeftThisWeek) && answer.passesLeftThisWeek <= 0) {
    return card('S13', { limit: answer.weeklyLimit, nextDay: weekdayOf(answer.nextWeekStarts) });
  }
  if (asking && Array.isArray(answer.passes)) {
    if (!answer.passes.length) return card('S23', { nextDay: weekdayOf(answer.nextWeekStarts) });
    if (!(answer.usableTiers || []).length) return card('S24', { tier: tierName([...answer.passes].sort((a, b) => PASS_TIERS.indexOf(b) - PASS_TIERS.indexOf(a))[0]) });
    if (ui.choosingTier && answer.usableTiers.length > 1) {
      const [higher, lower] = [...answer.usableTiers].sort((a, b) => PASS_TIERS.indexOf(b) - PASS_TIERS.indexOf(a));
      return card('S22', { choices: `You have a ${tierName(higher)} pass and a ${tierName(lower)} pass.`, higher: tierName(higher), lower: tierName(lower) });
    }
  }
  const line = windowState === 'S7' ? { count: waiting, place: waiting + 1, yours: false } : null;
  const shown = card(windowState, values, { line });
  // With two passes to choose from, Ask to go opens the choice (S22); with one, it uses it.
  const tier = Array.isArray(answer.passes) ? chosenTier(answer) : null;
  const choose = Array.isArray(answer.usableTiers) && answer.usableTiers.length > 1;
  return Object.freeze({ ...shown, actions: shown.actions.map((action) => (action.id === 'request' ? { ...action, ...(choose ? { id: 'chooseTier' } : { tier }) } : action)) });
};

/*
 * THE STUDENT'S OWN PASSES THIS SCHOOL YEAR (step 3 item 4; the owner's answer to N10, 2026-12-17). From
 * listMyRestroomPasses (function 5), which returns per pass only date, period, start, end, minutes and emergency yes
 * or no, newest first. One row a pass, in the server's order. No total, no count, no average and no comparison with
 * anyone: a list of what happened, nothing measured against a limit.
 */
const historyDate = (dateKey) => (/^\d{4}-\d{2}-\d{2}$/.test(String(dateKey))
  ? new Date(`${dateKey}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })
  : 'Date not recorded');
const historyMinutes = (pass) => {
  if (!pass.end) return 'Still open';
  if (!Number.isFinite(pass.minutes)) return 'Time not recorded';
  if (pass.minutes < 1) return 'Under 1 minute';
  return pass.minutes === 1 ? '1 minute' : `${pass.minutes} minutes`;
};

export const HISTORY_WORDS = Object.freeze({
  open: 'My passes this year',
  hide: 'Hide my passes',
  title: 'My passes this school year',
  empty: 'You have no passes this school year.',
  loading: 'Loading your passes…',
  problem: 'Your passes could not load. Try again later.',
});

/** The rows of the student's own list: { key, date, period, minutes, kind } each, words only. */
export const studentPassHistory = (passes) => {
  const list = Array.isArray(passes) ? passes.filter((pass) => pass && typeof pass === 'object') : [];
  return Object.freeze({
    title: HISTORY_WORDS.title,
    empty: list.length === 0 ? HISTORY_WORDS.empty : null,
    rows: Object.freeze(list.map((pass, index) => Object.freeze({
      key: `${pass.start ?? pass.date ?? 'pass'}-${index}`,
      date: historyDate(pass.date),
      period: String(pass.period ?? '').trim() || 'Period not recorded',
      minutes: historyMinutes(pass),
      kind: pass.emergency === true ? 'Emergency' : 'Pass',
    }))),
  });
};
