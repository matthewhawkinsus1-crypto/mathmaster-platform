// The sync page. It finds the teacher's MathMaster and TEAMS tabs, lists the
// classes Grade Transfer can sync, links a class to its TEAMS section(s), and
// runs a preview or a sync (lib/runner.js) while the teacher watches.

import { afterRun, dayState, linksOf } from './lib/attendanceAuto.js';
import { createAttendanceAdapter, readAttendance } from './lib/attendanceReader.js';
import {
  MATHMASTER_URLS, TEAMS_URLS, callMathMaster, callMathMasterAttendance, callMathMasterNotices, closeTeamsEmailTab, findTab, openTeamsEmailTab, runInTeams, runInTeamsAttendance, runInTeamsEmail,
} from './lib/chromeTabs.js';
import { createTeamsEmailDriver } from './lib/teamsEmailDriver.js';
import { createStoragePending } from './lib/teamsEmailPending.js';
import { replayConfirmedSends, runTeamsEmails } from './lib/teamsEmailRunner.js';
import { createTeamsAdapter } from './lib/teamsAdapter.js';
import { runTeamsSync } from './lib/runner.js';
import { createTeamsLock, markReading, storageArea } from './lib/teamsLock.js';

const $ = (selector) => document.querySelector(selector);
const logBox = $('#log');
const log = (line) => {
  const stamp = new Date().toLocaleTimeString();
  logBox.textContent += `[${stamp}] ${line}\n`;
  logBox.scrollTop = logBox.scrollHeight;
};
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  children.flat().forEach((child) => node.append(child instanceof Node ? child : document.createTextNode(String(child))));
  return node;
};

// One runner id per browser profile, so the server's lease knows this tab's
// batches from another computer's.
const runnerId = async () => {
  const { teamsSyncRunnerId } = await chrome.storage.local.get('teamsSyncRunnerId');
  if (teamsSyncRunnerId) return teamsSyncRunnerId;
  const id = `ext-${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`;
  await chrome.storage.local.set({ teamsSyncRunnerId: id });
  return id;
};

const session = storageArea(chrome.storage.session);
const lock = createTeamsLock();
let releaseTeams = null;
// Not over an attendance read that started by itself.
const takeTeams = async () => { releaseTeams = await lock.take(); if (!releaseTeams) throw new Error('MathMaster is already using TEAMS. Try again in a moment.'); };
let running = false;
let previewedDay = '';
const setRunning = (value) => {
  running = value;
  document.querySelectorAll('button').forEach((button) => { button.disabled = value; });
  // Record stays off until the day shown has been previewed.
  if (!value) { releaseTeams?.(); releaseTeams = null; }
  if (!value) $('#attendance-record').disabled = !previewedDay || previewedDay !== $('#attendance-date').value;
};

const mathmaster = async () => callMathMaster(await findTab(MATHMASTER_URLS, 'MathMaster'));
const teams = async () => createTeamsAdapter({ run: runInTeams(await findTab(TEAMS_URLS, 'DeSoto TEAMS')), log });

const STATUS_WORDS = { queued: 'queued', delivered: 'sent, not yet seen in TEAMS', verified: 'verified in TEAMS', preserved: 'kept as the teacher set it', held: 'held', excused: 'excused', blocked: 'blocked' };

// A sync of chosen lessons (Grade Export's TEAMS gradebook) never claims the
// whole class matches.
const doneHeadline = (response) => {
  if (response.chosen === undefined || response.chosen === null) return 'Sync finished: TEAMS matches MathMaster for this class.';
  if (Number(response.chosen) === 0) return 'Nothing was sent: no lessons are chosen. In MathMaster, open Grade Export → Automatic TEAMS sync → this class → "TEAMS gradebook" and check the lessons to sync.';
  return `Sync finished: the ${response.chosen} lesson${Number(response.chosen) === 1 ? '' : 's'} you chose ${Number(response.chosen) === 1 ? 'is' : 'are'} in TEAMS.${Number(response.notChosen) > 0 ? ` ${response.notChosen} change${Number(response.notChosen) === 1 ? '' : 's'} for the lessons you did not choose ${Number(response.notChosen) === 1 ? 'was' : 'were'} not sent.` : ''}`;
};

const showResult = (card, result, dryRun) => {
  card.querySelector('.result')?.remove();
  const box = el('div', { className: 'result' });
  const response = result.response || {};
  const headline = {
    preview: 'Preview: nothing was changed in TEAMS.',
    done: doneHeadline(response),
    busy: 'Another TEAMS tab is syncing this class. Try again in a few minutes.',
    unfinished: 'The sync stopped before finishing. Run it again: it picks up where it left off.',
    work: 'The sync stopped before finishing. Run it again: it picks up where it left off.',
    // The server makes no TEAMS assignment for a class until the teacher has
    // matched its lessons to the assignments already in TEAMS (Grade Export).
    needsMatching: 'Not synced: this class\'s TEAMS section already has assignments the sync did not make, so nothing was changed in TEAMS. In MathMaster, open Grade Export → Automatic TEAMS sync → this class → "Match lessons to assignments already in TEAMS", save it, then Sync again.',
  }[result.status] || `Sync status: ${result.status}`;
  box.append(el('p', { className: result.status === 'done' || dryRun ? 'ok' : 'warn' }, headline));
  if (!dryRun) box.append(el('p', {}, `${result.applied} change(s) applied in TEAMS${result.failed ? `, ${result.failed} failed` : ''}.`));
  if (dryRun && response.ops?.length) {
    const counts = response.ops.reduce((acc, op) => ({ ...acc, [op.type]: (acc[op.type] || 0) + 1 }), {});
    const words = { createColumn: 'new TEAMS assignment(s)', setWeight: '#Count change(s)', setCategory: 'category change(s)', importScores: 'grade import(s)', clearScores: 'clear(s)' };
    box.append(el('p', {}, `A sync would make: ${Object.entries(counts).map(([type, n]) => `${n} ${words[type] || type}`).join(', ')}${response.remainingOps ? `, then ${response.remainingOps} more` : ''}.`));
  }
  const summary = Object.entries(response.summary || {}).filter(([, n]) => n > 0);
  if (summary.length) {
    box.append(el('table', {},
      el('thead', {}, el('tr', {}, el('th', {}, 'Grades'), el('th', {}, 'Count'))),
      el('tbody', {}, summary.map(([status, n]) => el('tr', {}, el('td', {}, STATUS_WORDS[status] || status), el('td', {}, n))))));
  }
  if (response.unreadSections?.length) box.append(el('p', { className: 'warn' }, `Not read: ${response.unreadSections.join(', ')}. Nothing is written for this class until every linked section is read.`));
  const exceptions = response.exceptions || [];
  if (exceptions.length) {
    const byMessage = new Map();
    exceptions.forEach((item) => byMessage.set(item.message || item.code, (byMessage.get(item.message || item.code) || 0) + 1));
    box.append(el('p', { className: 'warn' }, 'Needs your decision:'));
    box.append(el('ul', {}, [...byMessage].map(([text, n]) => el('li', {}, `${text}${n > 1 ? ` (${n})` : ''}`))));
  }
  card.append(box);
};

// A class card's line: its TEAMS sections and the server's record of its
// last Sync step (a Preview records nothing).
const classMetaLine = (entry) => {
  const meta = entry.sections.length ? `TEAMS: ${entry.sections.map((section) => section.sectionRef).join(' + ')}` : 'Not linked to TEAMS yet.';
  const last = entry.lastStep?.at ? ` · Last sync ${new Date(entry.lastStep.at).toLocaleString()} (${entry.lastStep.status})` : '';
  return meta + last;
};

// After a Sync, read the class's last step again, so its card shows this run
// and not the one from when the panel opened (owner, 2026-12-07: "still
// showing the last sync was a couple of days ago"). Only the line changes;
// the run's result stays on the card. If the read fails the old line stays.
const refreshLastSync = async (entry, card) => {
  try {
    const classes = await (await mathmaster())('listClasses');
    const fresh = (classes || []).find((item) => item.classId === entry.classId);
    if (!fresh) return;
    entry.lastStep = fresh.lastStep;
    const line = card.querySelector('.meta');
    if (line) line.textContent = classMetaLine({ ...entry, ...fresh });
  } catch {
    // The run's own result is already on the card.
  }
};

const syncClass = async (entry, card, dryRun) => {
  if (running) return;
  setRunning(true);
  try {
    await takeTeams();
    const sections = entry.sections.map((section) => section.sectionRef);
    log(`${dryRun ? 'Preview' : 'Sync'}: ${entry.label} (${sections.join(', ')})`);
    const call = await mathmaster();
    const adapter = await teams();
    const readbacks = {};
    for (const ref of sections) {
      log(`Reading TEAMS section ${ref}…`);
      readbacks[ref] = await adapter.readSection(ref);
    }
    // The same grades Grade Export's "Send now" and the 30-minute publish send.
    const published = await call('publish', { classId: entry.classId });
    log(`MathMaster has ${published.targetCount} lesson section(s) for the current marking period${published.droppedRows ? `; ${published.droppedRows} row(s) were not on the class roster and were left out` : ''}.`);
    const id = await runnerId();
    const result = await runTeamsSync({
      mathmaster: { step: (payload) => call('step', { classId: entry.classId, runnerId: id, ...payload }) },
      teams: adapter,
      sections,
      dryRun,
      initialReadbacks: readbacks,
      log,
    });
    log(`${dryRun ? 'Preview' : 'Sync'} ${result.status}.`);
    showResult(card, result, dryRun);
  } catch (error) {
    log(`Stopped: ${error.message}`);
    card.querySelector('.result')?.remove();
    card.append(el('div', { className: 'result' }, el('p', { className: 'bad' }, `Stopped: ${error.message}`)));
  } finally {
    if (!dryRun) await refreshLastSync(entry, card);
    setRunning(false);
  }
};

/*
 * READ THE REPORT CARD (the long game, 2026-12-05): MP1-MP6, the semester
 * exams, S1, SM2 and F for each linked section, read only, kept by MathMaster
 * so each student sees their own semester and year. Run it after report-card
 * grades post; the open marking period comes from every Sync as before.
 */
const readReportCards = async (entry, card) => {
  if (running) return;
  setRunning(true);
  try {
    await takeTeams();
    const call = await mathmaster();
    const adapter = await teams();
    const reportCards = {};
    for (const section of entry.sections) {
      log(`Reading the TEAMS report card of ${section.sectionRef} (read only)…`);
      reportCards[section.sectionRef] = await adapter.readReportCard(section.sectionRef);
    }
    let answer;
    try {
      answer = await call('postReportCards', { classId: entry.classId, reportCards });
    } catch (error) {
      if (/is not a function/.test(error.message)) throw new Error('MathMaster does not know the report card yet. Reload the MathMaster tab and try again.');
      throw error;
    }
    const students = (answer.sections || []).reduce((sum, section) => sum + Number(section.students || 0), 0);
    log(`Report card kept for ${entry.label}: ${students} student(s).`);
    card.querySelector('.result')?.remove();
    card.append(el('div', { className: 'result' }, el('p', { className: 'ok' }, `Report card read: ${students} student(s). Nothing was changed in TEAMS. Students now see their semester and year.`)));
  } catch (error) {
    log(`Stopped: ${error.message}`);
    card.querySelector('.result')?.remove();
    card.append(el('div', { className: 'result' }, el('p', { className: 'bad' }, `Stopped: ${error.message}`)));
  } finally {
    setRunning(false);
  }
};

const linkSections = async (entry, card) => {
  if (running) return;
  setRunning(true);
  try {
    await takeTeams();
    const adapter = await teams();
    log('Reading your TEAMS course sections…');
    const sections = await adapter.listSections();
    card.querySelector('fieldset')?.remove();
    const linked = new Set(entry.sections.map((section) => section.sectionRef));
    const set = el('fieldset', {}, el('legend', {}, `TEAMS section(s) for ${entry.label}: an inclusion class has two`));
    sections.forEach((section) => {
      const box = el('input', { type: 'checkbox', value: section.sectionRef, checked: linked.has(section.sectionRef) });
      set.append(el('label', {}, box, ` ${section.sectionRef} · ${section.description} · period ${section.period} (${section.day} day)`));
    });
    const save = el('button', { type: 'button', className: 'primary' }, 'Save sections');
    save.onclick = async () => {
      const chosen = [...set.querySelectorAll('input:checked')].map((box) => {
        const section = sections.find((item) => item.sectionRef === box.value);
        return { sectionRef: box.value, label: `${section.description} · period ${section.period}` };
      });
      if (chosen.length < 1 || chosen.length > 3) { log('Choose one to three TEAMS sections.'); return; }
      setRunning(true);
      try {
        await (await mathmaster())('linkSections', { classId: entry.classId, sections: chosen });
        log(`Linked ${entry.label} to ${chosen.map((item) => item.sectionRef).join(', ')}.`);
        await loadClasses();
      } catch (error) {
        log(`Could not link: ${error.message}`);
      } finally {
        setRunning(false);
      }
    };
    set.append(save);
    card.append(set);
  } catch (error) {
    log(`Stopped: ${error.message}`);
  } finally {
    setRunning(false);
  }
};

const loadClasses = async () => {
  const list = $('#classes');
  list.textContent = '';
  try {
    const classes = await (await mathmaster())('listClasses');
    if (!classes.length) { list.append(el('p', {}, 'Grade Transfer shows no classes you can sync.')); return; }
    classes.forEach((entry) => {
      const card = el('section', { className: 'card' });
      card.append(el('h2', {}, entry.label));
      card.append(el('p', { className: 'meta' }, classMetaLine(entry)));
      const buttons = el('div', { className: 'row' });
      const link = el('button', { type: 'button' }, entry.sections.length ? 'Change TEAMS sections' : 'Link TEAMS sections');
      link.onclick = () => linkSections(entry, card);
      buttons.append(link);
      if (entry.sections.length) {
        const preview = el('button', { type: 'button' }, 'Preview');
        preview.onclick = () => syncClass(entry, card, true);
        const sync = el('button', { type: 'button', className: 'primary' }, 'Sync');
        sync.onclick = () => syncClass(entry, card, false);
        const reportCard = el('button', { type: 'button', title: 'Reads MP1-MP6, the semester exams, S1, SM2 and F. Changes nothing in TEAMS.' }, 'Read report card');
        reportCard.onclick = () => readReportCards(entry, card);
        buttons.append(preview, sync, reportCard);
      }
      card.append(buttons);
      list.append(card);
    });
  } catch (error) {
    list.append(el('p', { className: 'bad' }, error.message));
  }
};

/* ------------------------------------------------------------- attendance */

const KIND_WORDS = { present: 'back from an absence', tardy: 'tardy', tardyExcused: 'excused tardy', absent: 'absent', absentExcused: 'excused absence', absentUnexcused: 'unexcused absence' };
const STATUS_LINES = {
  notListed: 'TEAMS does not list this section for that day.',
  listedTwice: 'TEAMS lists this section twice for that day, so it was not read.',
  notTaken: 'Attendance is not posted in TEAMS yet.',
};
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

const showAttendance = (results, dryRun) => {
  const box = $('#attendance-result');
  box.textContent = '';
  box.append(el('p', { className: 'ok' }, dryRun ? 'Preview: nothing was recorded, and nothing was changed in TEAMS.' : 'Recorded in MathMaster. Nothing was changed in TEAMS.'));
  const tardies = results.reduce((sum, line) => sum + (line.result?.tardiesNew || 0) + (line.result?.tardiesRestored || 0), 0);
  if (tardies) {
    box.append(el('p', { className: 'warn' }, dryRun
      ? `Recording this would add ${plural(tardies, 'tardy').replace('tardys', 'tardies')} to the Discipline Tracker. After the period they go to the district's form; you can undo one in the tracker until then.`
      : `${plural(tardies, 'tardy').replace('tardys', 'tardies')} added to the Discipline Tracker. After the period they go to the district's form; undo one in the tracker before then if it is wrong.`));
  }
  const table = el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, 'Class'), el('th', {}, 'What MathMaster has'))));
  const body = el('tbody');
  results.forEach((line) => {
    const said = [];
    if (line.status === 'failed') said.push(`Not read: ${line.error}`);
    else if (STATUS_LINES[line.status]) said.push(STATUS_LINES[line.status]);
    else {
      const kinds = Object.entries(line.result?.kinds || {}).map(([kind, n]) => `${n} ${KIND_WORDS[kind] || kind}`);
      said.push(kinds.length ? `${dryRun ? 'Would record' : 'Recorded'}: ${kinds.join(', ')}.` : 'Nothing new.');
      if (line.result?.unknownCodes?.length) said.push(`Left alone, code not known to MathMaster: ${line.result.unknownCodes.join(', ')}.`);
      if (line.result?.notOnRoster) said.push(`${plural(line.result.notOnRoster, 'student')} in TEAMS not matched to this class.`);
      if (line.result?.tardiesUndone) said.push(`${plural(line.result.tardiesUndone, 'earlier tardy').replace('tardys', 'tardies')} ${dryRun ? 'would be ' : ''}undone: TEAMS no longer shows ${line.result.tardiesUndone === 1 ? 'it' : 'them'}.`);
      if (line.result?.tardiesOnForm) said.push(`${line.result.tardiesOnForm} no longer tardy in TEAMS but already on the district form: yours to correct.`);
      if (line.result?.failed) said.push(`${line.result.failed} not saved. Run it again.`);
    }
    body.append(el('tr', {}, el('td', {}, `${line.label} (${line.sectionRef})`), el('td', { className: line.status === 'failed' || line.result?.failed ? 'bad' : '' }, said.join(' '))));
  });
  table.append(body);
  box.append(table);
};

const runAttendance = async (dryRun) => {
  if (running) return;
  const dateKey = $('#attendance-date').value;
  if (!dateKey) { log('Choose the day to read.'); return; }
  setRunning(true);
  let unmark = async () => {};
  try {
    await takeTeams();
    const call = callMathMasterAttendance(await findTab(MATHMASTER_URLS, 'MathMaster'));
    const teamsTab = await findTab(TEAMS_URLS, 'DeSoto TEAMS');
    const classes = await call('listClasses');
    if (!classes.some((entry) => entry.sections.length)) throw new Error('No class is linked to a TEAMS section yet. Link one above first.');
    log(`${dryRun ? 'Preview' : 'Record'} attendance for ${dateKey}.`);
    // The teacher's own clicks in TEAMS wait while its rosters are open (attendanceWatch.js).
    unmark = await markReading({ session, tabId: teamsTab, text: 'your classes' });
    const results = await readAttendance({
      classes, teams: createAttendanceAdapter({ run: runInTeamsAttendance(teamsTab) }), mirror: (report) => call('mirror', report), dateKey, dryRun, log,
    });
    if (dryRun) previewedDay = dateKey;
    // Recorded by hand: not offered again by the read after posting.
    if (!dryRun && dateKey === localToday()) await session.set('attendanceDay', afterRun(dayState(await session.get('attendanceDay'), dateKey), results.filter((line) => line.status === 'recorded'), Date.now()));
    // What the read after posting needs: the linked sections, and one Record that worked.
    await chrome.storage.local.set({ attendanceLinks: linksOf(classes) });
    if (!dryRun && results.some((line) => line.status === 'recorded' && !line.result?.failed)) await chrome.storage.local.set({ attendanceRecordedOnce: true });
    await showAuto();
    showAttendance(results, dryRun);
    log('Attendance read.');
  } catch (error) {
    log(`Stopped: ${error.message}`);
    $('#attendance-result').textContent = '';
    $('#attendance-result').append(el('p', { className: 'bad' }, `Stopped: ${error.message}`));
  } finally {
    // Only this run's own: before it lets TEAMS go.
    await unmark();
    setRunning(false);
  }
};

const localToday = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`; };

// Off until one Record has worked, so the teacher has seen it right on live TEAMS.
const showAuto = async () => {
  const { attendanceAuto = false, attendanceRecordedOnce = false } = await chrome.storage.local.get(['attendanceAuto', 'attendanceRecordedOnce']);
  const box = $('#attendance-auto');
  box.disabled = !attendanceRecordedOnce;
  box.checked = attendanceRecordedOnce && attendanceAuto;
  $('#attendance-auto-note').textContent = !attendanceRecordedOnce
    ? 'You can turn this on after one Record has worked.'
    : box.checked
      ? 'On. When you are back on the attendance list, MathMaster waits 5 quiet seconds, then reads what you posted. Keep one TEAMS tab and one MathMaster tab open. Tardies go to the Discipline Tracker, then the district form after the period.'
      : 'Off. Attendance is read only when you press Record.';
};
$('#attendance-auto').onchange = async (event) => { await chrome.storage.local.set({ attendanceAuto: event.target.checked }); await showAuto(); };
showAuto();
$('#attendance-date').value = localToday();
$('#attendance-date').max = localToday();
$('#attendance-date').onchange = () => { if (!running) setRunning(false); };
$('#attendance-preview').onclick = () => runAttendance(true);
$('#attendance-record').onclick = () => runAttendance(false);

$('#refresh').onclick = () => { if (!running) loadClasses(); };
loadClasses();

/*
 * EMAILS TO FAMILIES THROUGH TEAMS (lib/teamsEmailRunner.js). The teacher
 * queues them in MathMaster's Parent Contact → Failure notices; this sends
 * them, while the teacher watches, only when they press Send queued emails.
 * An email is sent when TEAMS answers "Email was sent!"; anything else is
 * "unknown", and the teacher checks TEAMS and chooses in Parent Contact
 * (lib/teamsEmailDriver.js). A send TEAMS confirmed is saved in this browser
 * (lib/teamsEmailPending.js) until MathMaster records it, and replayed when
 * this page opens and before every run.
 */
// The MathMaster tab is found again for each call: a retry after the
// teacher closed and reopened MathMaster reaches the new tab.
const notices = async () => {
  const call = async (method, input) => callMathMasterNotices(await findTab(MATHMASTER_URLS, 'MathMaster'))(method, input);
  return {
    status: () => call('status'),
    claim: (input) => call('claim', input),
    start: (input) => call('start', input),
    report: (input) => call('report', input),
    release: (input) => call('release', input),
  };
};
// TEAMS's Email Parents, as mapped read-only on 2026-12-04 (lib/teamsEmailDriver.js).
// The teacher's TEAMS tab is found before the email tab is opened beside it.
const teamsEmail = async () => {
  const tabId = await findTab(TEAMS_URLS, 'DeSoto TEAMS');
  return createTeamsEmailDriver({
    gradebook: runInTeams(tabId),
    gradebookEmail: runInTeamsEmail(tabId),
    openTab: openTeamsEmailTab,
    runInTab: runInTeamsEmail,
    closeTab: closeTeamsEmailTab,
  });
};
let emailStop = false;
const emailPending = createStoragePending(storageArea(chrome.storage.local));

const showEmailStatus = async () => {
  const banner = $('#emails-banner');
  try {
    const mathmaster = await notices();
    // A send TEAMS confirmed that MathMaster has not recorded yet goes first.
    if (!running) await replayConfirmedSends({ mathmaster, pending: emailPending, log, tries: 2 });
    const status = await mathmaster.status();
    const waiting = (await emailPending.list()).length;
    banner.textContent = `${status.mode === 'on' ? 'ON: emails go to the real families in TEAMS.' : 'Emails through TEAMS are turned off in MathMaster.'} ${status.queued} queued · ${status.inFlight} sending now · ${status.needsTeacher} need you in Parent Contact.${waiting ? ` ${waiting} sent, not yet recorded in MathMaster.` : ''}`;
    $('#emails-send').disabled = running || status.mode !== 'on' || !status.queued || waiting > 0;
  } catch (error) {
    banner.textContent = error.navigating ? 'MathMaster is still loading. Wait a moment, then press Refresh.' : error.message;
    $('#emails-send').disabled = true;
  }
};

$('#emails-send').onclick = async () => {
  if (running) return;
  emailStop = false;
  try {
    await takeTeams();
  } catch (error) { log(error.message); return; }
  setRunning(true);
  $('#emails-stop').disabled = false;
  try {
    const result = await runTeamsEmails({ mathmaster: await notices(), teams: await teamsEmail(), runnerId: await runnerId(), pending: emailPending, shouldStop: () => emailStop, log });
    const { sent, failed, unknown, released, notStarted, unrecorded } = result.counts;
    log(`Emails ${result.stopped ? `stopped: ${result.reason}` : 'finished'}. Sent ${sent}, not sent ${failed + notStarted}, unknown ${unknown}, given back ${released}.`);
    if (unrecorded) log('TEAMS sent an email that MathMaster has not recorded yet. It is saved in this browser: keep MathMaster open, signed in, and press Refresh.');
    if (unknown) log('An email that may have gone waits for you in Parent Contact: check TEAMS, then choose "It was sent" or "Send again".');
  } catch (error) {
    log(`Emails stopped: ${error.message}`);
  } finally {
    setRunning(false);
    showEmailStatus();
  }
};
$('#emails-stop').onclick = () => { emailStop = true; log('Stopping the emails after this step…'); };
$('#emails-refresh').onclick = () => { if (!running) showEmailStatus(); };
showEmailStatus();
