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
//   3. every approved district ID must be on TEAMS's list, or `failed`
//      ("Not in TEAMS: …"), nothing typed;
//   4. tick exactly the approved students, fill subject and body, set
//      attach-grade (on for a failure notice, off for a class-wide message);
//   5. read the screen back: the ticked students, subject, body and
//      attach-grade must be exactly MathMaster's, or `failed`, nothing sent
//      (TEAMS auto-selects failing students: one left ticked is refused);
//   6. test mode: the teacher confirms in the panel; no: leave and `release`;
//   7. `start`, once; refused: leave, never press Send;
//   8. press Send once, and read TEAMS's confirmation;
//   9. `sent` with what TEAMS had selected at Send (and its recipient list
//      when it shows one), or `unknown` and the run stops.
//
// Two adapters, so the loop is the same in Chrome and in a test:
//   mathmaster: status(), claim({ runnerId }), start(ids), report(ids + …), release(ids + …)
//   teams: teamsEmailAdapter.js's interface
//
// The log gets job ids, TEAMS sections, counts and outcomes only: never a
// name, an email address, a district ID list or the message.

export const EMAIL_RUN_LIMITS = Object.freeze({ jobs: 20 });

const reasonOf = (error) => String(error?.message || error || 'Unknown error').slice(0, 280);
const shortId = (id) => String(id || '').slice(0, 8);
/** A district ID however many leading zeros TEAMS or MathMaster wrote it with. */
const sisKey = (value) => String(value ?? '').trim().replace(/^0+(?=\d)/, '');
// Text as a family reads it: TEAMS's editor keeps words, line breaks and
// paragraphs, and may fold runs of spaces and blank lines.
const asRead = (value) => String(value ?? '').replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ').split('\n')
  .map((line) => line.replace(/[ \t]+/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
const sameText = (left, right) => asRead(left) === asRead(right);

/**
 * Does the Email Parents screen hold exactly what MathMaster approved?
 * Returns { ok, reason, selected } — `selected` is TEAMS's ticked district IDs.
 */
export const checkEmailScreen = (screen, job) => {
  const approved = new Set((job.districtIds || []).map(sisKey));
  const selected = (screen?.students || []).filter((student) => student.selected).map((student) => String(student.sis));
  const selectedKeys = new Set(selected.map(sisKey));
  const extra = [...selectedKeys].filter((key) => !approved.has(key));
  const missing = [...approved].filter((key) => !selectedKeys.has(key));
  if (screen?.sectionRef && screen.sectionRef !== job.sectionRef) return { ok: false, reason: `TEAMS shows section ${screen.sectionRef}, not ${job.sectionRef}.`, selected };
  if (extra.length) return { ok: false, reason: `TEAMS also had ${extra.length} student${extra.length === 1 ? '' : 's'} selected that you did not choose. Nothing was sent.`, selected };
  if (missing.length) return { ok: false, reason: `TEAMS did not select ${missing.length} of the chosen students. Nothing was sent.`, selected };
  if (!sameText(screen.subject, job.subject)) return { ok: false, reason: 'TEAMS did not take the subject exactly. Nothing was sent.', selected };
  if (!sameText(screen.body, job.body)) return { ok: false, reason: 'TEAMS did not take the message exactly. Nothing was sent.', selected };
  if (Boolean(screen.attachGrade) !== Boolean(job.attachGrade)) {
    return { ok: false, reason: job.attachGrade ? 'TEAMS did not turn on the attached grade. Nothing was sent.' : 'TEAMS would attach grades to a class-wide message. Nothing was sent.', selected };
  }
  if (screen.canSend === false) return { ok: false, reason: 'TEAMS\'s Send is not available. Nothing was sent.', selected };
  return { ok: true, reason: '', selected };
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
 * One run. `confirmTest(preview)` resolves true only when the teacher
 * confirmed this exact test email in the panel. `shouldStop()` is the
 * panel's Stop button. Returns { counts, stopped, reason }.
 */
export const runTeamsEmails = async ({
  mathmaster, teams, runnerId, confirmTest, shouldStop = () => false, log = () => {}, maxJobs = EMAIL_RUN_LIMITS.jobs,
}) => {
  if (!/^[A-Za-z0-9_-]{6,80}$/.test(String(runnerId || ''))) throw new Error('This browser has no runner id.');
  const counts = { sent: 0, failed: 0, unknown: 0, released: 0, notStarted: 0 };
  const finish = (stopped, reason = '') => ({ counts, stopped, reason });

  const status = await mathmaster.status();
  if (status.mode === 'off') return finish(true, 'Sending to families is turned off in MathMaster.');
  const runMode = status.mode;
  log(runMode === 'test' ? 'TEST MODE: only test students, and you confirm each email here.' : 'LIVE: emails go to families.');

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
    const testMode = job.mode === 'test' || claimed.mode === 'test' || runMode === 'test';
    const families = (job.districtIds || []).length;
    const label = `Email ${shortId(job.jobId)} (TEAMS section ${job.sectionRef}, ${families} famil${families === 1 ? 'y' : 'ies'})`;
    const state = { started: false, pressed: false };
    const leaveQuietly = async () => { try { await teams.leave(); } catch { /* the screen may already be gone */ } };
    const fail = async (reason) => {
      await leaveQuietly();
      await mathmaster.report({ ...ids, outcome: 'failed', reason });
      counts.failed += 1;
      log(`${label}: not sent. ${reason}`);
    };
    const giveBack = async (reason) => {
      await leaveQuietly();
      await mathmaster.release({ ...ids, reason });
      counts.released += 1;
      log(`${label}: given back unsent (${reason}).`);
    };

    try {
      log(`${label}: opening Email Parents in TEAMS…`);
      const opened = await teams.openEmailParents({ sectionRef: job.sectionRef });
      if (!opened?.ok) { await fail(opened?.reason || 'TEAMS did not open Email Parents for this section.'); continue; }
      const before = await teams.readScreen();
      const listed = new Set((before?.students || []).map((student) => sisKey(student.sis)));
      const notInTeams = (job.districtIds || []).filter((sis) => !listed.has(sisKey(sis)));
      if (notInTeams.length) {
        // District IDs here go to MathMaster (which has them), not to the log.
        await fail(`Not in TEAMS's list: ${notInTeams.join(', ')}. Untick ${notInTeams.length === 1 ? 'that student' : 'those students'} and send again.`);
        continue;
      }
      await teams.setSelection({ sisIds: job.districtIds });
      await teams.setMessage({ subject: job.subject, body: job.body });
      await teams.setAttachGrade({ on: job.attachGrade === true });
      const check = checkEmailScreen(await teams.readScreen(), job);
      if (!check.ok) { await fail(check.reason); continue; }

      if (testMode) {
        log(`${label}: waiting for you to confirm the test email in this page…`);
        const confirmed = await confirmTest({ jobId: job.jobId, sectionRef: job.sectionRef, familyCount: families, subject: job.subject, body: job.body, attachGrade: job.attachGrade === true });
        if (confirmed !== true) {
          // The run ends here: the next claim would hand back this same job.
          await giveBack('The teacher did not confirm the test email.');
          return finish(true, 'You did not confirm the test email. It is still queued.');
        }
      }
      if (shouldStop()) {
        await giveBack('Stopped before sending.');
        return finish(true, 'Stopped.');
      }

      try {
        await mathmaster.start(ids);
      } catch (error) {
        // Refused: the claim lapsed, another tab took it, the teacher
        // cancelled it, or the switch changed. Send is never pressed.
        await leaveQuietly();
        counts.notStarted += 1;
        log(`${label}: not sent, MathMaster said: ${reasonOf(error)}`);
        const now = await mathmaster.status();
        if (now.mode !== runMode) return finish(true, `The switch is now ${now.mode}.`);
        continue;
      }
      state.started = true;

      await pressSendOnce(teams, state);
      const confirmation = await teams.readConfirmation();
      // Closing the screen after Send sends nothing more.
      await leaveQuietly();
      if (!confirmation?.seen) {
        await mathmaster.report({ ...ids, outcome: 'unknown', reason: confirmation?.reason || 'TEAMS showed no confirmation after Send.' });
        counts.unknown += 1;
        log(`${label}: UNKNOWN. Check TEAMS's sent email, then choose "It was sent" or "Send again" in Parent Contact.`);
        return finish(true, 'An email was not confirmed by TEAMS after Send.');
      }
      await mathmaster.report({
        ...ids,
        outcome: 'sent',
        confirmation: {
          selectedAtSend: check.selected,
          sentTo: Array.isArray(confirmation.sentTo) ? confirmation.sentTo : null,
          familyCount: Number.isFinite(confirmation.familyCount) ? confirmation.familyCount : null,
          note: `Sent through TEAMS Email Parents${job.attachGrade ? ' with grades attached' : ''}.`,
        },
      });
      counts.sent += 1;
      log(`${label}: sent${testMode ? ' (test)' : ''}.`);
    } catch (error) {
      const reason = reasonOf(error);
      try {
        if (state.pressed) {
          await leaveQuietly();
          await mathmaster.report({ ...ids, outcome: 'unknown', reason });
          counts.unknown += 1;
          log(`${label}: UNKNOWN after Send (${reason}). Check TEAMS, then choose in Parent Contact.`);
        } else if (state.started) {
          await fail(`Not sent: ${reason}`);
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
