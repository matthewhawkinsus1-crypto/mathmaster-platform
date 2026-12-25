// Parent Contact → Failure notices: emails to families through TEAMS.
// Plan: docs/plans/2026-12-04-teams-failure-notices.md.
//
// The teacher chooses a class. The server lists the students whose TEAMS
// average (as last read) is below 70, all ticked; the teacher unticks anyone,
// edits one general message, and presses Send through TEAMS. A confirm names
// the class and how many families; nothing is queued without it. The
// MathMaster TEAMS Sync extension then sends it from the teacher's TEAMS,
// through window.mathmasterTeamsNotices (installed on every teacher screen by
// app/teacher/useTeamsNoticeBridge.js, so leaving this view mid-send loses
// nothing). The status below updates by itself, and on each of the
// extension's changes (TEAMS_NOTICE_CHANGED_EVENT).
//
// The switch (off / on) is TEAMS notices' own. The root administrator turns
// it here, after a confirm: there is no test mode, every send reaches the
// real parents on file in TEAMS.
//
// The browser only offers: the server rebuilds the list from its own TEAMS
// reading and checks every student, the text and the confirmed count.
import { useContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  NOTICE_KIND_LABEL, defaultTicked, isNoticeInFlight, noticeActions, noticeBatches, noticeConfirm, noticeRows, noticeStateTone, noticeStateWords,
  shortDate, shortDateTime, skippedLine, skippedStudentsLine,
} from '../../platform/teacher/teamsNoticeModel.js';
import { TEAMS_NOTICE_CHANGED_EVENT } from '../../platform/teacher/teamsNoticeBridge.js';
import Dialog from '../../ui/Dialog.jsx';
import { SR_ONLY_STYLE } from '../../ui/srOnly.js';
import './teamsFailureNotices.css';
import { PageSaysTheTitle } from './pageSaysTheTitle.js';

const loadStore = () => import('../../platform/teacher/teamsNoticeStore.js');
const POLL_MS = 4000;
const message = (reason) => String(reason?.message || reason || 'Something went wrong.').replace(/^FirebaseError:\s*/, '');

export default function TeamsFailureNotices({ classes = [], contacts = [], api = null, nowValue = Date.now() }) {
  const titled = useContext(PageSaysTheTitle);
  const level = titled ? 3 : undefined;
  const store = useRef(api ? Promise.resolve(api) : null);
  const storeApi = useCallback(() => { store.current = store.current || loadStore(); return store.current; }, []);
  const myClasses = useMemo(() => (classes || []).map((entry) => ({ classId: entry.classId || entry.id, label: entry.period || entry.name || entry.classId || entry.id, name: entry.name || '' })).filter((entry) => entry.classId), [classes]);
  const [classId, setClassId] = useState(myClasses[0]?.classId || '');
  const [kind, setKind] = useState('failure');
  const [prepared, setPrepared] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [ticked, setTicked] = useState(new Set());
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [confirming, setConfirming] = useState(null);
  const [busy, setBusy] = useState(false);
  const [jobs, setJobs] = useState([]);
  // A second question before an action that cannot be undone: turning the
  // switch, or a Send again that could email a family twice.
  const [asking, setAsking] = useState(null);
  const cancelRef = useRef(null);
  const askCancelRef = useRef(null);

  const classLabel = myClasses.find((entry) => entry.classId === classId)?.label || '';
  const rows = useMemo(() => noticeRows({ prepared, contacts, nowMs: nowValue }), [prepared, contacts, nowValue]);

  const loadJobs = useCallback(async () => {
    if (!classId) return;
    try {
      const result = await (await storeApi()).listTeamsNotices({ classId });
      setJobs(result.jobs || []);
    } catch { /* the next poll tries again */ }
  }, [classId, storeApi]);

  // Only the newest request's answer is shown: an earlier one that arrives
  // late (another class, the other kind) is dropped (Codex review, #700).
  const generation = useRef(0);
  const load = useCallback(async () => {
    if (!classId) return;
    generation.current += 1;
    const mine = generation.current;
    setLoading(true);
    setConfirming(null);
    setPrepared(null);
    setError('');
    setNotice('');
    try {
      const result = await (await storeApi()).prepareTeamsNotices({ classId, kind });
      if (mine !== generation.current) return;
      if (result.classId !== classId || result.kind !== kind) throw new Error('The list that came back is for another class. Press Reload.');
      setPrepared(result);
      setJobs(result.jobs || []);
      setSubject(result.text?.subject || '');
      setBody(result.text?.body || '');
      setTicked(defaultTicked(noticeRows({ prepared: result, contacts, nowMs: nowValue })));
    } catch (reason) {
      if (mine !== generation.current) return;
      setPrepared(null);
      setError(message(reason));
    } finally {
      if (mine === generation.current) setLoading(false);
    }
    // `contacts` and `nowValue` only shape the rows; a new list is not reloaded for them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId, kind, storeApi]);

  useEffect(() => { load(); }, [load]);

  // Live status while anything is on its way.
  const inFlight = jobs.some(isNoticeInFlight);
  useEffect(() => {
    if (!inFlight) return undefined;
    const timer = setInterval(() => { if (document.visibilityState !== 'hidden') loadJobs(); }, POLL_MS);
    return () => clearInterval(timer);
  }, [inFlight, loadJobs]);

  // The extension reports through the workspace's bridge; each change it makes refreshes this list.
  useEffect(() => {
    const changed = () => { loadJobs(); };
    window.addEventListener(TEAMS_NOTICE_CHANGED_EVENT, changed);
    return () => window.removeEventListener(TEAMS_NOTICE_CHANGED_EVENT, changed);
  }, [loadJobs]);

  const toggle = (studentId) => setTicked((current) => {
    const next = new Set(current);
    if (next.has(studentId)) next.delete(studentId); else next.add(studentId);
    return next;
  });
  const sendable = rows.filter((row) => row.sendable);
  const confirm = noticeConfirm({ rows, ticked, kind, classLabel });
  const activeJob = jobs.find((job) => ['queued', 'claimed', 'sending', 'unknown'].includes(job.state));
  const mode = prepared?.mode || 'off';

  const saveDefault = async () => {
    setError(''); setNotice('');
    try {
      await (await storeApi()).saveTeamsNoticeDefault({ kind, subject, body });
      setNotice('Saved as your default.');
    } catch (reason) { setError(message(reason)); }
  };

  // Exactly what the confirm showed: its class, kind, students, count and text.
  const send = async () => {
    const shown = confirming;
    if (!shown) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const result = await (await storeApi()).queueTeamsNotices({
        classId: shown.classId, kind: shown.kind, studentIds: shown.studentIds, subject: shown.subject, body: shown.body, familyCount: shown.familyCount,
      });
      setConfirming(null);
      setNotice(`Queued for ${result.familyCount} famil${result.familyCount === 1 ? 'y' : 'ies'}. In Chrome, open MathMaster TEAMS Sync and press Send queued emails.`);
      await loadJobs();
    } catch (reason) {
      setConfirming(null);
      setError(message(reason));
    } finally { setBusy(false); }
  };

  const resolve = async (job, action, acknowledged = false) => {
    setError('');
    try {
      await (await storeApi()).resolveTeamsNotice({ jobId: job.id, action, acknowledged });
      await load();
    } catch (reason) { setError(message(reason)); }
  };
  // Send again that could repeat an email asks first, with how many families.
  const offer = (job, { action, label, confirm: warning }) => {
    if (!warning) { resolve(job, action); return; }
    setAsking({ title: `${label}?`, lines: [warning], yes: 'Send again', run: () => resolve(job, action, true) });
  };

  // The switch: the root administrator only, after a confirm.
  const askSwitch = (next) => setAsking(next === 'on'
    ? {
      title: 'Turn on emails to families through TEAMS?',
      lines: [
        'There is no test mode: every email sent goes to the real parents on file in TEAMS.',
        'Nothing is sent until a teacher presses Send through TEAMS here and then Send queued emails in the MathMaster TEAMS Sync extension.',
      ],
      yes: 'Turn on',
      run: () => setSwitch('on'),
    }
    : { title: 'Turn off emails to families through TEAMS?', lines: ['Queued emails stay queued, and the extension is given none until it is on again.'], yes: 'Turn off', run: () => setSwitch('off') });
  const setSwitch = async (next) => {
    setError(''); setNotice('');
    try {
      await (await storeApi()).setTeamsNoticeSwitch({ mode: next });
      // Reload first: it clears the notice line.
      await load();
      setNotice(next === 'on' ? 'Emails through TEAMS are on.' : 'Emails through TEAMS are off.');
    } catch (reason) { setError(message(reason)); }
  };
  const answer = async () => {
    const question = asking;
    if (!question) return;
    setBusy(true);
    try { await question.run(); } finally { setBusy(false); setAsking(null); }
  };

  return <section className="mm-notices" aria-labelledby={titled ? undefined : 'teams-notices-heading'} aria-label={titled ? 'Failure notices' : undefined} data-teams-notices>
    <div>
      {!titled && <h3 id="teams-notices-heading">Failure notices</h3>}
      <p className="mm-notices__lede">Email families through TEAMS. TEAMS attaches each student&apos;s own grade. Each email is saved in Parent Contacts.</p>
    </div>
    <div className="mm-notices__controls">
      <div className="mm-notices__kinds" role="group" aria-label="What to send">
        {['failure', 'classWide'].map((value) => <button key={value} type="button" aria-pressed={kind === value} onClick={() => setKind(value)}>{NOTICE_KIND_LABEL[value]}</button>)}
      </div>
      <label>Class
        <select value={classId} onChange={(event) => setClassId(event.target.value)}>
          {!myClasses.length && <option value="">No classes</option>}
          {myClasses.map((entry) => <option key={entry.classId} value={entry.classId}>{entry.label}{entry.name && entry.name !== entry.label ? ` · ${entry.name}` : ''}</option>)}
        </select>
      </label>
    </div>

    {prepared && mode !== 'on' && <p className="mm-notices__banner mm-notices__banner--off" role="status">Emails to families through TEAMS are turned off. You can look and write the message, but nothing can be sent yet.</p>}
    {prepared?.canSetSwitch && <div className="mm-notices__buttons" data-teams-notice-switch>
      <span className="mm-notices__meta">Emails through TEAMS: <strong>{mode === 'on' ? 'On' : 'Off'}</strong></span>
      <button type="button" className="mm-notices__button" disabled={busy} onClick={() => askSwitch(mode === 'on' ? 'off' : 'on')}>{mode === 'on' ? 'Turn off' : 'Turn on'}</button>
    </div>}
    {error && <p className="mm-notices__error" role="alert">{error}</p>}
    {notice && <p className="mm-notices__ok" role="status">{notice}</p>}
    {loading && <p className="mm-notices__meta">Loading…</p>}

    {prepared && !prepared.linked && <p className="mm-notices__banner mm-notices__banner--info">This class is not linked to TEAMS yet. Link it in Grade Export → Automatic TEAMS sync.</p>}

    {prepared && prepared.linked && <div className="mm-notices__panel">
      <div className="mm-notices__head">
        <h4 aria-level={level}>{kind === 'failure' ? `Below ${prepared.failingBelow || 70} in TEAMS` : 'Every family'} · {sendable.length} student{sendable.length === 1 ? '' : 's'}</h4>
        <div className="mm-notices__buttons">
          <button type="button" className="mm-notices__button" onClick={() => setTicked(defaultTicked(rows))}>Tick all</button>
          <button type="button" className="mm-notices__button" onClick={() => setTicked(new Set())}>Untick all</button>
        </div>
      </div>
      <p className="mm-notices__meta">{prepared.readAt ? `TEAMS read ${shortDateTime(prepared.readAt)}.` : 'TEAMS has not been read for this class.'}{kind === 'failure' && prepared.averagesRead === false ? ' TEAMS showed no averages: show the Avg column in your TEAMS gradebook and run a Preview in the extension.' : ''}</p>
      {prepared.stale && <p className="mm-notices__banner">This TEAMS reading is more than 3 days old. For current averages, run a Preview in the MathMaster TEAMS Sync extension, then press Reload.</p>}
      {!rows.length && <p>{kind === 'failure' ? 'No student is below 70 in TEAMS.' : 'No students found in TEAMS.'}</p>}
      {rows.length > 0 && <ul className="mm-notices__list" aria-label="Students">
        {rows.map((row) => <li key={row.studentId} className="mm-notices__row">
          <input type="checkbox" id={`notice-${row.studentId}`} checked={row.sendable && ticked.has(row.studentId)} disabled={!row.sendable} onChange={() => toggle(row.studentId)} />
          <label htmlFor={`notice-${row.studentId}`} className="mm-notices__name">{row.name}</label>
          <span className={`mm-notices__average${row.average !== null && row.average < 70 ? ' mm-notices__average--low' : ''}`} >{row.average === null ? <><span aria-hidden="true">—</span><span style={SR_ONLY_STYLE}>No TEAMS average</span></> : <><span style={SR_ONLY_STYLE}>TEAMS average </span>{row.average}</>}</span>
          <span className="mm-notices__detail">
            <span>Last contact: {row.lastContactAtMs ? shortDate(row.lastContactAtMs) : 'none'}</span>
            {row.recentNoticeAtMs && <span className="mm-notices__warn">Failure notice sent {shortDate(row.recentNoticeAtMs)}</span>}
          </span>
        </li>)}
      </ul>}
      {prepared.skipped?.length > 0 && <details><summary className="mm-notices__meta">Not listed: {prepared.skipped.length}</summary><p className="mm-notices__meta">{skippedLine(prepared.skipped)}</p></details>}
    </div>}

    {prepared && prepared.linked && <div className="mm-notices__panel mm-notices__message">
      <h4 aria-level={level}>Message</h4>
      <p className="mm-notices__meta">{kind === 'failure' ? 'One message for every family. TEAMS attaches each student\'s own grade, so do not put a grade or a name here.' : 'One message for every family. No grade is attached.'}</p>
      {/* Empty keeps TEAMS's own subject, which names you, the course and the section (the owner kept it on every real send). */}
      <label>Subject (leave empty to keep TEAMS&apos;s own)<input value={subject} maxLength={150} placeholder="TEAMS's subject: From: you, Course: the course and section" onChange={(event) => setSubject(event.target.value)} /></label>
      <label>Message<textarea value={body} maxLength={4000} onChange={(event) => setBody(event.target.value)} /></label>
      <div className="mm-notices__buttons">
        <button type="button" className="mm-notices__button" onClick={saveDefault}>Save as my default</button>
        <button type="button" className="mm-notices__button" onClick={load}>Reload</button>
      </div>
      <div className="mm-notices__buttons">
        <button type="button" className="mm-notices__button mm-notices__button--primary" disabled={busy || loading || mode !== 'on' || !confirm.familyCount || Boolean(activeJob) || !body.trim()} onClick={() => setConfirming({ ...confirm, classId, kind, subject, body })}>
          Send through TEAMS{confirm.familyCount ? ` (${confirm.familyCount} famil${confirm.familyCount === 1 ? 'y' : 'ies'})` : ''}
        </button>
        {activeJob && <span className="mm-notices__meta">A message for this class is still on its way. See below.</span>}
      </div>
    </div>}

    {jobs.length > 0 && <div className="mm-notices__status" aria-live="polite">
      <h4 aria-level={level}>Sent from this class (last 2 weeks)</h4>
      {noticeBatches(jobs).map((batch) => <div key={batch.id} className="mm-notices__batch">
        <strong>{NOTICE_KIND_LABEL[batch.jobs[0].kind] || 'Message'} · {shortDateTime(batch.queuedAtMs)}</strong>
        {batch.jobs.map((job) => <div key={job.id} className="mm-notices__job" data-tone={noticeStateTone(job.state)} data-state={job.state}>
          <span><strong>{noticeStateWords(job)}</strong>{batch.jobs.length > 1 ? ` · TEAMS section ${job.sectionRef}` : ''}</span>
          <span className="mm-notices__meta">{job.students.length} student{job.students.length === 1 ? '' : 's'}: {job.students.map((student) => student.name).join(', ')}</span>
          {job.reason && <span className={job.state === 'sent' && !job.unexpectedCount ? 'mm-notices__meta' : 'mm-notices__error'}>{job.reason}</span>}
          {job.skippedStudents?.length > 0 && <span className="mm-notices__warn">TEAMS could not email: {skippedStudentsLine(job)}. Call {job.skippedStudents.length === 1 ? 'that family' : 'those families'}.</span>}
          {job.state === 'unknown' && <span className="mm-notices__meta">Look in TEAMS&apos;s sent email. If it went, press It was sent (Parent Contacts gets the records). If not, Send again.</span>}
          {noticeActions(job, jobs).length > 0 && <div className="mm-notices__buttons">{noticeActions(job, jobs).map((entry) => <button key={entry.action} type="button" className="mm-notices__button" onClick={() => offer(job, entry)}>{entry.label}</button>)}</div>}
        </div>)}
      </div>)}
    </div>}

    {confirming && <div className="mm-notices__dialog-backdrop">
      {/* The shared accessible dialog: focus trap, Escape (not while queueing), focus back. Cancel has the focus first. */}
      <Dialog role="alertdialog" className="mm-notices__dialog" aria-labelledby="teams-notice-confirm" onClose={() => setConfirming(null)} closeOnEscape={!busy} initialFocusRef={cancelRef}>
        <h4 aria-level={level} id="teams-notice-confirm">{confirming.title}</h4>
        {confirming.lines.map((line) => <p key={line}>{line}</p>)}
        <div className="mm-notices__buttons">
          <button ref={cancelRef} type="button" className="mm-notices__button" onClick={() => setConfirming(null)} disabled={busy}>Cancel</button>
          <button type="button" className="mm-notices__button mm-notices__button--primary" onClick={send} disabled={busy}>{busy ? 'Queueing…' : 'Send'}</button>
        </div>
      </Dialog>
    </div>}

    {asking && <div className="mm-notices__dialog-backdrop">
      <Dialog role="alertdialog" className="mm-notices__dialog" aria-labelledby="teams-notice-ask" onClose={() => setAsking(null)} closeOnEscape={!busy} initialFocusRef={askCancelRef}>
        <h4 aria-level={level} id="teams-notice-ask">{asking.title}</h4>
        {asking.lines.map((line) => <p key={line}>{line}</p>)}
        <div className="mm-notices__buttons">
          <button ref={askCancelRef} type="button" className="mm-notices__button" onClick={() => setAsking(null)} disabled={busy}>Cancel</button>
          <button type="button" className="mm-notices__button mm-notices__button--primary" onClick={answer} disabled={busy}>{asking.yes}</button>
        </div>
      </Dialog>
    </div>}
  </section>;
}
