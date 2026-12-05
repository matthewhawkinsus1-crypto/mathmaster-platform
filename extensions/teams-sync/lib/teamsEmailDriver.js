// TEAMS's Email Parents screens behind the email adapter's interface
// (teamsEmailAdapter.js), for the email runner (teamsEmailRunner.js).
// Built from the read-only map of 2026-12-04
// (docs/plans/2026-12-04-teams-email-parents-map.md); nothing has been sent
// through it yet.
//
// The flow it drives:
//   1. the teacher's TEAMS tab opens the section's gradebook (teamsPage
//      `openSection`, as a sync does) and gives the Email Parents address its
//      button would open; TEAMS's own window.open needs a real click, so the
//      extension opens that address in a tab of its own;
//   2. Select Parents: "No selection" (TEAMS reloads), then a click on exactly
//      the rows of the approved students that TEAMS lists as scheduled and
//      with an email: every parent or guardian row of each such student;
//   3. read the selection back, press Continue;
//   4. Submit Email: the "Parents:" names must be exactly the selected rows'
//      parents (count and names); fill the subject, the body (TEAMS's editor
//      takes HTML: paragraphs and line breaks), the report ("Individual
//      Progress Report (Secondary)" attaches each student's own report; "No
//      Report" for a class-wide message) and "Copy Teacher on All Emails?"
//      No (owner 2026-12-04: TEAMS sends the teacher one copy per parent
//      email, which floods the inbox). TEAMS sends one email per parent,
//      each with only their own student's report (owner, the same day);
//   5. Send, once, by the runner's pressSendOnce;
//   6. TEAMS answers by reloading the same form with "Email was sent!" (a
//      real send, 2026-12-04). Only that, on the new page, is `sent`, and
//      the Parent Contacts records are written then. Anything else (an
//      error, another page, no answer in a minute) is `unknown`: the teacher
//      checks TEAMS and chooses It was sent or Send again. Send is still
//      enabled on TEAMS's answer page, so the tab is closed at once.
//   leave() closes the extension's Email Parents tab: nothing is sent.
//
// A student is listed (can be sent to) when TEAMS has at least one row for
// their district ID in "Scheduled Students With Ownership" with an email.
// Rows of dropped students and rows with no email are never selected. A
// student who is not listed is reported with why: `notOnRoster` (no row, or
// only rows of a dropped student) or `noParentEmail` (scheduled, but no row
// with an email); the runner skips them and sends to the rest (owner's real
// sends, 2026-12-04).
//
// The subject is typed only when MathMaster has one: TEAMS's own subject
// names the teacher, the course and the section, and the owner kept it.

export const EMAIL_PAGE_TIMEOUT_MS = 45000;
export const AFTER_SEND_WAIT_MS = 60000;
const SIS = (value) => String(value ?? '').trim().replace(/^0+(?=\d)/, '');
// TEAMS certainly did not take it, before Send: the job fails with this reason.
const refused = (message) => Object.assign(new Error(message), { failJob: true });
const nameKey = (value) => String(value ?? '').replace(/\s+/g, ' ').trim().toLowerCase();

export const createTeamsEmailDriver = ({
  gradebook, // run(action, args) of teamsPage.js in the teacher's TEAMS tab
  gradebookEmail, // run(action, args) of teamsEmailPage.js in that same tab
  openTab, // async (url) -> tabId of a new tab the extension controls
  runInTab, // (tabId) -> run(action, args) of teamsEmailPage.js there
  closeTab, // async (tabId)
  copyTeacher = 'N',
  wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); }),
  timeoutMs = EMAIL_PAGE_TIMEOUT_MS,
  afterSendMs = AFTER_SEND_WAIT_MS,
} = {}) => {
  let tabId = null;
  let page = null;
  let chosen = null; // the selection read back before Continue: { students, parents }
  let composed = null; // the last read of Submit Email
  let sendMark = ''; // marks the page Send was pressed on

  const until = async (run, action, args = {}, limitMs = timeoutMs) => {
    const started = Date.now();
    for (;;) {
      let result;
      try {
        result = await run(action, args);
      } catch (error) {
        if (!error?.navigating) throw error;
        result = { waiting: true };
      }
      if (!result?.waiting) return result;
      if (Date.now() - started > limitMs) throw new Error(`TEAMS did not finish loading (${action}). Check the TEAMS tab.`);
      await wait(400);
    }
  };
  const untilPage = async (want, limitMs = timeoutMs) => {
    const started = Date.now();
    for (;;) {
      const here = await until(page, 'where', {}, limitMs);
      if (here.page === want) return here;
      if (here.page === 'signin') throw Object.assign(new Error('TEAMS is signed out. Sign in to TEAMS and try again.'), { stopRun: true });
      if (Date.now() - started > limitMs) throw new Error(`TEAMS did not show ${want === 'emailSelect' ? 'Select Parents' : 'Submit Email'}.`);
      await wait(400);
    }
  };

  const studentsOf = (rows) => {
    const bySis = new Map();
    rows.forEach((row) => {
      const key = SIS(row.sis);
      if (!key) return;
      if (!bySis.has(key)) bySis.set(key, { sis: row.sis, rows: [], eligible: [] });
      const entry = bySis.get(key);
      entry.rows.push(row);
      if (row.scheduled && row.hasEmail) entry.eligible.push(row);
    });
    // Listed: has a row TEAMS can email. Selected: any of its rows is. Not
    // listed: why (a dropped student is not on the roster; a scheduled one
    // with no email row has no parent email).
    return [...bySis.values()].map((entry) => ({
      sis: entry.sis,
      selected: entry.rows.some((row) => row.selected),
      listed: entry.eligible.length > 0,
      ...(entry.eligible.length ? {} : { why: entry.rows.some((row) => row.scheduled) ? 'noParentEmail' : 'notOnRoster' }),
    }));
  };

  const readSelect = async () => until(page, 'readSelect');

  const api = {
    mapped: true,

    where: async () => {
      const here = await until(gradebook, 'where');
      return { page: here.page === 'signin' ? 'signin' : here.page, sectionRef: here.sectionRef || '' };
    },

    openEmailParents: async ({ sectionRef }) => {
      const here = await until(gradebook, 'where');
      if (here.page === 'signin') throw Object.assign(new Error('TEAMS is signed out. Sign in to TEAMS and try again.'), { stopRun: true });
      if (here.page === 'other') return { ok: false, reason: 'Open TEAMS on "Enter Classroom Grading" (the section list or a gradebook) and try again.' };
      await until(gradebook, 'openSection', { sectionRef });
      const now = await until(gradebook, 'where');
      if (now.page !== 'gradebook' || now.sectionRef !== sectionRef) return { ok: false, reason: `TEAMS did not open section ${sectionRef}.` };
      const { url } = await until(gradebookEmail, 'jumpUrl');
      tabId = await openTab(url);
      page = runInTab(tabId);
      chosen = null;
      composed = null;
      await untilPage('emailSelect');
      return { ok: true };
    },

    readScreen: async () => {
      if (composed === null) {
        const { rows } = await readSelect();
        return { sectionRef: null, students: studentsOf(rows), subject: '', body: '', attachGrade: false, report: '', canSend: false };
      }
      const now = await until(page, 'readCompose');
      composed = now;
      const parentsMatch = now.parentsListed && now.parents.length === chosen.parents.length
        && [...now.parents].map(nameKey).sort().join('|') === [...chosen.parents].map(nameKey).sort().join('|');
      return {
        sectionRef: null,
        students: chosen.students,
        subject: now.subject,
        body: now.body,
        attachGrade: now.attachGrade,
        report: now.report,
        canSend: now.canSend,
        // Each its own reason in the runner's check (review of #701).
        parentsMatch,
        copyTeacherOk: now.copyTeacher === copyTeacher,
      };
    },

    setSelection: async ({ sisIds }) => {
      const wanted = new Set((sisIds || []).map(SIS));
      const { changed } = await until(page, 'chooseMode', { value: 'noSelection' });
      if (changed) await wait(800);
      await untilPage('emailSelect');
      const start = await readSelect();
      if (start.mode !== 'noSelection' || start.rows.some((row) => row.selected)) throw refused('TEAMS kept rows selected after "No selection". Nothing was sent.');
      const indexes = start.rows.filter((row) => wanted.has(SIS(row.sis)) && row.scheduled && row.hasEmail).map((row) => row.index);
      if (indexes.length) await until(page, 'toggleRows', { indexes });
      const after = await readSelect();
      const selectedRows = after.rows.filter((row) => row.selected);
      chosen = { students: studentsOf(after.rows), parents: selectedRows.map((row) => row.parent) };
      if (selectedRows.length !== indexes.length || selectedRows.some((row) => !indexes.includes(row.index))) {
        throw refused('TEAMS did not select exactly the chosen parents. Nothing was sent.');
      }
    },

    setMessage: async ({ subject, body }) => {
      if (!chosen) throw refused('No selection was made. Nothing was sent.');
      await until(page, 'continue');
      await untilPage('emailCompose');
      composed = await until(page, 'readCompose');
      // `subject` undefined: TEAMS's own subject is left as it is.
      await until(page, 'fillCompose', { ...(typeof subject === 'string' ? { subject } : {}), body, copyTeacher });
    },

    setAttachGrade: async ({ on }) => {
      await until(page, 'fillCompose', { attachGrade: Boolean(on) });
      // The editor takes its text a moment after setData: wait until it shows it.
      const started = Date.now();
      for (;;) {
        const now = await until(page, 'readCompose');
        composed = now;
        if (now.attachGrade === Boolean(on) && now.body) return;
        if (Date.now() - started > timeoutMs) return;
        await wait(400);
      }
    },

    // ONE call to the page, never retried: if Chrome loses the answer after
    // the click (the page navigates), asking again could press Send a second
    // time on a compose page TEAMS still shows (Codex review, #701). The page
    // is made ready first; anything but a clear "pressed" throws, and the
    // runner reports the email `unknown`.
    pressSend: async () => {
      await until(page, 'readCompose');
      sendMark = `mm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      const result = await page('pressSend', { mark: sendMark });
      if (!result?.pressed) throw new Error('TEAMS did not say Send was pressed. Check TEAMS.');
    },

    // TEAMS's answer (seen on a real send, 2026-12-04): the same compose
    // form, reloaded, with "Email was sent!". Only that, on a NEW page (not
    // the one Send was pressed on), counts as sent. An error, another page,
    // or nothing within the wait is not seen: the email is `unknown`. Send
    // is still enabled on that page; the runner closes the tab next and
    // never presses it again.
    readConfirmation: async () => {
      const started = Date.now();
      let last = null;
      while (Date.now() - started < afterSendMs) {
        let here = null;
        try { here = await page('afterSend', { mark: sendMark }); } catch (error) { if (!error?.navigating) break; }
        if (here && !here.waiting && !here.samePage) {
          last = here;
          if (here.page === 'emailCompose' && here.sent && !here.errors) {
            return { seen: true, sentTo: null, familyCount: here.parentCount || null, reason: '' };
          }
          if (here.errors || here.page === 'signin' || here.page === 'other') break;
        }
        await wait(1000);
      }
      return {
        seen: false,
        sentTo: null,
        familyCount: null,
        reason: !last
          ? 'TEAMS did not answer the Send within a minute. Check TEAMS, then choose It was sent or Send again.'
          : last.errors
            ? 'TEAMS showed an error after Send, so some or all emails may not have gone. Check TEAMS, then choose It was sent or Send again.'
            : 'TEAMS did not say "Email was sent!" after Send. Check TEAMS, then choose It was sent or Send again.',
      };
    },

    leave: async () => {
      const open = tabId;
      tabId = null;
      page = null;
      chosen = null;
      composed = null;
      if (open !== null) await closeTab(open);
    },
  };
  return Object.freeze(api);
};
