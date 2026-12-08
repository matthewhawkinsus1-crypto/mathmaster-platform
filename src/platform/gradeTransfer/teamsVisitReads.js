/*
 * THE TEAMS SYNC ANSWERS THE NEW TEACHER VIEW KEEPS FOR THE VISIT
 * (./visitReads.js; review of the stack, findings 8 and 15).
 *
 * Fetched with the new view's screens, never in a first load: the callables
 * themselves are ./teamsSyncStore.js's, unchanged, and every classic screen
 * calls them as before. A call there that may change a class's sync state
 * tells this module (onTeamsSyncWrite), which drops that class's kept
 * answers, so a screen that asks afterwards asks the server.
 */
import { getTeamsSyncMirror, getTeamsSyncState, onTeamsSyncWrite } from './teamsSyncStore.js';
import { createVisitReads, makeupRulesFromServer } from './visitReads.js';

const visitReads = createVisitReads();
export const forgetTeamsSyncReads = (classId) => visitReads.forget((key) => !classId || key.endsWith(`|${classId}`));
onTeamsSyncWrite(forgetTeamsSyncReads);

/** A class's sync state, kept for a minute and shared by every screen that asks (unless `fresh`). */
export const TEAMS_SYNC_STATE_KEPT_MS = 60_000;
export const getTeamsSyncStateForVisit = ({ classId, maxAgeMs = TEAMS_SYNC_STATE_KEPT_MS, fresh = false }) => (
  visitReads.read(`state|${classId}`, () => getTeamsSyncState({ classId }), { maxAgeMs, fresh })
);
/** How old the kept answer is (ms), or null when none is kept. */
export const teamsSyncStateAgeMs = (classId) => visitReads.ageMs(`state|${classId}`);

/**
 * The class's make-up links and rules only, ASKED OF THE SERVER EVERY TIME
 * (re-review, finding 5). They were kept for ten minutes: a make-up named in
 * another tab, on another device or by the extension was not seen, and the
 * Late Pass list said a pass was allowed where the server refuses
 * (makeup-assignment). The screen that asks keeps the answer for as long as
 * it is open and asks again when it is opened or refreshed; nothing is kept
 * here. They are read from the mirror's answer (the one callable that returns
 * them), which also carries each section's whole TEAMS mirror and gradebook
 * copy: that part is let go at once. `fresh: true` on the answer says it is
 * the server's, for this request.
 */
export const readTeamsMakeupRules = ({ classId }) => makeupRulesFromServer(getTeamsSyncMirror, classId);
