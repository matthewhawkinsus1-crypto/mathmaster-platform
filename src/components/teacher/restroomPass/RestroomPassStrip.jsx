import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Dialog from '../../../ui/Dialog.jsx';
import { studentNameParts } from '../../../platform/studentName.js';
import {
  classSettingsForm, localDateKey, policyFromForm, refusalWords, shortName, skewOf, teacherStrip, todayChoiceOf,
} from '../../../platform/restroomPass/teacherPassModel.js';

/*
 * THE TEACHER'S "WHO IS OUT RIGHT NOW" STRIP (docs/plans/2026-12-16-restroom-pass-district-design.md, 2.1; build
 * step 4). Fetched only when the starter in src/app/teacher/RestroomPassTeacherStarter.jsx is told the pass is on for
 * one of the teacher's classes, and never while RESTROOM_PASS_TEACHER_MAY_ASK is false (as shipped).
 *
 * One line under the top bar on every teacher screen (on a phone, just above the bottom navigation). It follows the
 * open passes of the classes the server says have the pass on, as the rules let the class's current teacher read
 * them, and shows a count and, with Names on, first names and last initials. Every change is a callable; the server
 * decides again each time. Names off (for a projector): no name anywhere on the strip or in its line, and never a
 * name in the browser tab's title.
 *
 * With the owner's yes of 2026-12-18 (T1 to T4): the class settings, in More, from the answer's `classStates` and
 * `allowed` only; the time out on the server's clock (the answer's `at`); and the mark's yearly "Still applies?". With
 * no class on but one that may be turned on, the strip is quiet: "Restroom pass: off for your classes" and Class settings.
 */
const NAMES_KEY = 'mm.restroomPass.namesOn';
const NONE = Object.freeze([]);
const PHONE = '(max-width: 760px)';
const TONES = {
  quiet: { background: 'var(--mm-surface-muted, #f1f3f4)', color: 'var(--mm-text-muted, #5f6368)', border: 'var(--mm-border, #dadce0)' },
  out: { background: 'var(--mm-surface, #fff)', color: 'var(--mm-text, #202124)', border: 'var(--mm-primary-border, #8ab4f8)' },
  line: { background: 'var(--mm-warning-bg, #fef7e0)', color: 'var(--mm-warning-text, #7a4f01)', border: 'var(--mm-warning-border, #f9ab00)' },
  emergency: { background: 'var(--mm-danger-bg, #fce8e6)', color: 'var(--mm-danger-text, #a50e0e)', border: 'var(--mm-danger-border, #d93025)' },
};
const button = (tone = 'plain') => ({
  minHeight: 44, padding: '6px 14px', borderRadius: 10, fontWeight: 800, fontFamily: 'inherit', fontSize: 'calc(15 * var(--mm-px))', cursor: 'pointer',
  background: tone === 'primary' ? 'var(--mm-primary, #1a73e8)' : 'var(--mm-surface, #fff)',
  color: tone === 'primary' ? '#fff' : tone === 'danger' ? 'var(--mm-danger-text, #a50e0e)' : 'var(--mm-primary-text, #174ea6)',
  border: `2px solid ${tone === 'primary' ? 'var(--mm-primary, #1a73e8)' : tone === 'danger' ? 'var(--mm-danger-border, #d93025)' : 'var(--mm-primary-border, #8ab4f8)'}`,
});
const readNamesOn = () => {
  try {
    return window.localStorage.getItem(NAMES_KEY) !== 'off';
  } catch {
    return true;
  }
};
const keepNamesOn = (on) => {
  try {
    window.localStorage.setItem(NAMES_KEY, on ? 'on' : 'off');
  } catch {
    // The switch still works for this page; it is only not remembered.
  }
};
const classIdOf = (classRecord) => classRecord?.classId || classRecord?.id || '';
const studentIdOf = (student) => student?.id || student?.studentId || '';

/** One short tone, or two for an Emergency (design 2.1: "a different sound"). Silence where the browser allows none. */
const chime = (kind) => {
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    const context = new Audio();
    const notes = kind === 'emergency' ? [880, 660, 880] : [660];
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.value = 0.08;
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(context.currentTime + index * 0.18);
      oscillator.stop(context.currentTime + index * 0.18 + 0.14);
    });
    setTimeout(() => context.close().catch(() => {}), 1200);
  } catch {
    // No sound; the strip's colour and words still say it.
  }
};

function Modal({ titleId, title, onClose, children, busy = false }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1300, background: 'rgba(32,33,36,0.45)', display: 'grid', placeItems: 'center', padding: 16 }}>
      <Dialog aria-labelledby={titleId} onClose={onClose} closeOnEscape={!busy} data-restroom-pass-dialog={titleId} style={{
        width: 'min(560px, 100%)', maxHeight: '85vh', overflowY: 'auto', boxSizing: 'border-box', textAlign: 'left', padding: 'clamp(16px, 3vw, 24px)',
        borderRadius: 14, background: 'var(--mm-surface, #fff)', color: 'var(--mm-text, #202124)', boxShadow: '0 12px 40px rgba(0,0,0,0.25)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
          <h2 id={titleId} style={{ margin: 0, fontSize: 'calc(20 * var(--mm-px))' }}>{title}</h2>
          <button type="button" onClick={onClose} disabled={busy} style={button()} data-restroom-pass-close>Close</button>
        </div>
        {children}
      </Dialog>
    </div>
  );
}

export default function RestroomPassStrip({ client, answer: firstAnswer, district = '', classes = [], students = [], closingClasses = NONE }) {
  // The teacher's answer, asked again after a class's settings are saved. T3: the server's clock, from its `at`.
  const [answer, setAnswer] = useState(firstAnswer);
  const [skewMs, setSkewMs] = useState(() => skewOf(firstAnswer));
  const refresh = useCallback(async () => {
    const next = await client.state();
    setAnswer(next);
    setSkewMs(skewOf(next));
  }, [client]);
  const classStates = Array.isArray(answer?.classStates) ? answer.classStates : NONE;
  // Keyed by their ids, so a new array with the same classes never restarts the live reads.
  const onKey = (Array.isArray(answer?.classes) ? answer.classes : NONE).join(',');
  const closingKey = (Array.isArray(closingClasses) ? closingClasses : NONE).join(',');
  const classIds = useMemo(() => (onKey ? onKey.split(',') : NONE), [onKey]);
  // R-CLOSE: classes the server answers nothing for, followed only to mark back a student still out.
  const closingIds = useMemo(() => (closingKey ? closingKey.split(',').filter((id) => !classIds.includes(id)) : NONE), [closingKey, classIds]);
  const watched = useMemo(() => [...classIds, ...closingIds], [classIds, closingIds]);
  const closingOnly = !classIds.length && closingIds.length > 0;
  // T1: no class on and none closing, but one of the teacher's classes may be turned on: only its settings are offered.
  const settingsOnly = !classIds.length && !closingIds.length;
  const [openByClass, setOpenByClass] = useState({});
  const [namesOn, setNamesOn] = useState(readNamesOn);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const [phone, setPhone] = useState(() => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(PHONE).matches : false));
  const [railHeight, setRailHeight] = useState(0);
  const seen = useRef(null);

  // The open passes of each class the server says has the pass on, live.
  useEffect(() => {
    const stops = watched.map((classId) => client.watchOpenRequests(classId, district, (list) => setOpenByClass((current) => ({ ...current, [classId]: list }))));
    return () => stops.forEach((stop) => stop());
  }, [client, district, watched]);

  const open = useMemo(() => watched.flatMap((classId) => openByClass[classId] || []), [watched, openByClass]);
  const namesById = useMemo(() => Object.fromEntries(students.map((student) => [studentIdOf(student), studentNameParts(student)])), [students]);
  const strip = teacherStrip({ open, namesById, namesOn, nowMs: nowMs + skewMs, closing: closingIds, closingOnly });
  const serverNow = useCallback(() => Date.now() + skewMs, [skewMs]);

  // The time out counts up while anyone is out.
  useEffect(() => {
    if (!strip.out.length) return undefined;
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [strip.out.length]);

  // The chime: once for a new request in line, a different sound for an Emergency; never for what was already there.
  useEffect(() => {
    const ids = new Set(open.map((entry) => entry.id));
    if (seen.current) {
      const fresh = open.filter((entry) => !seen.current.has(entry.id));
      if (fresh.some((entry) => entry.kind === 'emergency')) chime('emergency');
      else if (fresh.some((entry) => entry.status === 'waiting')) chime('line');
    }
    seen.current = ids;
  }, [open]);

  // The browser tab: numbers only, never a name.
  useEffect(() => {
    if (!strip.title || typeof document === 'undefined') return undefined;
    const before = document.title;
    document.title = `(${strip.title}) ${before}`;
    return () => { document.title = before; };
  }, [strip.title]);

  // On a phone the strip sits just above the bottom navigation; the page keeps room for it.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const media = window.matchMedia(PHONE);
    const follow = () => setPhone(media.matches);
    media.addEventListener?.('change', follow);
    return () => media.removeEventListener?.('change', follow);
  }, []);
  // The new view's bottom rail, measured where it is drawn (its height is its own CSS's), so the strip sits on it.
  useEffect(() => {
    if (!phone || typeof document === 'undefined') return undefined;
    const measure = () => setRailHeight(document.querySelector('.tn-rail')?.getBoundingClientRect().height || 0);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [phone]);
  useEffect(() => {
    if (!phone || typeof document === 'undefined') return undefined;
    const before = document.body.style.paddingBottom;
    document.body.style.paddingBottom = `${64 + railHeight}px`;
    return () => { document.body.style.paddingBottom = before; };
  }, [phone, railHeight]);

  const act = useCallback(async (fields, after = null) => {
    setBusy(true);
    setProblem(null);
    try {
      await client.decide(fields);
      if (after) after();
    } catch (error) {
      setProblem({ ...refusalWords(error), fields });
    } finally {
      setBusy(false);
    }
  }, [client]);
  const toggleNames = () => setNamesOn((on) => { keepNamesOn(!on); return !on; });
  const singleOut = strip.out.length === 1 && !strip.waiting.length ? strip.out[0] : null;
  const tone = TONES[strip.tone];
  const place = phone
    ? { position: 'fixed', left: 0, right: 0, bottom: railHeight, zIndex: 1200, borderRadius: 0 }
    : { position: 'sticky', top: 0, zIndex: 1200, borderRadius: 12, margin: '0 0 12px' };

  return (
    <>
      <section aria-label="Restroom pass" data-restroom-pass-strip={strip.tone} style={{
        ...place, minHeight: 52, boxSizing: 'border-box', textAlign: 'left', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, padding: '4px 12px',
        background: tone.background, color: tone.color, borderTop: `2px solid ${tone.border}`, borderBottom: `2px solid ${tone.border}`,
        borderLeft: phone ? 0 : `2px solid ${tone.border}`, borderRight: phone ? 0 : `2px solid ${tone.border}`,
      }}>
        <p aria-live="polite" style={{ margin: 0, flex: '1 1 180px', fontWeight: 800, fontSize: 'calc(15 * var(--mm-px))' }} data-restroom-pass-summary>
          <span aria-hidden="true" style={{ marginRight: 6 }}>{strip.tone === 'emergency' ? '!' : ''}</span>
          {settingsOnly ? 'Restroom pass: off for your classes' : strip.summary}
          {singleOut && <span style={{ marginLeft: 8, fontVariantNumeric: 'tabular-nums' }} data-restroom-pass-clock>{singleOut.clock}</span>}
        </p>
        {settingsOnly && classStates.some((state) => state.mayTurnOn) && <button type="button" style={button()} data-restroom-pass-action="settings" onClick={() => setDialog('settings')}>Class settings</button>}
        {strip.waiting.length > 0 && <button type="button" style={button('primary')} data-restroom-pass-action="seeLine" onClick={() => setDialog('line')}>See the line</button>}
        {singleOut && !singleOut.backClaimed && <button type="button" style={button()} disabled={busy} data-restroom-pass-action="back" onClick={() => act({ action: 'back', classId: singleOut.classId, requestId: singleOut.id })}>Back</button>}
        {singleOut && singleOut.backClaimed && <button type="button" style={button()} disabled={busy} data-restroom-pass-action="clear" onClick={() => act({ action: 'clear', classId: singleOut.classId, requestId: singleOut.id })}>Clear</button>}
        {!closingOnly && !settingsOnly && <button type="button" style={button()} data-restroom-pass-action="give" onClick={() => setDialog('give')}>Give a pass</button>}
        {!settingsOnly && <button type="button" style={button()} aria-pressed={namesOn} data-restroom-pass-action="names" onClick={toggleNames}>Names</button>}
        {!settingsOnly && <button type="button" style={button()} data-restroom-pass-action="more" onClick={() => setDialog('more')}>More</button>}
        {problem && !dialog && <p role="alert" style={{ margin: 0, flexBasis: '100%', fontWeight: 700 }} data-restroom-pass-problem>{problem.words}</p>}
      </section>
      {dialog === 'line' && <LineDialog strip={strip} busy={busy} problem={problem} act={act} onClose={() => { setDialog(null); setProblem(null); }} />}
      {dialog === 'give' && <GiveDialog classes={classes} classIds={classIds} students={students} open={open} busy={busy} problem={problem} act={act} onClose={() => { setDialog(null); setProblem(null); }} />}
      {(dialog === 'more' || dialog === 'settings') && (
        <MoreDialog client={client} district={district} schoolYear={answer?.schoolYear ?? null} strip={strip} classes={classes} classIds={classIds} closingOnly={closingOnly}
          settingsOnly={settingsOnly} startAt={dialog === 'settings' ? 'settings' : 'out'} classStates={classStates} allowed={answer?.allowed ?? null} serverNow={serverNow} refresh={refresh}
          students={students} busy={busy} problem={problem} act={act} onClose={() => { setDialog(null); setProblem(null); }} />
      )}
    </>
  );
}

/** The line (#775's pop-up, §20.3): Approve and Not now on each row, in the order students asked. */
function LineDialog({ strip, busy, problem, act, onClose }) {
  const approve = (entry, approveOverMax = false) => act({ action: 'approve', classId: entry.classId, requestId: entry.id, approveOverMax });
  const ready = strip.out.find((entry) => entry.backClaimed) || null;
  return (
    <Modal titleId="mm-restroom-pass-line-title" title="The line" onClose={onClose} busy={busy}>
      {problem && (
        <div role="alert" style={{ margin: '0 0 10px', fontWeight: 700 }} data-restroom-pass-problem>
          <p style={{ margin: '0 0 6px' }}>{problem.words}</p>
          {problem.overMax !== undefined && problem.fields?.action === 'approve' && (
            <button type="button" style={button('primary')} disabled={busy} data-restroom-pass-action="approveAnyway" onClick={() => act({ ...problem.fields, approveOverMax: true })}>Approve anyway</button>
          )}
        </div>
      )}
      {ready && strip.waiting.length > 0 && (
        <p style={{ margin: '0 0 10px' }}>
          <button type="button" style={button('primary')} disabled={busy} data-restroom-pass-action="clearAndApproveNext" onClick={() => act({ action: 'clearAndApproveNext', classId: ready.classId, requestId: ready.id })}>
            {ready.name ? `Clear ${ready.name} and approve the next` : 'Clear the one back and approve the next'}
          </button>
        </p>
      )}
      {strip.waiting.length === 0 ? <p style={{ margin: 0 }}>Nobody is waiting.</p> : (
        <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
          {strip.waiting.map((entry, index) => (
            <li key={entry.id} data-restroom-pass-line-row style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: '8px 0', borderBottom: '1px solid var(--mm-border, #dadce0)' }}>
              <span style={{ flex: '1 1 160px', fontWeight: 700 }}>{`${index + 1}. ${entry.name ?? `Student ${index + 1}`}`}{entry.notNow ? ' (not now)' : ''}</span>
              <button type="button" style={button('primary')} disabled={busy} data-restroom-pass-action="approve" onClick={() => approve(entry)}>Approve</button>
              {!entry.notNow && <button type="button" style={button()} disabled={busy} data-restroom-pass-action="notNow" onClick={() => act({ action: 'notNow', classId: entry.classId, requestId: entry.id })}>Not now</button>}
            </li>
          ))}
        </ol>
      )}
    </Modal>
  );
}

/** Give a pass (#775 5): an in-person ask, recorded; it counts toward a weekly limit only when the teacher chooses. */
function GiveDialog({ classes, classIds, students, open, busy, problem, act, onClose }) {
  const onClasses = classes.filter((classRecord) => classIds.includes(classIdOf(classRecord)));
  const [classId, setClassId] = useState(classIdOf(onClasses[0]) || classIds[0] || '');
  const [studentId, setStudentId] = useState('');
  const [count, setCount] = useState(false);
  const holding = new Set(open.map((entry) => entry.studentId));
  const roster = students.filter((student) => student.classId === classId && !holding.has(studentIdOf(student)))
    .map((student) => ({ id: studentIdOf(student), name: shortName(studentNameParts(student)) }))
    .sort((left, right) => left.name.localeCompare(right.name));
  return (
    <Modal titleId="mm-restroom-pass-give-title" title="Give a pass" onClose={onClose} busy={busy}>
      {problem && <p role="alert" style={{ margin: '0 0 10px', fontWeight: 700 }} data-restroom-pass-problem>{problem.words}</p>}
      <div style={{ display: 'grid', gap: 12 }}>
        {onClasses.length > 1 && (
          <label style={{ display: 'grid', gap: 4, fontWeight: 700 }}>
            Class
            <select value={classId} onChange={(event) => { setClassId(event.target.value); setStudentId(''); }} style={{ minHeight: 44, fontSize: 'calc(16 * var(--mm-px))' }}>
              {onClasses.map((classRecord) => <option key={classIdOf(classRecord)} value={classIdOf(classRecord)}>{classRecord.name || classRecord.period || classIdOf(classRecord)}</option>)}
            </select>
          </label>
        )}
        <label style={{ display: 'grid', gap: 4, fontWeight: 700 }}>
          Student
          <select value={studentId} onChange={(event) => setStudentId(event.target.value)} data-restroom-pass-give-student style={{ minHeight: 44, fontSize: 'calc(16 * var(--mm-px))' }}>
            <option value="">Choose a student</option>
            {roster.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
          </select>
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44 }}>
          <input type="checkbox" checked={count} onChange={(event) => setCount(event.target.checked)} style={{ width: 22, height: 22 }} />
          Count it toward the weekly limit
        </label>
        <p style={{ margin: 0 }}>
          <button type="button" style={button('primary')} disabled={busy || !studentId} data-restroom-pass-action="givePass"
            onClick={() => act({ action: 'givePass', classId, studentId, countToLimit: count }, onClose)}>Give the pass</button>
        </p>
      </div>
    </Modal>
  );
}

/** Everything else: who is out (Back, Clear, Not back yet), the "no limits apply" mark, the class history, and the class settings. */
function MoreDialog({
  client, district, schoolYear = null, strip, classes, classIds, closingOnly = false, settingsOnly = false, startAt = 'out', classStates = NONE, allowed = null, serverNow, refresh,
  students, busy, problem, act, onClose,
}) {
  const [part, setPart] = useState(settingsOnly ? 'settings' : startAt);
  const [classId, setClassId] = useState(classIds[0] || '');
  const nameOfClass = (id) => {
    const found = classes.find((classRecord) => classIdOf(classRecord) === id);
    return found?.name || found?.period || id;
  };
  return (
    <Modal titleId="mm-restroom-pass-more-title" title={settingsOnly ? 'Class settings' : 'Restroom pass'} onClose={onClose} busy={busy}>
      {!settingsOnly && (
        <div role="group" aria-label="Show" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '0 0 12px' }}>
          {[...(closingOnly ? [['out', 'Who is out']] : [['out', 'Who is out'], ['marks', 'No limits apply'], ['history', 'History']]), ...(classStates.length && allowed ? [['settings', 'Class settings']] : [])].map(([id, label]) => (
            <button key={id} type="button" style={button(part === id ? 'primary' : 'plain')} aria-pressed={part === id} data-restroom-pass-part={id} onClick={() => setPart(id)}>{label}</button>
          ))}
        </div>
      )}
      {(part === 'marks' || part === 'history') && classIds.length > 1 && (
        <label style={{ display: 'grid', gap: 4, fontWeight: 700, margin: '0 0 12px' }}>
          Class
          <select value={classId} onChange={(event) => setClassId(event.target.value)} style={{ minHeight: 44, fontSize: 'calc(16 * var(--mm-px))' }}>
            {classIds.map((id) => <option key={id} value={id}>{nameOfClass(id)}</option>)}
          </select>
        </label>
      )}
      {problem && <p role="alert" style={{ margin: '0 0 10px', fontWeight: 700 }} data-restroom-pass-problem>{problem.words}</p>}
      {part === 'out' && <OutList strip={strip} busy={busy} act={act} />}
      {part === 'marks' && <MarksList client={client} district={district} schoolYear={schoolYear} classId={classId} students={students} />}
      {part === 'history' && <HistoryList client={client} classId={classId} />}
      {part === 'settings' && allowed && <ClassSettings client={client} classStates={classStates} allowed={allowed} classes={classes} nameOfClass={nameOfClass} serverNow={serverNow} refresh={refresh} />}
    </Modal>
  );
}

function OutList({ strip, busy, act }) {
  if (!strip.out.length) return <p style={{ margin: 0 }}>Nobody is out.</p>;
  return (
    <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
      {strip.out.map((entry, index) => (
        <li key={entry.id} data-restroom-pass-out-row style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: '8px 0', borderBottom: '1px solid var(--mm-border, #dadce0)' }}>
          <span style={{ flex: '1 1 160px', fontWeight: 700 }}>
            {entry.name ?? `Student ${index + 1}`} · <span style={{ fontVariantNumeric: 'tabular-nums' }}>{entry.clock}</span>
            {entry.emergency ? ' · Emergency' : ''}{entry.backClaimed ? ' · says they are back' : ''}
          </span>
          {entry.backClaimed ? (
            <>
              <button type="button" style={button('primary')} disabled={busy} data-restroom-pass-action="clear" onClick={() => act({ action: 'clear', classId: entry.classId, requestId: entry.id })}>Clear</button>
              <button type="button" style={button()} disabled={busy} data-restroom-pass-action="notBackYet" onClick={() => act({ action: 'notBackYet', classId: entry.classId, requestId: entry.id })}>Not back yet</button>
            </>
          ) : (
            <button type="button" style={button('primary')} disabled={busy} data-restroom-pass-action="back" onClick={() => act({ action: 'back', classId: entry.classId, requestId: entry.id })}>Back</button>
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * The "no limits apply" mark (design 4.2): the teacher's, per student, per class. Nothing the student sees changes.
 * A mark confirmed for an earlier school year than the server's (`schoolYear`, T4) asks "Still applies?": it stays in
 * force until the teacher removes it (design 8.2, N12); "Yes, still applies" confirms it for this year.
 */
function MarksList({ client, district, schoolYear = null, classId, students }) {
  const [marks, setMarks] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  useEffect(() => (classId ? client.watchMarks(classId, district, setMarks, () => setProblem('The marks could not load.')) : undefined), [client, classId, district]);
  const marked = new Set((marks || []).map((mark) => mark.studentId));
  // A mark confirmed for an earlier school year than the server's: "Still applies?" (never guessed without the year).
  const toConfirm = new Set((marks || []).filter((mark) => schoolYear && mark.confirmedForYear !== schoolYear).map((mark) => mark.studentId));
  const roster = students.filter((student) => student.classId === classId)
    .map((student) => ({ id: studentIdOf(student), name: shortName(studentNameParts(student)) }))
    .sort((left, right) => left.name.localeCompare(right.name));
  const change = async (studentId, action) => {
    setBusy(true);
    setProblem('');
    try {
      await client.setStudentStatus({ classId, studentId, action });
    } catch (error) {
      setProblem(error?.message || 'That did not go through. Try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <p style={{ margin: '0 0 10px' }}>A student marked "no limits apply" goes at once and is never counted. Nothing the student sees is different.</p>
      {problem && <p role="alert" style={{ margin: '0 0 10px', fontWeight: 700 }}>{problem}</p>}
      {marks === null ? <p style={{ margin: 0 }}>Loading…</p> : (
        <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
          {roster.map((student) => (
            <li key={student.id} data-restroom-pass-mark-row={toConfirm.has(student.id) ? 'stillApplies' : marked.has(student.id) ? 'marked' : 'plain'} style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', minHeight: 44 }}>
              <span style={{ flex: '1 1 160px' }}>{student.name}{marked.has(student.id) ? ' · no limits apply' : ''}{toConfirm.has(student.id) ? ' · Still applies?' : ''}</span>
              {toConfirm.has(student.id) && (
                <button type="button" style={button('primary')} disabled={busy} data-restroom-pass-action="confirmMark" onClick={() => change(student.id, 'confirmMark')}>Yes, still applies</button>
              )}
              <button type="button" style={button(marked.has(student.id) ? 'plain' : 'primary')} disabled={busy} data-restroom-pass-action={marked.has(student.id) ? 'unmark' : 'mark'}
                onClick={() => change(student.id, marked.has(student.id) ? 'unmark' : 'mark')}>
                {marked.has(student.id) ? 'Remove the mark' : 'No limits apply'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** This class's passes this school year, taken under this teacher (listClassRestroomPasses). */
function HistoryList({ client, classId }) {
  const [passes, setPasses] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    setPasses(null);
    setFailed(false);
    if (classId) client.classHistory(classId).then((answer) => { if (live) setPasses(Array.isArray(answer?.passes) ? answer.passes : []); }).catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [client, classId]);
  if (failed) return <p style={{ margin: 0 }}>The history could not load. Try again later.</p>;
  if (!passes) return <p style={{ margin: 0 }}>Loading…</p>;
  if (!passes.length) return <p style={{ margin: 0 }}>No passes in this class this school year.</p>;
  const cell = { padding: '6px', borderBottom: '1px solid var(--mm-border, #dadce0)', textAlign: 'left', fontSize: 'calc(14 * var(--mm-px))' };
  return (
    <div role="region" aria-label="Passes this school year, scrolls sideways" tabIndex={0} style={{ overflowX: 'auto' }}>
      <table aria-label="Passes this school year" style={{ width: '100%', borderCollapse: 'collapse' }} data-restroom-pass-history>
        <thead><tr>{['Student', 'Date', 'Period', 'Time out', 'Type'].map((label) => <th key={label} scope="col" style={{ ...cell, fontWeight: 900 }}>{label}</th>)}</tr></thead>
        <tbody>
          {passes.map((pass, index) => (
            <tr key={`${pass.start ?? pass.date}-${index}`}>
              <td style={cell}>{pass.studentName || 'A student'}</td>
              <td style={cell}>{pass.date}</td>
              <td style={cell}>{pass.period}</td>
              <td style={cell}>{Number.isFinite(pass.minutes) ? `${pass.minutes} min` : 'Still open'}</td>
              <td style={cell}>{pass.kind === 'emergency' ? 'Emergency' : pass.kind === 'teacherGiven' ? 'Given' : 'Pass'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const field = { display: 'grid', gap: 4, fontWeight: 700 };
const select = { minHeight: 44, fontSize: 'calc(16 * var(--mm-px))' };
const check = { display: 'flex', alignItems: 'center', gap: 8, minHeight: 44 };
const box = { width: 22, height: 22, flex: '0 0 auto' };
const minutes = (count) => `${count} minute${count === 1 ? '' : 's'}`;

/**
 * The class settings (T1 and T2): one of the teacher's own classes at a time, from the answer's `classStates` and
 * `allowed` only. Saved through saveRestroomPassClassPolicy (step 2), which checks them again; a refusal is shown in
 * the server's own words. Nothing is kept in the browser: after a save the teacher's answer is asked again.
 */
function ClassSettings({ client, classStates, allowed, classes, nameOfClass, serverNow, refresh }) {
  const [classId, setClassId] = useState(() => (classStates.find((state) => state.mayTurnOn) || classStates[0])?.classId || '');
  const [notice, setNotice] = useState('');
  const state = classStates.find((entry) => entry.classId === classId) || classStates[0];
  if (!state) return <p style={{ margin: 0 }}>None of your classes can use the restroom pass.</p>;
  const classRecord = classes.find((entry) => classIdOf(entry) === state.classId);
  return (
    <div data-restroom-pass-settings>
      {classStates.length > 1 && (
        <label style={{ ...field, margin: '0 0 12px' }}>
          Class
          <select value={state.classId} onChange={(event) => { setClassId(event.target.value); setNotice(''); }} style={select} data-restroom-pass-settings-class>
            {classStates.map((entry) => <option key={entry.classId} value={entry.classId}>{`${nameOfClass(entry.classId)}${entry.enabled ? ' (on)' : ''}`}</option>)}
          </select>
        </label>
      )}
      {notice && <p role="status" style={{ margin: '0 0 10px', fontWeight: 700 }} data-restroom-pass-settings-saved>{notice}</p>}
      <ClassSettingsForm key={`${state.classId}:${JSON.stringify(state.policy)}`} client={client} state={state} allowed={allowed} period={classRecord?.period ?? ''}
        serverNow={serverNow} onSaved={async (words) => { await refresh().catch(() => {}); setNotice(words); }} onChange={() => setNotice('')} />
    </div>
  );
}

function ClassSettingsForm({ client, state, allowed, period, serverNow, onSaved, onChange }) {
  const form = classSettingsForm({ state, allowed, period });
  const dateKey = localDateKey(serverNow());
  const [draft, setDraft] = useState(() => ({ ...state.policy }));
  const [todayChoice, setTodayChoice] = useState(() => todayChoiceOf(state.policy.today, { dateKey, period }));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const set = (key, value) => { setDraft((current) => ({ ...current, [key]: value })); setProblem(''); onChange(); };
  const rules = [
    allowed.noPassStartMinutes ? `no passes in the first ${minutes(allowed.noPassStartMinutes)} of class` : '',
    allowed.noPassEndMinutes ? `no passes in the last ${minutes(allowed.noPassEndMinutes)}` : '',
    allowed.noPassPeriods.length ? `no passes in ${allowed.noPassPeriods.join(', ')}` : '',
  ].filter(Boolean);
  const save = async () => {
    setBusy(true);
    setProblem('');
    try {
      const policy = policyFromForm({ draft, form, stored: state.policy.today, todayChoice, dateKey, period, nowMs: serverNow() });
      await client.saveClassPolicy(state.classId, policy);
      await onSaved(policy.enabled ? 'Saved. The restroom pass is on for this class.' : 'Saved. The restroom pass is off for this class.');
    } catch (error) {
      setProblem(error?.message || 'That did not go through. Try again.');
    } finally {
      setBusy(false);
    }
  };
  if (!form.mayTurnOn) {
    return (
      <div data-restroom-pass-settings-form="closed">
        <label style={{ ...check, opacity: 0.6 }}>
          <input type="checkbox" checked={false} disabled aria-describedby="mm-restroom-pass-settings-why" style={box} />
          Restroom pass on for this class
        </label>
        <p id="mm-restroom-pass-settings-why" style={{ margin: 0 }} data-restroom-pass-settings-why>{form.why}</p>
      </div>
    );
  }
  const numbers = (key, label, list, words = String) => (
    <label style={field}>
      {label}
      <select value={String(draft[key])} disabled={busy} onChange={(event) => set(key, Number(event.target.value))} style={select} data-restroom-pass-setting={key}>
        {list.map((value) => <option key={value} value={String(value)}>{words(value)}</option>)}
      </select>
    </label>
  );
  return (
    <div data-restroom-pass-settings-form="open" style={{ display: 'grid', gap: 12 }}>
      {form.why && <p style={{ margin: 0, fontWeight: 700 }} data-restroom-pass-settings-why>{form.why}</p>}
      <label style={{ ...check, fontWeight: 800 }}>
        <input type="checkbox" checked={draft.enabled === true} disabled={busy} onChange={(event) => set('enabled', event.target.checked)} style={box} data-restroom-pass-setting="enabled" />
        Restroom pass on for this class
      </label>
      {form.tiers && (
        <label style={check}>
          <input type="checkbox" checked={draft.passTiers === true} disabled={busy} onChange={(event) => set('passTiers', event.target.checked)} style={box} data-restroom-pass-setting="passTiers" />
          Use passes (tiers) instead of a weekly limit
        </label>
      )}
      {form.weeklyLimits && !(form.tiers && draft.passTiers === true) && (
        <label style={field}>
          Weekly limit
          <select value={draft.weeklyLimit === null ? '' : String(draft.weeklyLimit)} disabled={busy} onChange={(event) => set('weeklyLimit', event.target.value === '' ? null : Number(event.target.value))} style={select} data-restroom-pass-setting="weeklyLimit">
            <option value="">No weekly limit</option>
            {form.weeklyLimits.map((value) => <option key={value} value={String(value)}>{`${value} a week`}</option>)}
          </select>
        </label>
      )}
      {numbers('maxOutAtOnce', 'How many out at once', form.maxOut)}
      {numbers('reminderMinutes', 'Remind me after', form.reminder, minutes)}
      {numbers('longAbsenceMinutes', 'A long absence after', form.longAbsence, minutes)}
      <label style={check}>
        <input type="checkbox" checked={draft.nudgeWaiting === true} disabled={busy} onChange={(event) => set('nudgeWaiting', event.target.checked)} style={box} data-restroom-pass-setting="nudgeWaiting" />
        After 3 minutes, tell the first in line I may not have seen their request
      </label>
      {form.today && (
        <fieldset style={{ margin: 0, padding: '8px 12px 4px', border: '1px solid var(--mm-border, #dadce0)', borderRadius: 10 }} data-restroom-pass-setting="today">
          <legend style={{ fontWeight: 700, padding: '0 4px' }}>{`Today, ${period}`}</legend>
          {[['usual', 'As usual'], ['closed', 'Closed today'], ['openNow', 'Open now, for the rest of the period']].map(([value, label]) => (
            <label key={value} style={check}>
              <input type="radio" name={`mm-restroom-pass-today-${state.classId}`} value={value} checked={todayChoice === value} disabled={busy}
                onChange={() => { setTodayChoice(value); setProblem(''); onChange(); }} style={box} />
              {label}
            </label>
          ))}
        </fieldset>
      )}
      {rules.length > 0 && <p style={{ margin: 0, color: 'var(--mm-text-muted, #5f6368)' }} data-restroom-pass-settings-rules>{`Your district's rule: ${rules.join('; ')}.`}</p>}
      {problem && <p role="alert" style={{ margin: 0, fontWeight: 700 }} data-restroom-pass-problem>{problem}</p>}
      <p style={{ margin: 0 }}>
        <button type="button" style={button('primary')} disabled={busy} data-restroom-pass-action="saveSettings" onClick={save}>Save</button>
      </p>
    </div>
  );
}
