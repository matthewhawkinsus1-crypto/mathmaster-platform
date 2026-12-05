// What MathMaster offers the MathMaster TEAMS Sync extension that sends
// emails to families through TEAMS's Email Parents screen:
// `window.mathmasterTeamsNotices`, present on EVERY teacher screen
// (app/teacher/useTeamsNoticeBridge.js, as window.mathmasterTeamsSync is).
// It used to be installed only inside Parent Contact → Failure notices, so a
// teacher who left that view while TEAMS was sending lost the report of a
// confirmed send (review of #701).
//
// The extension has no MathMaster sign-in of its own. It runs these calls in
// the teacher's MathMaster tab, so each goes through the teamsNoticeOutbox
// callable as the teacher, and the server hands out only that teacher's own
// jobs, under the family-messaging switch (off / test / live). The same
// pattern as the Discipline Tracker's window.mathmasterFamilyMessages.
//
// The protocol, one job (one TEAMS section, one press of Send) at a time:
//
//   status()                                 -> { mode, queued, inFlight, needsTeacher }
//   claim({ runnerId })                      -> { mode, job | null, held }
//   start({ runnerId, jobId, attemptId })    -> about to press Send; a
//                                               rejection means do NOT press it
//   report({ runnerId, jobId, attemptId, outcome: 'sent' | 'failed' | 'unknown',
//            reason, confirmation: { selectedAtSend, sentTo, familyCount, note,
//                                    skipped: [{ sis, why }], subject } })
//            skipped: chosen students TEAMS could not email (why: notOnRoster |
//            noParentEmail); subject: TEAMS's own, read back before Send
//   release({ runnerId, jobId, attemptId, reason })  -> nothing was pressed
//
// Only these fields are passed on. The bridge holds no state.

const loadStore = () => import('./teamsNoticeStore.js');

export const TEAMS_NOTICE_BRIDGE_VERSION = 1;
/** Fired on window after each change the extension makes; the Failure notices screen reloads its list. */
export const TEAMS_NOTICE_CHANGED_EVENT = 'mathmaster:teams-notices-changed';
const SKIP_WHY = ['notOnRoster', 'noParentEmail'];

const districtIds = (value) => (Array.isArray(value) ? value.map((id) => String(id || '').trim()).filter(Boolean).slice(0, 200) : null);

export const createTeamsNoticeBridge = ({ api = null, onChange = () => {} } = {}) => {
  let calls = api ? Promise.resolve(api) : null;
  const outbox = async (payload) => {
    calls = calls || loadStore();
    const result = await (await calls).teamsNoticeOutbox(payload);
    // The screen shows each job's state; let it catch up (not for `status`).
    if (payload.action !== 'status') {
      try { onChange(); } catch { /* the screen may be closing */ }
    }
    return result;
  };
  const ids = ({ runnerId, jobId, attemptId } = {}) => ({ runnerId: String(runnerId || ''), jobId: String(jobId || ''), attemptId: String(attemptId || '') });
  return Object.freeze({
    version: TEAMS_NOTICE_BRIDGE_VERSION,
    status: () => outbox({ action: 'status' }),
    claim: ({ runnerId } = {}) => outbox({ action: 'claim', runnerId: String(runnerId || '') }),
    start: (input = {}) => outbox({ action: 'start', ...ids(input) }),
    report: (input = {}) => outbox({
      action: 'report',
      ...ids(input),
      outcome: String(input.outcome || ''),
      reason: String(input.reason || '').slice(0, 300),
      confirmation: {
        selectedAtSend: districtIds(input.confirmation?.selectedAtSend) || [],
        sentTo: districtIds(input.confirmation?.sentTo),
        familyCount: Number.isFinite(Number(input.confirmation?.familyCount)) && input.confirmation?.familyCount !== null ? Number(input.confirmation.familyCount) : null,
        note: String(input.confirmation?.note || '').slice(0, 200),
        skipped: (Array.isArray(input.confirmation?.skipped) ? input.confirmation.skipped : [])
          .map((entry) => ({ sis: String(entry?.sis || '').trim(), why: SKIP_WHY.includes(entry?.why) ? entry.why : 'notOnRoster' }))
          .filter((entry) => entry.sis).slice(0, 200),
        subject: String(input.confirmation?.subject || '').slice(0, 200),
      },
    }),
    release: (input = {}) => outbox({ action: 'release', ...ids(input), reason: String(input.reason || '').slice(0, 200) }),
  });
};

/** Expose the bridge on `target` (the window); returns the undo. */
export const installTeamsNoticeBridge = (bridge, target = globalThis) => {
  target.mathmasterTeamsNotices = bridge;
  return () => {
    if (target.mathmasterTeamsNotices === bridge) delete target.mathmasterTeamsNotices;
  };
};
