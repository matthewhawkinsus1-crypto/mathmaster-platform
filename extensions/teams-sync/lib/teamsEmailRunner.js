// The extension's send loop for emails to families through TEAMS (Parent
// Contact → Failure notices): one queued job at a time, from MathMaster's
// Parent Contact tab (window.mathmasterTeamsNotices) out through TEAMS's
// Email Parents screen in the teacher's own signed-in TEAMS tab.
// Plan: docs/plans/2026-12-04-teams-failure-notices.md.
//
// EVERY EMAIL SENT THROUGH TEAMS REACHES REAL FAMILIES. The loop is built
// around one rule: Send is pressed in exactly one place (`pressSendOnce`),
// only after MathMaster's `start` succeeded, and at most once per job. A job
// whose Send may have been pressed and whose result was not seen is reported
// `unknown`; the server never hands it out again by itself, and this loop
// never presses Send for it again.
//
// For each job (one TEAMS section, one press of Send):
//   1. claim the next job (or stop: none left);
//   2. open the section's Email Parents screen;
//   3. a chosen student TEAMS cannot email (not on its roster: dropped or
//      never scheduled; or no parent email) is SKIPPED, and reported by
//      district ID and why; MathMaster names them for the teacher to call.
//      None left: `failed`, nothing typed (owner's real sends, 2026-12-04);
//   4. tick exactly the rest, fill the body (and the subject only when the
//      teacher wrote one: TEAMS's own names the teacher, course and section),
//      set the report (the student's progress report for a failure notice,
//      "No Report" for a class-wide message);
//   5. read the screen back: the ticked students, subject, body, report,
//      Copy Teacher and the "Parents:" list must be exactly MathMaster's, or
//      `failed`, nothing sent (TEAMS auto-selects failing students: one left
//      ticked is refused);
//   6. read it back once more, right before `start`;
//   7. `start`, once; refused: leave, never press Send;
//   8. press Send once, and read TEAMS's answer;
//   9. "Email was sent!": `sent` with what TEAMS had selected at Send. The
//      report is retried, and saved in the browser (`pending`) until
//      MathMaster takes it, so a send TEAMS confirmed is never left without
//      its Parent Contacts. Not seen: `unknown`, and the run stops.
//
// The switch is TEAMS notices' own (off / on). Off: the run does nothing.
// There is no test mode: TEAMS has no test recipients.
//
// Two adapters, so the loop is the same in Chrome and in a test:
//   mathmaster: status(), claim({ runnerId }), start(ids), report(ids + …), release(ids + …)
//   teams: teamsEmailAdapter.js's interface
// and `pending`: { list(), save(entry), remove(jobId) } (chrome.storage.local
// in the panel), for confirmed sends MathMaster has not recorded yet.
//
// The log gets job ids, TEAMS sections, counts and outcomes only: never a
// name, an email address, a district ID or the message.

export const EMAIL_RUN_LIMITS = Object.freeze({ jobs: 20, reportTries: 5, reportFirstWaitMs: 1000 });

const reasonOf = (error) => String(error?.message || error || 'Unknown error').slice(0, 280);
const shortId = (id) => String(id || '').slice(0, 8);
/** A district ID however many leading zeros TEAMS or MathMaster wrote it with. */
const sisKey = (value) => String(value ?? '').trim().replace(/^0+(?=\d)/, '');
// Text as a family reads it: the same words in the same order. Whitespace is
// not compared: TEAMS's editor (CKEditor 4) writes "<br />\n" and newlines
// between paragraphs, turns double spaces into &nbsp;, and may fold blank
// lines; none of that changes what a family reads (review of #701: the old
// line-by-line compare refused every real message with a line break).
const asRead = (value) => String(value ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
const sameText = (left, right) => asRead(left) === asRead(right);
const NO_REPORT = 'No Report';
const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

/** A refusal from MathMaster's server (not a lost connection): asking again gets the same answer. */
export const isRefusal = (error) => /(^|\/)(failed-precondition|not-found|permission-denied|invalid-argument)$/.test(String(error?.code || ''));

/**
 * Which chosen students TEAMS can email. `screen.students` lists TEAMS's
 * students by district ID; one with `listed: false` has rows TEAMS cannot
 * email (`why`: notOnRoster for a dropped student, noParentEmail).
 * Returns { reachable: [sis], skipped: [{ sis, why }] }.
 */
export const emailReach = (screen, districtIds = []) => {
  const students = screen?.students || [];
  const reachable = [];
  const skipped = [];
  (districtIds || []).forEach((sis) => {
    const found = students.find((student) => sisKey(student.sis) === sisKey(sis));
    if (!found) skipped.push({ sis, why: 'notOnRoster' });
    else if (found.listed === false) skipped.push({ sis, why: found.why === 'noParentEmail' ? 'noParentEmail' : 'notOnRoster' });
    else reachable.push(sis);
  });
  return { reachable, skipped };
};

/**
 * Does the Email Parents screen hold exactly what MathMaster approved?
 * Returns { ok, reason, selected, subject } — `selected` is TEAMS's ticked
 * district IDs, `subject` the subject TEAMS will send.
 */
export const checkEmailScreen = (screen, job) => {
  const approved = new Set((job.districtIds || []).map(sisKey));
  const selected = (screen?.students || []).filter((student) => student.selected).map((student) => String(student.sis));
  const selectedKeys = new Set(selected.map(sisKey));
  const extra = [...selectedKeys].filter((key) => !approved.has(key));
  const missing = [...approved].filter((key) => !selectedKeys.has(key));
  const refuse = (reason) => ({ ok: false, reason, selected, subject: '' });
  if (screen?.sectionRef && screen.sectionRef !== job.sectionRef) return refuse(`TEAMS shows section ${screen.sectionRef}, not ${job.sectionRef}.`);
  if (extra.length) return refuse(`TEAMS also had ${plural(extra.length, 'student', 'students')} selected that you did not choose. Nothing was sent.`);
  if (missing.length) return refuse(`TEAMS did not select ${missing.length} of the chosen students. Nothing was sent.`);
  if (screen.parentsMatch === false) return refuse('The parents TEAMS lists on Submit Email are not the ones selected. Nothing was sent.');
  // An empty subject in MathMaster keeps TEAMS's own; it must be there.
  const wantSubject = asRead(job.subject);
  if (wantSubject && !sameText(screen.subject, job.subject)) return refuse('TEAMS did not take the subject exactly. Nothing was sent.');
  if (!wantSubject && !asRead(screen.subject)) return refuse('TEAMS\'s subject is empty. Write a subject in MathMaster, or check TEAMS. Nothing was sent.');
  if (!sameText(screen.body, job.body)) return refuse('TEAMS did not take the message exactly. Nothing was sent.');
  if (job.attachGrade && !screen.attachGrade) return refuse('TEAMS did not turn on the attached grade. Nothing was sent.');
  // A class-wide message goes with "No Report", nothing else (not the
  // elementary report either).
  if (!job.attachGrade && (screen.attachGrade || screen.report !== NO_REPORT)) return refuse('TEAMS would attach a report to a class-wide message. Nothing was sent.');
  if (screen.copyTeacherOk === false) return refuse('TEAMS did not take "Copy Teacher on All Emails?" No. Nothing was sent.');
  if (screen.canSend === false) return refuse('TEAMS\'s Send is not available. Nothing was sent.');
  return { ok: true, reason: '', selected, subject: String(screen.subject || '').replace(/\s+/g, ' ').trim() };
};

/** A store of confirmed sends kept in memory (tests, or a browser without storage). */
export const createMemoryPending = () => {
  const entries = new Map();
  return {
    list: async () => [...entries.values()],
    save: async (entry) => { entries.set(entry.jobId, entry); },
    remove: async (jobId) => { entries.delete(jobId); },
  };
};

const sentReport = (entry) => ({
  runnerId: entry.runnerId,
  jobId: entry.jobId,
  attemptId: entry.attemptId,
  outcome: 'sent',
  confirmation: {
    selectedAtSend: entry.selectedAtSend,
    sentTo: null,
    familyCount: Number.isFinite(entry.familyCount) ? entry.familyCount : null,
    note: entry.note || '',
    skipped: entry.skipped || [],
    subject: entry.subject || '',
  },
});

/**
 * Tell MathMaster about a send TEAMS confirmed, retrying a lost connection
 * with backoff (the server takes `sent` only from sending or unknown, and the
 * Parent Contacts ids are fixed, so asking again cannot write twice). Never
 * throws. Returns { recorded } or { recorded: false, refused, reason }.
 */
export const reportConfirmedSend = async ({
  mathmaster, entry, wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); }),
  tries = EMAIL_RUN_LIMITS.reportTries, firstWaitMs = EMAIL_RUN_LIMITS.reportFirstWaitMs,
}) => {
  let last = null;
  for (let attempt = 0; attempt < tries; attempt += 1) {
    if (attempt) await wait(firstWaitMs * 2 ** (attempt - 1));
    try {
      const result = await mathmaster.report(sentReport(entry));
      return { recorded: true, result };
    } catch (error) {
      last = error;
      if (isRefusal(error)) return { recorded: false, refused: true, reason: reasonOf(error) };
    }
  }
  return { recorded: false, refused: false, reason: reasonOf(last) };
};

/**
 * Record the confirmed sends saved in this browser that MathMaster has not
 * taken yet (the panel calls it when it opens, and every run starts with
 * it). Returns { recorded, refused, waiting }.
 */
export const replayConfirmedSends = async ({ mathmaster, pending, log = () => {}, wait, tries, firstWaitMs }) => {
  const counts = { recorded: 0, refused: 0, waiting: 0 };
  let entries = [];
  try { entries = await pending.list(); } catch { return counts; }
  for (const entry of entries) {
    const label = `Email ${shortId(entry.jobId)}`;
    // eslint-disable-next-line no-await-in-loop
    const outcome = await reportConfirmedSend({ mathmaster, entry, wait, tries, firstWaitMs });
    if (outcome.recorded) {
      counts.recorded += 1;
      // eslint-disable-next-line no-await-in-loop
      try { await pending.remove(entry.jobId); } catch { /* recorded; a later replay is refused and removed */ }
      log(`${label}: TEAMS had said "Email was sent!"; MathMaster has now recorded it in Parent Contacts.`);
    } else if (outcome.refused) {
      counts.refused += 1;
      // eslint-disable-next-line no-await-in-loop
      try { await pending.remove(entry.jobId); } catch { /* nothing more to do */ }
      log(`${label}: TEAMS had said "Email was sent!", but MathMaster would not record it (${outcome.reason}). Check it in Parent Contact → Failure notices; if it was queued again, cancel it there.`);
    } else {
      counts.waiting += 1;
    }
  }
  if (counts.waiting) log(`${plural(counts.waiting, 'email TEAMS sent is', 'emails TEAMS sent are')} not recorded in MathMaster yet (${counts.waiting === 1 ? 'it is' : 'they are'} saved in this browser). Keep MathMaster open, signed in, and press Refresh.`);
  return counts;
};

/** An error that ends the whole run. */
export const stopRun = (message) => Object.assign(new Error(message), { stopRun: true });

/** The one place Send is pressed. */
const pressSendOnce = async (teams, state) => {
  if (!state.started) throw new Error('Refusing to press Send: MathMaster has not started this email.');
  if (state.pressed) throw new Error('Refusing to press Send twice for one email.');
  state.pressed = true;
  await teams.pressSend();
};

/**
 * One run. `shouldStop()` is the panel's Stop button. `pending` keeps
 * confirmed sends until MathMaster records them. Returns
 * { counts, stopped, reason }. counts.sent is what TEAMS confirmed;
 * counts.unrecorded the confirmed sends MathMaster has not taken yet.
 */
export const runTeamsEmails = async ({
  mathmaster, teams, runnerId, shouldStop = () => false, log = () => {}, maxJobs = EMAIL_RUN_LIMITS.jobs,
  pending = createMemoryPending(), wait, reportTries, reportFirstWaitMs, now = () => Date.now(),
}) => {
  if (!/^[A-Za-z0-9_-]{6,80}$/.test(String(runnerId || ''))) throw new Error('This browser has no runner id.');
  const counts = { sent: 0, failed: 0, unknown: 0, released: 0, notStarted: 0, unrecorded: 0 };
  const finish = (stopped, reason = '') => ({ counts, stopped, reason });
  const retry = { wait, tries: reportTries, firstWaitMs: reportFirstWaitMs };

  // First, any send TEAMS confirmed that MathMaster has not recorded yet.
  const replay = await replayConfirmedSends({ mathmaster, pending, log, ...retry });
  if (replay.waiting) {
    counts.unrecorded += replay.waiting;
    return finish(true, 'MathMaster has not recorded an email TEAMS already sent. Keep MathMaster open and signed in, then try again.');
  }

  const status = await mathmaster.status();
  if (status.mode !== 'on') return finish(true, 'Emails to families through TEAMS are turned off in MathMaster.');
  log('Emails go to the real families in TEAMS.');

  for (let index = 0; index < maxJobs; index += 1) {
    if (shouldStop()) return finish(true, 'Stopped.');
    try {
      const here = await teams.where();
      if (here?.page === 'signin') return finish(true, 'TEAMS is signed out. Sign in to TEAMS in that tab and try again.');
    } catch (error) {
      return finish(true, reasonOf(error));
    }

    const claimed = await mathmaster.claim({ runnerId });
    const job = claimed?.job;
    if (!job) {
      log(index ? 'No more queued emails.' : 'No queued emails.');
      return finish(false);
    }
    const ids = { runnerId, jobId: job.jobId, attemptId: job.attemptId };
    const chosen = (job.districtIds || []).length;
    const label = `Email ${shortId(job.jobId)} (TEAMS section ${job.sectionRef})`;
    const state = { started: false, pressed: false };
    // Chosen students TEAMS cannot email: reported (by district ID, to
    // MathMaster only) with every outcome, so the teacher sees their names.
    let skipped = [];
    const leaveQuietly = async () => { try { await teams.leave(); } catch { /* the screen may already be gone */ } };
    // `reason` never holds a district ID or a name: it is logged too.
    const fail = async (reason) => {
      await leaveQuietly();
      await mathmaster.report({ ...ids, outcome: 'failed', reason, confirmation: { skipped } });
      counts.failed += 1;
      log(`${label}: not sent. ${reason}`);
    };
    const giveBack = async (reason) => {
      await leaveQuietly();
      await mathmaster.release({ ...ids, reason });
      counts.released += 1;
      log(`${label}: given back unsent (${reason}).`);
    };
    const unknown = async (reason) => {
      await leaveQuietly();
      await mathmaster.report({ ...ids, outcome: 'unknown', reason, confirmation: { skipped } });
      counts.unknown += 1;
    };

    try {
      log(`${label}: opening Email Parents in TEAMS for ${plural(chosen, 'student', 'students')}…`);
      const opened = await teams.openEmailParents({ sectionRef: job.sectionRef });
      if (!opened?.ok) { await fail(opened?.reason || 'TEAMS did not open Email Parents for this section.'); continue; }
      const reach = emailReach(await teams.readScreen(), job.districtIds);
      skipped = reach.skipped;
      if (!reach.reachable.length) {
        await fail('TEAMS cannot email the family of any chosen student (not on its roster, or no parent email).');
        continue;
      }
      if (skipped.length) {
        log(`${label}: TEAMS cannot email ${plural(skipped.length, 'chosen student', 'chosen students')} (not on its roster, or no parent email); sending to the other ${reach.reachable.length}. MathMaster lists who, to call.`);
      }
      const sendJob = { ...job, districtIds: reach.reachable };
      await teams.setSelection({ sisIds: sendJob.districtIds });
      // No subject in MathMaster: TEAMS's own stays (it names the teacher, course and section).
      await teams.setMessage({ subject: String(job.subject || '').trim() ? job.subject : undefined, body: job.body });
      await teams.setAttachGrade({ on: job.attachGrade === true });
      const check = checkEmailScreen(await teams.readScreen(), sendJob);
      if (!check.ok) { await fail(check.reason); continue; }

      if (shouldStop()) {
        await giveBack('Stopped before sending.');
        return finish(true, 'Stopped.');
      }
      // Once more, right before start: what Send will send is what was checked.
      const final = checkEmailScreen(await teams.readScreen(), sendJob);
      if (!final.ok) { await fail(final.reason); continue; }

      try {
        await mathmaster.start(ids);
      } catch (error) {
        // Refused: the claim lapsed, another tab took it, the teacher
        // cancelled it, or the switch was turned off. Send is never pressed.
        await leaveQuietly();
        counts.notStarted += 1;
        log(`${label}: not sent, MathMaster said: ${reasonOf(error)}`);
        const current = await mathmaster.status();
        if (current.mode !== 'on') return finish(true, 'Emails through TEAMS were turned off in MathMaster.');
        continue;
      }
      state.started = true;

      await pressSendOnce(teams, state);
      const confirmation = await teams.readConfirmation();
      // Closing the screen after Send sends nothing more.
      await leaveQuietly();
      if (!confirmation?.seen) {
        await unknown(confirmation?.reason || 'TEAMS showed no confirmation after Send.');
        log(`${label}: UNKNOWN. Check TEAMS's sent email, then choose "It was sent" or "Send again" in Parent Contact.`);
        return finish(true, 'An email was not confirmed by TEAMS after Send.');
      }

      // TEAMS confirmed it. From here nothing may turn it into `unknown`.
      counts.sent += 1;
      log(`${label}: TEAMS said "Email was sent!" (${plural(final.selected.length, 'parent row', 'parent rows')} for ${plural(reach.reachable.length, 'student', 'students')}).`);
      const entry = {
        ...ids,
        selectedAtSend: final.selected,
        familyCount: Number.isFinite(confirmation.familyCount) ? confirmation.familyCount : null,
        skipped,
        // TEAMS's own subject when MathMaster had none, for the Parent Contacts record.
        subject: String(job.subject || '').trim() ? '' : final.subject,
        note: `Sent through TEAMS Email Parents${job.attachGrade ? ' with grades attached' : ''}.`,
        confirmedAtMs: now(),
      };
      try { await pending.save(entry); } catch { log(`${label}: could not save it in this browser; recording it now.`); }
      const recorded = await reportConfirmedSend({ mathmaster, entry, ...retry });
      if (recorded.recorded) {
        try { await pending.remove(entry.jobId); } catch { /* the next replay is refused and removes it */ }
        log(`${label}: recorded in Parent Contacts.`);
      } else if (recorded.refused) {
        try { await pending.remove(entry.jobId); } catch { /* nothing more to do */ }
        log(`${label}: MathMaster would not record it (${recorded.reason}). Check it in Parent Contact → Failure notices.`);
        return finish(true, 'MathMaster would not record an email TEAMS sent.');
      } else {
        counts.unrecorded += 1;
        log(`${label}: MathMaster could not record it yet (${recorded.reason}). It is saved in this browser and is recorded when MathMaster is open again: press Refresh.`);
        return finish(true, 'TEAMS sent an email that MathMaster has not recorded yet.');
      }
    } catch (error) {
      const reason = reasonOf(error);
      try {
        if (state.pressed) {
          await unknown(reason);
          log(`${label}: UNKNOWN after Send (${reason}). Check TEAMS, then choose in Parent Contact.`);
        } else if (state.started) {
          // Started but Send not pressed: the server takes `failed` only
          // before start, so it is `unknown`, and the teacher decides.
          await unknown(`Stopped after MathMaster's start, before Send: ${reason}`);
          log(`${label}: stopped before Send (${reason}). It shows as "Check TEAMS" in Parent Contact.`);
        } else if (error?.failJob) {
          // TEAMS certainly refused it before Send (it would not take the
          // selection or the text): the teacher sees why; the run goes on.
          await fail(reason);
          continue;
        } else {
          await giveBack(reason);
        }
      } catch (reportError) {
        // The server's lease takes over: a started job becomes unknown, a
        // claimed one returns to the queue.
        log(`${label}: MathMaster could not record what happened (${reasonOf(reportError)}).`);
      }
      return finish(true, reason);
    }
  }
  return finish(true, `Stopped after ${maxJobs} emails; run again for the rest.`);
};
