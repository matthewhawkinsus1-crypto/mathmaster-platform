// The MathMaster extension's page: TEAMS grades (automatic sync, and each
// class by hand), TEAMS attendance, and SchoolStatus family messages. Text
// only: nothing from MathMaster, TEAMS or SchoolStatus is ever put into the
// page as HTML.

import {
  MATHMASTER_URLS, SCHOOLSTATUS_URLS, TEAMS_URLS,
  callAttendanceBridge, callFamilyBridge, callTeamsBridge, familyMessagesAdapter, findTab, runInSchoolStatus, runInTeams, runInTeamsAttendance, runnerIdFor,
} from './lib/chromeTabs.js';
import { withTeamsLock } from './lib/lock.js';
import { PLACES } from './lib/mathmasterPlaces.js';
import { afterRun, dayState, linksOf } from './lib/teams/attendanceAuto.js';
import { createAttendanceAdapter, readAttendance } from './lib/teams/attendanceReader.js';
import { describeRun } from './lib/teams/schedule.js';
import { createTeamsAdapter } from './lib/teams/teamsAdapter.js';
import { markReading, storageArea } from './lib/teams/teamsLock.js';
import { runTeamsSync } from './lib/teams/runner.js';
import { createSchoolStatusAdapter } from './lib/schoolstatus/schoolStatusAdapter.js';
import { needsTeacherWords, runFamilyMessages } from './lib/schoolstatus/runner.js';

const $ = (selector) => document.querySelector(selector);
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  children.flat().forEach((child) => node.append(child instanceof Node ? child : document.createTextNode(String(child))));
  return node;
};
const logTo = (box) => (line) => {
  box.textContent += `[${new Date().toLocaleTimeString()}] ${line}\n`;
  box.scrollTop = box.scrollHeight;
};

/* ------------------------------------------------ TEAMS: automatic sync */

const showAuto = async () => {
  const { teamsSyncAuto = false, teamsSyncLastRun = null, teamsSyncLog = [] } = await chrome.storage.local.get(['teamsSyncAuto', 'teamsSyncLastRun', 'teamsSyncLog']);
  $('#auto').checked = teamsSyncAuto;
  $('#last').textContent = describeRun(teamsSyncLastRun);
  const { nextAt } = await chrome.runtime.sendMessage({ type: 'teamsSync.nextAt' });
  $('#next').textContent = teamsSyncAuto && nextAt ? `Next automatic sync: ${new Date(nextAt).toLocaleTimeString()} (only between 6 am and 10 pm).` : 'Automatic sync is off.';
  $('#autoLog').textContent = teamsSyncLog.join('\n');
};
$('#auto').onchange = async (event) => {
  await chrome.runtime.sendMessage({ type: 'teamsSync.setAuto', enabled: event.target.checked });
  showAuto();
};
$('#runNow').onclick = async () => {
  $('#last').textContent = 'Syncing every linked class now…';
  const { error } = await chrome.runtime.sendMessage({ type: 'teamsSync.runNow' });
  if (error) $('#last').textContent = `Stopped. ${error}`;
};
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && (changes.teamsSyncLastRun || changes.teamsSyncLog || changes.teamsSyncAuto)) showAuto();
});

/* ------------------------------------------------ TEAMS: each class */

const log = logTo($('#log'));
const session = storageArea(chrome.storage.session);
let teamsBusy = false;
let previewedDay = '';
const setTeamsBusy = (value) => {
  teamsBusy = value;
  document.querySelectorAll('#classes button, #refresh, #attendance button').forEach((button) => { button.disabled = value; });
  // Record stays off until the day shown has been previewed.
  if (!value) $('#attendance-record').disabled = !previewedDay || previewedDay !== $('#attendance-date').value;
};
/** Anything that moves the TEAMS tab: alone, or not at all. */
const usingTeams = async (work) => {
  const outcome = await withTeamsLock(work);
  if (outcome.locked) throw new Error('MathMaster is already using TEAMS (a sync, or an attendance read). Try again when it finishes.');
  return outcome.value;
};
const mathmaster = async () => callTeamsBridge(await findTab(MATHMASTER_URLS, 'MathMaster'));
const teams = async () => createTeamsAdapter({ run: runInTeams(await findTab(TEAMS_URLS, 'DeSoto TEAMS')), log });

const STATUS_WORDS = { queued: 'queued', delivered: 'sent, not yet seen in TEAMS', verified: 'verified in TEAMS', preserved: 'kept as the teacher set it', held: 'held', excused: 'excused', blocked: 'blocked' };

// A sync of chosen lessons (Grade Export's TEAMS gradebook) never claims the
// whole class matches.
const doneHeadline = (response) => {
  if (response.chosen === undefined || response.chosen === null) return 'Sync finished: TEAMS matches MathMaster for this class.';
  if (Number(response.chosen) === 0) return `Nothing was sent: no lessons are chosen. In MathMaster, open ${PLACES.chooseLessons}, then this class → "TEAMS gradebook", and check the lessons to sync.`;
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
    needsMatching: `Not synced: this class's TEAMS section already has assignments the sync did not make, so nothing was changed in TEAMS. In MathMaster, open ${PLACES.matchLessons}, then this class → "Match lessons to assignments already in TEAMS", save it, then Sync again.`,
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

// Grade Export open: send its current grades first. Any other screen: use
// what MathMaster last published (it publishes every 30 minutes).
const publishIfGradeExportIsOpen = async (call, entry) => {
  try {
    const published = await call('publish', { classId: entry.classId });
    log(`MathMaster has ${published.targetCount} lesson section(s) for this marking period${published.droppedRows ? `; ${published.droppedRows} row(s) were not on the class roster and were left out` : ''}.`);
  } catch (error) {
    if (!/Open Grade Export/.test(error.message)) throw error;
    log(`Using the grades MathMaster last published${entry.targetsPublishedAt ? ` (${new Date(entry.targetsPublishedAt).toLocaleTimeString()})` : ''}. Open ${PLACES.gradeExport} to send the newest first.`);
  }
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
  if (teamsBusy) return;
  setTeamsBusy(true);
  try {
    const result = await usingTeams(async () => {
      const sections = entry.sections.map((section) => section.sectionRef);
      log(`${dryRun ? 'Preview' : 'Sync'}: ${entry.label} (${sections.join(', ')})`);
      const call = await mathmaster();
      const adapter = await teams();
      const readbacks = {};
      for (const ref of sections) {
        log(`Reading TEAMS section ${ref}…`);
        // eslint-disable-next-line no-await-in-loop
        readbacks[ref] = await adapter.readSection(ref);
      }
      await publishIfGradeExportIsOpen(call, entry);
      const id = await runnerIdFor('teamsSyncRunnerId');
      return runTeamsSync({
        mathmaster: { step: (payload) => call('step', { classId: entry.classId, runnerId: id, ...payload }) },
        teams: adapter,
        sections,
        dryRun,
        initialReadbacks: readbacks,
        log,
      });
    });
    log(`${dryRun ? 'Preview' : 'Sync'} ${result.status}.`);
    showResult(card, result, dryRun);
  } catch (error) {
    log(`Stopped: ${error.message}`);
    card.querySelector('.result')?.remove();
    card.append(el('div', { className: 'result' }, el('p', { className: 'bad' }, `Stopped: ${error.message}`)));
  } finally {
    if (!dryRun) await refreshLastSync(entry, card);
    setTeamsBusy(false);
  }
};

/*
 * READ THE REPORT CARD (the long game, 2026-12-05), as TEAMS Sync 0.8.0 does:
 * MP1-MP6, the semester exams, S1, SM2 and F for each linked section, read
 * only, kept by MathMaster so each student sees their own semester and year.
 */
const readReportCards = async (entry, card) => {
  if (teamsBusy) return;
  setTeamsBusy(true);
  try {
    const answer = await usingTeams(async () => {
      const call = await mathmaster();
      const adapter = await teams();
      const reportCards = {};
      for (const section of entry.sections) {
        log(`Reading the TEAMS report card of ${section.sectionRef} (read only)…`);
        // eslint-disable-next-line no-await-in-loop
        reportCards[section.sectionRef] = await adapter.readReportCard(section.sectionRef);
      }
      try {
        return await call('postReportCards', { classId: entry.classId, reportCards });
      } catch (error) {
        if (/is not a function/.test(error.message)) throw new Error('MathMaster does not know the report card yet. Reload the MathMaster tab and try again.');
        throw error;
      }
    });
    const students = (answer?.sections || []).reduce((sum, section) => sum + Number(section.students || 0), 0);
    log(`Report card kept for ${entry.label}: ${students} student(s).`);
    card.querySelector('.result')?.remove();
    card.append(el('div', { className: 'result' }, el('p', { className: 'ok' }, `Report card read: ${students} student(s). Nothing was changed in TEAMS. Students now see their semester and year.`)));
  } catch (error) {
    log(`Stopped: ${error.message}`);
    card.querySelector('.result')?.remove();
    card.append(el('div', { className: 'result' }, el('p', { className: 'bad' }, `Stopped: ${error.message}`)));
  } finally {
    setTeamsBusy(false);
  }
};

const linkSections = async (entry, card) => {
  if (teamsBusy) return;
  setTeamsBusy(true);
  try {
    const sections = await usingTeams(async () => {
      log('Reading your TEAMS course sections…');
      return (await teams()).listSections();
    });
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
      setTeamsBusy(true);
      try {
        await (await mathmaster())('linkSections', { classId: entry.classId, sections: chosen });
        log(`Linked ${entry.label} to ${chosen.map((item) => item.sectionRef).join(', ')}.`);
        await loadClasses();
      } catch (error) {
        log(`Could not link: ${error.message}`);
      } finally {
        setTeamsBusy(false);
      }
    };
    set.append(save);
    card.append(set);
  } catch (error) {
    log(`Stopped: ${error.message}`);
  } finally {
    setTeamsBusy(false);
  }
};

const loadClasses = async () => {
  const list = $('#classes');
  list.textContent = '';
  try {
    const classes = await (await mathmaster())('listClasses');
    if (!classes.length) { list.append(el('p', {}, 'MathMaster shows no classes you can sync.')); return; }
    classes.forEach((entry) => {
      const card = el('section', { className: 'card' });
      card.append(el('h3', {}, entry.label));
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
$('#refresh').onclick = () => { if (!teamsBusy) loadClasses(); };

/* ------------------------------------------------ TEAMS: attendance */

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

const readDay = async (dateKey, dryRun) => {
  const call = callAttendanceBridge(await findTab(MATHMASTER_URLS, 'MathMaster'));
  const teamsTab = await findTab(TEAMS_URLS, 'DeSoto TEAMS');
  const classes = await call('listClasses');
  if (!classes.some((entry) => entry.sections.length)) throw new Error('No class is linked to a TEAMS section yet. Link one above first.');
  log(`${dryRun ? 'Preview' : 'Record'} attendance for ${dateKey}.`);
  // The teacher's own clicks in TEAMS wait while its rosters are open (attendanceWatch.js).
  const unmark = await markReading({ session, tabId: teamsTab, text: 'your classes' });
  try {
    const results = await readAttendance({
      classes, teams: createAttendanceAdapter({ run: runInTeamsAttendance(teamsTab) }), mirror: (report) => call('mirror', report), dateKey, dryRun, log,
    });
    if (dryRun) previewedDay = dateKey;
    // Recorded by hand: not offered again by the read after posting.
    if (!dryRun && dateKey === localToday()) await session.set('attendanceDay', afterRun(dayState(await session.get('attendanceDay'), dateKey), results.filter((line) => line.status === 'recorded'), Date.now()));
    // What the read after posting needs: the linked sections, and one Record that worked.
    await chrome.storage.local.set({ attendanceLinks: linksOf(classes) });
    if (!dryRun && results.some((line) => line.status === 'recorded' && !line.result?.failed)) await chrome.storage.local.set({ attendanceRecordedOnce: true });
    return results;
  } finally {
    // Only this run's own, and before it lets TEAMS go.
    await unmark();
  }
};

const runAttendance = async (dryRun) => {
  if (teamsBusy) return;
  const dateKey = $('#attendance-date').value;
  if (!dateKey) { log('Choose the day to read.'); return; }
  setTeamsBusy(true);
  try {
    const results = await usingTeams(() => readDay(dateKey, dryRun));
    await showAttendanceAuto();
    showAttendance(results, dryRun);
    log('Attendance read.');
  } catch (error) {
    log(`Stopped: ${error.message}`);
    $('#attendance-result').textContent = '';
    $('#attendance-result').append(el('p', { className: 'bad' }, `Stopped: ${error.message}`));
  } finally {
    setTeamsBusy(false);
  }
};

const localToday = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`; };

// Off until one Record has worked, so the teacher has seen it right on live TEAMS.
const showAttendanceAuto = async () => {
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
$('#attendance-auto').onchange = async (event) => { await chrome.storage.local.set({ attendanceAuto: event.target.checked }); await showAttendanceAuto(); };
showAttendanceAuto();
$('#attendance-date').value = localToday();
$('#attendance-date').max = localToday();
$('#attendance-date').onchange = () => { if (!teamsBusy) setTeamsBusy(false); };
$('#attendance-preview').onclick = () => runAttendance(true);
$('#attendance-record').onclick = () => runAttendance(false);

/* ------------------------------------------------ SchoolStatus messages */

const ssLog = logTo($('#ssLog'));
let ssRunning = false;
let stopRequested = false;
let pendingConfirm = null;
const familyMessages = async () => familyMessagesAdapter(callFamilyBridge(await findTab(MATHMASTER_URLS, 'MathMaster')));
const schoolstatus = async () => createSchoolStatusAdapter({ run: runInSchoolStatus(await findTab(SCHOOLSTATUS_URLS, 'SchoolStatus')) });

const setSsRunning = (value) => {
  ssRunning = value;
  $('#ssRefresh').disabled = value;
  $('#send').disabled = value || $('#send').dataset.ready !== 'yes';
  $('#stop').disabled = !value;
};

const showStatus = (status) => {
  const banner = $('#banner');
  const mode = status?.mode || 'off';
  banner.className = `banner ${mode}`;
  banner.textContent = {
    test: `TEST MODE: only test students (${(status?.testDistrictIds || []).join(', ') || 'none listed'}), and you confirm every message here before it goes.`,
    live: 'LIVE: messages go to families.',
    off: `Sending to families is turned off in MathMaster: ${PLACES.discipline}, then Messages to families.`,
  }[mode] || `Unknown mode: ${mode}`;
  // Where each kind is settled: a "Message a family" text is listed only in Parent Contact.
  $('#counts').textContent = status ? `${status.queued} queued · ${status.inFlight} sending now · ${needsTeacherWords(status)}` : '—';
  $('#send').dataset.ready = mode !== 'off' && status?.queued > 0 ? 'yes' : 'no';
  setSsRunning(ssRunning);
};

const refreshMessages = async () => {
  try {
    showStatus(await (await familyMessages()).status());
  } catch (error) {
    showStatus(null);
    $('#banner').className = 'banner off';
    $('#banner').textContent = error.navigating ? 'MathMaster is still loading. Wait a moment, then press Refresh.' : error.message;
  }
};

// The test-mode check: the exact message and who gets it. True only on "Send this test message".
const confirmTest = (preview) => new Promise((resolve) => {
  const card = $('#confirm');
  $('#c-student').textContent = preview.studentName || '';
  $('#c-id').textContent = preview.sisStudentId || '';
  const recipients = preview.recipients || [];
  $('#c-recipients').textContent = `${recipients.length} text${recipients.length === 1 ? '' : 's'}, one to each: ${recipients.join(', ')}`;
  $('#c-body').textContent = preview.body;
  card.hidden = false;
  card.scrollIntoView({ block: 'center' });
  const done = (answer) => {
    card.hidden = true;
    ['#c-student', '#c-id', '#c-recipients', '#c-body'].forEach((selector) => { $(selector).textContent = ''; });
    pendingConfirm = null;
    resolve(answer);
  };
  pendingConfirm = done;
  $('#c-yes').onclick = () => done(true);
  $('#c-no').onclick = () => done(false);
  $('#c-yes').focus();
});

$('#send').onclick = async () => {
  if (ssRunning) return;
  stopRequested = false;
  setSsRunning(true);
  try {
    const result = await runFamilyMessages({
      mathmaster: await familyMessages(),
      schoolstatus: await schoolstatus(),
      runnerId: await runnerIdFor('familyMessagesRunnerId'),
      confirmTest,
      shouldStop: () => stopRequested,
      log: ssLog,
    });
    const { sent, failed, unknown, released, notStarted } = result.counts;
    ssLog(`Run ${result.stopped ? `stopped: ${result.reason}` : 'finished'}. Sent ${sent}, not sent ${failed + notStarted}, unknown ${unknown}, given back ${released}.`);
    if (unknown) ssLog('Unknown messages wait for you where they were written (the Discipline Tracker, or Parent Contact → Message a family): check SchoolStatus, then choose "It was sent" or "Send again".');
  } catch (error) {
    ssLog(`Stopped: ${error.message}`);
  } finally {
    setSsRunning(false);
    refreshMessages();
  }
};
$('#stop').onclick = () => {
  stopRequested = true;
  ssLog('Stopping after this step…');
  if (pendingConfirm) pendingConfirm(false);
};
$('#ssRefresh').onclick = () => { if (!ssRunning) refreshMessages(); };

showAuto();
loadClasses();
refreshMessages();
