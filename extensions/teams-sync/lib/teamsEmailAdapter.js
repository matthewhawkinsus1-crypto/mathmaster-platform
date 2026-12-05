// TEAMS'S EMAIL PARENTS SCREEN: THE ADAPTER THE EMAIL RUNNER USES
// (teamsEmailRunner.js). Plan: docs/plans/2026-12-04-teams-failure-notices.md.
//
// The real driver is teamsEmailDriver.js, built from the read-only map of
// 2026-12-04 (docs/plans/2026-12-04-teams-email-parents-map.md).
// `createUnmappedTeamsEmailAdapter` is the stand-in that stops a run before
// anything is claimed or typed (kept for a TEAMS that changes under us).
//
// THE INTERFACE (every method async; a method throws an error with
// `stopRun: true` for anything that ends the run, such as signed out or a
// page it does not recognize, and one with `failJob: true` when TEAMS
// certainly refused this email before Send; it never guesses):
//
//   where()                       -> { page: 'signin' | 'emailParents' | 'gradebook' | 'other', sectionRef }
//   openEmailParents({ sectionRef }) -> { ok, reason }
//                                    open that TEAMS section's Email Parents screen
//   readScreen()                  -> { sectionRef, students: [{ sis, selected, listed, why }], subject, body,
//                                      attachGrade, report, canSend, parentsMatch, copyTeacherOk }
//                                    every student TEAMS lists, by district ID, and what is ticked;
//                                    `listed: false` = TEAMS cannot email them (`why`: notOnRoster,
//                                    noParentEmail); `report` the chosen report ('No Report' for a
//                                    class-wide message)
//   setSelection({ sisIds })      -> tick exactly these students, untick every other
//                                    (TEAMS auto-selects failing students when it opens)
//   setMessage({ subject, body })  -> fill the body, and the subject only when it is a string
//                                    (undefined keeps TEAMS's own subject)
//   setAttachGrade({ on })         -> TEAMS's "attach the student's grade" option
//   pressSend()                    -> press Send. Called only by the runner's pressSendOnce
//   readConfirmation()            -> { seen, sentTo: [sis] | null, familyCount: number | null, reason }
//                                    what TEAMS shows after Send; `seen` false when nothing
//                                    confirms it within the wait
//   leave()                       -> leave the screen without sending (Cancel, or back)
//
// WHAT THE MAP MUST CONFIRM before the real driver is written (the plan's list):
// per-section screen; students listed by district ID; one-by-one ticks; the
// auto-selection; the attach-grade option and which grade it attaches; plain
// text subject/body and their limits; ONE EMAIL PER FAMILY (never one email
// showing families each other's addresses); which guardians get it; what
// TEAMS shows after Send and whether recipients can be read back; a sent log
// the teacher can check; any confirm dialog before sending.

export const TEAMS_EMAIL_NOT_MAPPED = 'TEAMS\'s Email Parents screen is not mapped yet, so the extension cannot send through it. Nothing was typed or sent.';

const notMapped = () => { throw Object.assign(new Error(TEAMS_EMAIL_NOT_MAPPED), { stopRun: true, notMapped: true }); };

/** The stand-in until the map lands: every step refuses, before anything is typed. */
export const createUnmappedTeamsEmailAdapter = () => Object.freeze({
  mapped: false,
  where: notMapped,
  openEmailParents: notMapped,
  readScreen: notMapped,
  setSelection: notMapped,
  setMessage: notMapped,
  setAttachGrade: notMapped,
  pressSend: notMapped,
  readConfirmation: notMapped,
  leave: async () => {},
});
