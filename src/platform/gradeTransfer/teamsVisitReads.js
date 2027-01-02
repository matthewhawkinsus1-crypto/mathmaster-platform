/*
 * THE TEAMS SYNC ANSWERS KEPT FOR THE VISIT (./visitReads.js; review of the
 * stack, findings 8 and 15).
 *
 * WHO LOADS THIS: the new teacher view's Home card and Points & passes, and
 * Grade Export's sync card (components/teacher/TeamsSyncClassCard.jsx), which
 * both views draw. So it is fetched with Grade Export in the classic view
 * too, never in a first load. WHO READS A KEPT ANSWER: the new view only (the
 * card asks getTeamsSyncStateForVisit when it is given a `focus`, which the
 * classic screen never gives; without one it calls ./teamsSyncStore.js's
 * getTeamsSyncState, as always).
 *
 * A call in the store that may change a class's sync state tells this module
 * (onTeamsSyncWrite), which drops that class's kept answers, so a screen that
 * asks afterwards asks the server. The make-up rules are not kept at all
 * (readTeamsMakeupRules below).
 */
import { getTeamsSyncMirror, getTeamsSyncState, onTeamsSyncWrite } from './teamsSyncStore.js';
import { createVisitReads, makeupRulesFromServer } from './visitReads.js';

const visitReads = createVisitReads();
/** True for a teacher whose district has no gradebook sync: no class has sync state, and the server is not asked (SCREENS_FOLLOW_DISTRICT, off: folded away). */
const noSync = () => globalThis.__SCREENS_FOLLOW_DISTRICT__ && globalThis.mathmasterDistrict?.features.gradebookSync === false;
export const forgetTeamsSyncReads = (classId) => visitReads.forget((key) => !classId || key.endsWith(`|${classId}`));
onTeamsSyncWrite(forgetTeamsSyncReads);

/** A class's sync state, kept for a minute and shared by every screen that asks (unless `fresh`). */
export const TEAMS_SYNC_STATE_KEPT_MS = 60_000;
export const getTeamsSyncStateForVisit = ({ classId, maxAgeMs = TEAMS_SYNC_STATE_KEPT_MS, fresh = false }) => (
  globalThis.__SCREENS_FOLLOW_DISTRICT__ && noSync() ? Promise.resolve(null) : visitReads.read(`state|${classId}`, () => getTeamsSyncState({ classId }), { maxAgeMs, fresh })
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
export const readTeamsMakeupRules = ({ classId }) => makeupRulesFromServer(globalThis.__SCREENS_FOLLOW_DISTRICT__ && noSync() ? async () => null : getTeamsSyncMirror, classId);
