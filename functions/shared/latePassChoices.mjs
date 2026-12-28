/*
 * WHAT A CLASS'S LATE PASS DOES (docs/plans/teacher-settings-design.md, S9 to
 * S11; teacher settings, step 5; the owner's T9 to T11, Q581 to Q583).
 *
 *   does    reopen       a closed lesson opens again (today)
 *           fullCredit   late work on a lesson that is still open gets full credit
 *           both         whichever the lesson needs
 *   hours   24 (today), 48 or 72
 *   opens   Classwork and Practice (today), or one of them
 *
 * NEVER A WARM-UP, AN EXIT TICKET OR A TEST, whatever is stored: the choice is
 * only among those two sections (T11). Recovery and the retest are their
 * second chance.
 *
 * Kept on the class's Late Pass settings (latePassClassPolicies), read when a
 * pass is used, like the class's other Late Pass settings: a change reaches the
 * next pass, never one already used.
 *
 * Pure: no Firebase, no clock.
 */
import { LATE_PASS_REOPENS, latePassTimeWords } from './latePass.mjs';
import { latePassChoicesOn } from './teachingSettingsSwitch.mjs';

export const LATE_PASS_DOES = Object.freeze({ REOPEN: 'reopen', FULL_CREDIT: 'fullCredit', BOTH: 'both' });
export const LATE_PASS_HOURS = Object.freeze([24, 48, 72]);
export const LATE_PASS_OPENS = Object.freeze({ BOTH: 'both', CLASSWORK: 'classwork', PRACTICE: 'practice' });
export const LATE_PASS_TODAY = Object.freeze({ does: LATE_PASS_DOES.REOPEN, hours: 24, opens: LATE_PASS_OPENS.BOTH });

const ALLOWED = Object.freeze({ does: Object.values(LATE_PASS_DOES), hours: LATE_PASS_HOURS, opens: Object.values(LATE_PASS_OPENS) });
export const LATE_PASS_CHOICE_KEYS = Object.freeze(Object.keys(ALLOWED));
export const latePassChoiceAllowed = (key, value) => ALLOWED[key]?.includes(value) === true;

/** The class's choices; anything missing or not allowed is today's. Off: today's. */
export const latePassChoicesFor = (stored = null) => (latePassChoicesOn()
  ? Object.fromEntries(LATE_PASS_CHOICE_KEYS.map((key) => [key, latePassChoiceAllowed(key, stored?.[key]) ? stored[key] : LATE_PASS_TODAY[key]]))
  : { ...LATE_PASS_TODAY });

/** The sections a pass may open in this class. */
export const latePassOpensRoles = ({ opens }) => LATE_PASS_REOPENS.filter((role) => opens === LATE_PASS_OPENS.BOTH || opens === role);
export const latePassReopens = ({ does }) => does !== LATE_PASS_DOES.FULL_CREDIT;
export const latePassGivesFullCredit = ({ does }) => does !== LATE_PASS_DOES.REOPEN;

const NAMES = Object.freeze({ classwork: 'Classwork', practice: 'Practice' });
export const latePassSectionNames = (roles) => roles.map((role) => NAMES[role]).filter(Boolean).join(' and ');

/** What the student reads before a pass is spent on late work that is still open. */
export const latePassFullCreditSentence = (roles, windowEndsAtMs) => `Full credit on ${latePassSectionNames(roles)}: the late work you did, and what you do by ${latePassTimeWords(windowEndsAtMs)}.`;

export const LATE_PASS_CLOSED_FOR_GOOD = Object.freeze({
  code: 'closed-not-reopened',
  message: 'This is closed. In your class, a Late Pass gives full credit on late work that is still open.',
});
export const LATE_PASS_EXCUSED = Object.freeze({
  code: 'excused',
  message: 'Your teacher excused you from this, so you do not need a pass.',
});
export const LATE_PASS_NOTHING_LOST = 'You lost no late points here, and nothing is left to do.';
