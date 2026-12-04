// What Parent Contact offers the MathMaster TEAMS Sync extension that sends
// emails to families through TEAMS's Email Parents screen:
// `window.mathmasterTeamsNotices`, present only while a teacher has Parent
// Contact open.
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
//            reason, confirmation: { selectedAtSend, sentTo, familyCount, note } })
//   release({ runnerId, jobId, attemptId, reason })  -> nothing was pressed
//
// Only these fields are passed on. The bridge holds no state.

const loadStore = () => import('./teamsNoticeStore.js');

export const TEAMS_NOTICE_BRIDGE_VERSION = 1;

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
