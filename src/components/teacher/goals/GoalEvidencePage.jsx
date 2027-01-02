import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  INCLUDE_CHOICES, IN_ORDER, NOT_A_RATING, PAGE_NOTES, classWords, copyWithoutNumbers, countsLine, datesLine, limitLines, printedCopy, skillEntry, studentRow, totalLines,
} from '../../../platform/teacher/goalEvidenceModel.js';
import { fetchGoalEvidence } from '../../../services/goalEvidenceService.js';
import ClassGoalCycle from './ClassGoalCycle.jsx';

// GOALS: one class's goals, for its own teacher (docs/plans/2026-12-22-teacher-goal-evidence-page.md on
// claude/lane-goal-setting-build; the owner's Q140). Reached from the Standards dashboard, only in a build with student
// goals on. It reads one report and stores nothing: not the notes, the choice of students, or that a copy was made.
//
// THE PRINTED COPY is its own element beside the app (portalled to the body), drawn from printedCopy(): while this page
// shows a report, any print, the button's or the browser's own, prints that element and nothing else. The students
// choice starts at No and goes back to No after each print.

const CARD = { boxSizing: 'border-box', minWidth: 0, padding: 16, marginTop: 14, border: '1px solid var(--mm-border-soft)', borderRadius: 12, background: 'var(--mm-surface)' };
const TEXT = { margin: '0 0 8px', color: 'var(--mm-text)', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.55, overflowWrap: 'anywhere' };
const MUTED = { ...TEXT, color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' };
const H3 = { margin: '0 0 10px', color: 'var(--mm-text-strong)', fontSize: 'calc(17 * var(--mm-px))' };
const LABEL = { ...MUTED, margin: 0, fontWeight: 850 };
const BUTTON = { minHeight: 44, minWidth: 44, padding: '10px 16px', border: '1px solid var(--mm-tint-border)', borderRadius: 10, background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 850, cursor: 'pointer' };
const FIELD = { boxSizing: 'border-box', minHeight: 44, maxWidth: '100%', padding: '8px 10px', border: '1px solid var(--mm-border)', borderRadius: 8, background: 'var(--mm-surface)', color: 'var(--mm-text)', font: 'inherit' };
const ROW = { display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' };
const CELL = { padding: '9px 10px', textAlign: 'left', verticalAlign: 'top', borderTop: '1px solid var(--mm-border-soft)' };

// Paper is dark on white whatever the theme: the dark theme's colours are for the screen only (tokens.css).
const COPY_STYLE = `
.goal-evidence-copy { display: none; }
@media print {
  body:has(> .goal-evidence-copy) > :not(.goal-evidence-copy) { display: none !important; }
  body > .goal-evidence-copy { display: block !important; font-size: 11pt; line-height: 1.45; }
  .goal-evidence-copy, .goal-evidence-copy * { color: var(--mm-text-strong) !important; background: var(--mm-surface) !important; visibility: visible !important; }
  .goal-evidence-copy h1 { font-size: 17pt; margin: 0 0 4pt; letter-spacing: normal; }
  .goal-evidence-copy h2 { font-size: 12.5pt; margin: 12pt 0 3pt; break-after: avoid; }
  .goal-evidence-copy p, .goal-evidence-copy li { margin: 0 0 3pt; overflow-wrap: anywhere; }
  .goal-evidence-copy section, .goal-evidence-copy tr { break-inside: avoid; }
  .goal-evidence-copy table { width: 100%; border-collapse: collapse; }
  .goal-evidence-copy th, .goal-evidence-copy td { padding: 3pt 6pt; border-top: 1px solid var(--mm-border-strong); text-align: left; vertical-align: top; }
  .goal-evidence-copy .goal-evidence-notes { white-space: pre-wrap; }
}`;

function Skill({ entry, Heading }) {
  return (
    <section style={{ marginBottom: 14 }}>
      <Heading>{entry.heading} ({entry.students})</Heading>
      <p><strong>Where they started:</strong> {entry.started}</p>
      <p><strong>Class work on this skill:</strong>{entry.classWork.length ? '' : ' Nothing recorded'}</p>
      {entry.classWork.length > 0 && <ul>{entry.classWork.map((line, index) => <li key={`${index} ${line}`}>{line}</li>)}</ul>}
      <p><strong>Where they are now:</strong> {entry.now}</p>
    </section>
  );
}

/** Rows of { who, skill, set, change, result }: they carry no student id, so neither does their place in the list. */
function Students({ rows, cell, label, minWidth }) {
  return (
    <table aria-label={label} style={{ width: '100%', minWidth, borderCollapse: 'collapse' }}>
      <thead><tr>{['Student', 'Skill', 'Level', 'Result', 'Set on'].map((name) => <th key={name} scope="col" style={cell}>{name}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => <tr key={index}>{[row.who, row.skill, row.change, row.result, row.set].map((value, column) => <td key={column} style={cell}>{value}</td>)}</tr>)}</tbody>
    </table>
  );
}

function Copy({ copy }) {
  return (
    <div className="goal-evidence-copy" aria-hidden="true">
      <style>{COPY_STYLE}</style>
      <h1>{copy.title}</h1>
      <p>{copy.dates}</p>
      <p>{copy.notARating}</p>
      {copy.counts && <p>{copy.counts}</p>}
      {copy.totals.length > 0 && <ul>{copy.totals.map((line) => <li key={line}>{line}</li>)}</ul>}
      {copy.skills.map((entry) => <Skill key={entry.standard} entry={entry} Heading="h2" />)}
      {copy.smallSkills && <p>{copy.smallSkills}</p>}
      {copy.inOrder && <p>{copy.inOrder}</p>}
      {copy.students.length > 0 && <><h2>Students</h2><Students rows={copy.students} /></>}
      {[...copy.limits, ...copy.pageNotes].map((line) => <p key={line}>{line}</p>)}
      {copy.notes && <><h2>My notes</h2><p className="goal-evidence-notes">{copy.notes}</p></>}
      <p>{copy.evidence}</p>
    </div>
  );
}

/** One class's report. Its own component, by class (`key`), so nothing of one class is ever shown, or printed, for another. */
function ClassGoals({ classId, classLabel, load }) {
  const [asked, setAsked] = useState({ from: null, to: null, attempt: 0 });
  const [state, setState] = useState({ status: 'loading' });
  const [dates, setDates] = useState({ from: '', to: '' });
  const [include, setInclude] = useState('no');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    let left = false;
    setState({ status: 'loading' });
    load({ classId, from: asked.from, to: asked.to }).then(
      (report) => {
        if (left) return;
        setState({ status: 'ready', report });
        setDates({ from: report.dates.from || '', to: report.dates.to || '' });
      },
      (error) => {
        console.warn('The goals report could not load:', error);
        if (!left) setState({ status: 'failed', refused: /failed-precondition|permission-denied|invalid-argument|not-found/.test(error?.code || ''), message: error?.message });
      },
    );
    return () => { left = true; };
  }, [load, classId, asked]);

  const report = state.status === 'ready' ? state.report : null;
  const copy = useMemo(() => (report ? printedCopy(report, { classLabel, include, notes }) : null), [report, classLabel, include, notes]);
  const title = copy?.title || null;

  // The browser takes the page's title for the paper's heading and the PDF's file name.
  useEffect(() => {
    if (!title) return undefined;
    let before = null;
    const start = () => { if (before === null) before = document.title; document.title = title; };
    const end = () => { if (before !== null) document.title = before; before = null; setInclude('no'); };
    window.addEventListener('beforeprint', start);
    window.addEventListener('afterprint', end);
    return () => {
      window.removeEventListener('beforeprint', start);
      window.removeEventListener('afterprint', end);
      if (before !== null) document.title = before;
    };
  }, [title]);

  if (state.status === 'loading') return <p role="status" style={{ ...MUTED, marginTop: 14 }}>Loading the goals of {classLabel}…</p>;
  if (state.status === 'failed') {
    return (
      <div role="alert" style={{ ...CARD, background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)' }}>
        <p style={{ ...TEXT, color: 'inherit' }}>{state.refused && state.message ? state.message : 'The goals of this class could not be loaded. Check your connection and try again.'}</p>
        {(!state.refused || asked.from || asked.to) && <button type="button" onClick={() => setAsked({ from: null, to: null, attempt: asked.attempt + 1 })} style={BUTTON}>Try again</button>}
      </div>
    );
  }

  const yearOf = report.dates.to;
  const limits = limitLines(report);
  return (
    <div data-goal-evidence={classId}>
      <div style={{ ...ROW, marginTop: 14 }}>
        <p style={{ ...TEXT, margin: 0, flex: '1 1 200px' }}><strong>Dates: {datesLine(report.dates)}</strong></p>
        <label style={LABEL}>From<br /><input type="date" value={dates.from} onChange={(event) => setDates({ ...dates, from: event.target.value })} style={FIELD} /></label>
        <label style={LABEL}>To<br /><input type="date" value={dates.to} onChange={(event) => setDates({ ...dates, to: event.target.value })} style={FIELD} /></label>
        <button type="button" onClick={() => { setInclude('no'); setAsked({ from: dates.from || null, to: dates.to || null, attempt: asked.attempt + 1 }); }} style={BUTTON}>Change dates</button>
      </div>

      {report.totals && (
        <div style={CARD}>
          <p style={TEXT}>{countsLine(report)}</p>
          <ul style={{ ...TEXT, margin: 0, paddingLeft: 20 }}>{totalLines(report.totals).map((line) => <li key={line}>{line}</li>)}</ul>
        </div>
      )}
      {limits.length > 0 && <div role="note" style={{ ...CARD, background: 'var(--mm-warning-bg)' }}>{limits.map((line) => <p key={line} style={{ ...TEXT, color: 'var(--mm-warning-text)' }}>{line}</p>)}</div>}

      {report.skills?.length > 0 && (
        <div style={{ ...CARD, ...TEXT, margin: '14px 0 0' }}>
          {report.skills.map((skill) => <Skill key={skill.standard} entry={skillEntry(skill, { yearOf })} Heading={SkillHeading} />)}
          <p style={{ ...MUTED, margin: 0 }}>{IN_ORDER}</p>
        </div>
      )}

      {report.students?.length > 0 && (
        <div style={CARD}>
          <h3 style={H3}>Students</h3>
          <p style={MUTED}>On this screen only, unless you choose to print them. A student with more than one goal in these dates has a row for each.</p>
          <div role="region" aria-label="Students' goals" tabIndex={0} style={{ overflowX: 'auto' }}>
            <Students label="Students' goals" minWidth={620} cell={{ ...CELL, fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text)' }} rows={report.students.map((row) => studentRow(row, { yearOf }))} />
          </div>
        </div>
      )}

      {report.totals && (
        <div style={CARD}>
          <h3 style={H3}>A copy to print or save</h3>
          <label style={{ ...LABEL, display: 'block' }}>
            My notes for this copy
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} maxLength={2000} style={{ ...FIELD, display: 'block', width: '100%', marginTop: 6 }} />
          </label>
          <p style={{ ...MUTED, marginTop: 6 }}>Not saved in MathMaster. Leave out students&apos; names if you will share this copy.</p>
          <fieldset style={{ margin: '0 0 12px', padding: 0, border: 0 }}>
            <legend style={{ ...LABEL, padding: 0 }}>Include students</legend>
            <div style={{ ...ROW, gap: 4 }}>
              {INCLUDE_CHOICES.map(([value, words]) => (
                <label key={value} style={{ ...TEXT, display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, margin: 0, padding: '0 12px 0 0', cursor: 'pointer' }}>
                  <input type="radio" name="goal-copy-students" checked={include === value} onChange={() => setInclude(value)} style={{ width: 20, height: 20, margin: 0 }} />{words}
                </label>
              ))}
              {/* Said before the print, not found out after it (the owner's Q206). */}
              <span role="status" data-goal-copy-without-numbers style={{ ...TEXT, margin: 0, alignSelf: 'center' }}>{include === 'no' ? copyWithoutNumbers(report) : null}</span>
            </div>
          </fieldset>
          <button type="button" onClick={() => window.print()} style={BUTTON}>Print or save as PDF</button>
        </div>
      )}
      <div style={{ marginTop: 14 }}>{PAGE_NOTES.map((line) => <p key={line} style={MUTED}>{line}</p>)}</div>
      {copy && createPortal(<Copy copy={copy} />, document.body)}
    </div>
  );
}
function SkillHeading({ children }) { return <h3 style={H3}>{children}</h3>; }

export default function GoalEvidencePage({ classes, startAt = null, onClose, load = fetchGoalEvidence }) {
  const [classId, setClassId] = useState(() => (classes.some((entry) => entry.classId === startAt) ? startAt : classes[0]?.classId));
  const chosen = classes.find((entry) => entry.classId === classId) || classes[0];
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus?.(); }, []);
  return (
    <div data-goal-evidence-page style={{ padding: 18, border: '1px solid var(--mm-border-soft)', borderRadius: 12, background: 'var(--mm-surface)', textAlign: 'left' }}>
      <button type="button" onClick={onClose} style={BUTTON}>Back to TEKS &amp; Mastery</button>
      <h2 ref={heading} tabIndex={-1} style={{ margin: '14px 0 6px' }}>Goals{chosen ? `: ${classWords(chosen)}` : ''}</h2>
      <p style={TEXT}>{NOT_A_RATING}</p>
      {classes.length > 1 && (
        <label style={LABEL}>Class<br />
          <select value={chosen.classId} onChange={(event) => setClassId(event.target.value)} style={FIELD}>
            {classes.map((entry) => <option key={entry.classId} value={entry.classId}>{classWords(entry)}</option>)}
          </select>
        </label>
      )}
      {!chosen && <p style={TEXT}>None of the classes on this screen is yours.</p>}
      {/* In a build with goal cycles on (globalThis.__GOAL_CYCLES__, vite.config.js) the class's cycle stands here; off
          (as shipped) it is in no built file and the report below is as it was. */}
      {chosen && (globalThis.__GOAL_CYCLES__
        ? <ClassGoalCycle key={chosen.classId} classId={chosen.classId} classLabel={classWords(chosen)} />
        : <ClassGoals key={chosen.classId} classId={chosen.classId} classLabel={classWords(chosen)} load={load} />)}
    </div>
  );
}
