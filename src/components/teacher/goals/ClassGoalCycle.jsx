import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PLAN_WHEN_WORDS, PLAN_WILL_WORDS, RECORD_HEADINGS, cycleRecord, figureSentence, goalSentence, recordAsText, recordDay } from '../../../../functions/shared/goalCycleRecord.mjs';
import {
  CLOSE_HELP, INCLUDE_CHOICES, NOTE_IS_YOURS, NO_CYCLE_RUNNING, RECORD_NOT_SAVED, START_HELP, conferenceRequest, cycleHeading, recordFileName, settingChanges,
  settingValueWords, settingsSummary, studentRow, toggledSet, totalsLines,
} from './goalCycleModel.js';
import * as liveCycles from './goalCycleService.js';

// ONE CLASS'S GOAL CYCLE, FOR ITS OWN TEACHER: start a cycle in one press, change its settings, see every student's
// goal and how it stands, record a conference with a student, and print or save a record of the process.
//
// Drawn inside the Goals page (GoalEvidencePage.jsx) in place of the earlier report, only in a build with goal cycles
// on (globalThis.__GOAL_CYCLES__, vite.config.js). The server answers the class's teacher of record and nobody else.
//
// THE RECORD is built here from what the server sent this teacher and is stored nowhere: not the notes typed on it,
// not the choice of students, not that a copy was made. The students choice starts at No and goes back to No after
// each print or save. The printed copy is its own element beside the app, as on the earlier Goals page.

const CARD = { boxSizing: 'border-box', minWidth: 0, padding: 16, marginTop: 14, border: '1px solid var(--mm-border-soft)', borderRadius: 12, background: 'var(--mm-surface)' };
const TEXT = { margin: '0 0 8px', color: 'var(--mm-text)', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.55, overflowWrap: 'anywhere' };
const MUTED = { ...TEXT, color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' };
const H3 = { margin: '0 0 10px', color: 'var(--mm-text-strong)', fontSize: 'calc(17 * var(--mm-px))' };
const LABEL = { ...MUTED, margin: 0, fontWeight: 850 };
const BUTTON = { minHeight: 44, minWidth: 44, padding: '10px 16px', border: '1px solid var(--mm-tint-border)', borderRadius: 10, background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 850, cursor: 'pointer' };
const button = (disabled) => (disabled ? { ...BUTTON, color: 'var(--mm-text-muted)', border: '1px dashed var(--mm-tint-border)', cursor: 'default' } : BUTTON);
const FIELD = { boxSizing: 'border-box', minHeight: 44, maxWidth: '100%', padding: '8px 10px', border: '1px solid var(--mm-border)', borderRadius: 8, background: 'var(--mm-surface)', color: 'var(--mm-text)', font: 'inherit' };
const ROW = { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 10 };
const CELL = { padding: '9px 10px', textAlign: 'left', verticalAlign: 'top', borderTop: '1px solid var(--mm-border-soft)', fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text)' };
const FIELDSET = { margin: '0 0 14px', padding: 0, border: 0, minWidth: 0 };
const LEGEND = { padding: 0, marginBottom: 4, fontWeight: 850, color: 'var(--mm-text-strong)', fontSize: 'calc(14 * var(--mm-px))' };
const OPTION = { ...TEXT, display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, margin: 0, padding: '0 14px 0 0', cursor: 'pointer' };
const BOX = { width: 20, height: 20, margin: 0, flex: '0 0 auto' };
const PROBLEM = { ...CARD, background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)' };

// Paper is dark on white whatever the theme: the dark theme's colours are for the screen only (tokens.css).
const COPY_STYLE = `
.goal-cycle-copy { display: none; }
@media print {
  body:has(> .goal-cycle-copy) > :not(.goal-cycle-copy) { display: none !important; }
  body > .goal-cycle-copy { display: block !important; font-size: 11pt; line-height: 1.45; }
  .goal-cycle-copy, .goal-cycle-copy * { color: var(--mm-text-strong) !important; background: var(--mm-surface) !important; visibility: visible !important; }
  .goal-cycle-copy h1 { font-size: 17pt; margin: 0 0 4pt; letter-spacing: normal; }
  .goal-cycle-copy h2 { font-size: 12.5pt; margin: 12pt 0 3pt; break-after: avoid; }
  .goal-cycle-copy h3 { font-size: 11pt; margin: 8pt 0 2pt; break-after: avoid; }
  .goal-cycle-copy p, .goal-cycle-copy li { margin: 0 0 3pt; overflow-wrap: anywhere; }
  .goal-cycle-copy section { break-inside: avoid; }
  .goal-cycle-copy .goal-cycle-notes { white-space: pre-wrap; }
}`;

const refusedWords = (error, fallback) => (/failed-precondition|permission-denied|invalid-argument|not-found/.test(error?.code || '') && error?.message ? error.message : fallback);

function Lines({ heading, lines }) {
  if (!lines.length) return null;
  return <section><h2>{heading}</h2><ul>{lines.map((line, index) => <li key={`${index} ${line}`}>{line}</li>)}</ul></section>;
}

function Copy({ page }) {
  return (
    <div className="goal-cycle-copy" aria-hidden="true">
      <style>{COPY_STYLE}</style>
      <h1>{page.title}</h1>
      <p>{page.dates}</p>
      <p>{page.notARating}</p>
      {page.withoutNumbers && <p>{page.withoutNumbers}</p>}
      <Lines heading={RECORD_HEADINGS.process} lines={page.process} />
      <Lines heading={RECORD_HEADINGS.outcomes} lines={page.outcomes} />
      {page.lookBacks.length > 0 && (
        <section>
          <h2>{RECORD_HEADINGS.lookBacks}</h2>
          {page.lookBacks.map((entry) => (
            <div key={entry.question}><h3>{entry.question}</h3><ul>{[...entry.lines, ...(entry.other ? [entry.other] : [])].map((line) => <li key={line}>{line}</li>)}</ul></div>
          ))}
        </section>
      )}
      {page.timeline.length > 0 && (
        <section>
          <h2>{RECORD_HEADINGS.timeline}</h2>
          <p>{page.inOrder}</p>
          <ul>{page.timeline.map((entry) => <li key={entry.day}>{entry.day}: {entry.text}</li>)}</ul>
        </section>
      )}
      {page.students.length > 0 && (
        <section>
          <h2>{RECORD_HEADINGS.students}</h2>
          {page.students.map((student, index) => (
            <div key={index}>
              <h3>{student.name}</h3>
              {student.goals.map((goal, place) => (
                <ul key={place}>
                  <li>Goal: {goal.goal}. Set {goal.setOn}. {goal.result}.</li>
                  {goal.figure && <li>{goal.figure}</li>}
                  {goal.conferences.map((line) => <li key={line}>Conference, {line}</li>)}
                  {goal.lookBack && <li>Looking back, {goal.lookBack}</li>}
                </ul>
              ))}
            </div>
          ))}
        </section>
      )}
      <Lines heading={RECORD_HEADINGS.sources} lines={page.sources} />
      {page.notes && <section><h2>{RECORD_HEADINGS.notes}</h2><p className="goal-cycle-notes">{page.notes}</p></section>}
      <p>{page.evidence}</p>
    </div>
  );
}

/** One thing that is on or off, as a button a finger can hit: pressed is said to a screen reader and shown by a tick, not by colour alone. */
function OnOff({ on, onPress, children }) {
  return (
    <button type="button" aria-pressed={on} onClick={onPress} style={{ ...BUTTON, margin: '0 10px 8px 0', textAlign: 'left', fontWeight: on ? 850 : 500, border: on ? '2px solid var(--mm-primary-text)' : '1px solid var(--mm-border)', color: 'var(--mm-text)' }}>
      <span aria-hidden="true" style={{ display: 'inline-block', width: '1.3em' }}>{on ? '✓' : ''}</span>{children}
    </button>
  );
}

function SettingsForm({ settingsList, draft, onChange, disabled }) {
  return settingsList.map((setting) => (
    <fieldset key={setting.key} style={FIELDSET} disabled={disabled} data-cycle-setting={setting.key}>
      <legend style={LEGEND}>{setting.label}</legend>
      <p style={MUTED}>{setting.help}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
        {setting.type === 'set'
          ? setting.values.map((value) => (
            <OnOff key={String(value)} on={(draft[setting.key] || []).includes(value)} onPress={() => onChange(setting.key, toggledSet(setting, draft[setting.key], value))}>{settingValueWords(setting, value)}</OnOff>
          ))
          : (setting.type === 'yesNo' ? [true, false] : setting.values).map((value) => (
            <label key={String(value)} style={OPTION}>
              <input type="radio" name={`cycle-setting-${setting.key}`} checked={draft[setting.key] === value} onChange={() => onChange(setting.key, value)} style={BOX} />
              {settingValueWords(setting, value)}
            </label>
          ))}
      </div>
    </fieldset>
  ));
}

function ConferenceForm({ student, choices, notesOn, saving, onSave, onCancel }) {
  const [form, setForm] = useState({ agreed: null, when: null, will: null, note: '' });
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus?.(); }, []);
  const goal = student.goals[student.goals.length - 1];
  const request = conferenceRequest(form, { notesOn });
  const set = (part) => setForm((current) => ({ ...current, ...part }));
  return (
    <div style={CARD} data-cycle-conference={student.studentId}>
      <h3 ref={heading} tabIndex={-1} style={H3}>Conference with {student.name || 'this student'}</h3>
      <p style={TEXT}><strong>{goalSentence(goal)}</strong>. {figureSentence(goal.figure)}</p>
      {goal.figure?.source && <p style={MUTED}>{goal.figure.source}</p>}
      <fieldset style={FIELDSET} disabled={saving}>
        <legend style={LEGEND}>What did you and the student agree?</legend>
        {choices.agreed.map(({ value, label }) => (
          <label key={value} style={OPTION}><input type="radio" name="cycle-conference-agreed" checked={form.agreed === value} onChange={() => set({ agreed: value })} style={BOX} />{label}</label>
        ))}
      </fieldset>
      {form.agreed === 'changePlan' && (
        <>
          <fieldset style={FIELDSET} disabled={saving}>
            <legend style={LEGEND}>The new plan: when I…</legend>
            {choices.planWhen.map((when) => <label key={when} style={OPTION}><input type="radio" name="cycle-conference-when" checked={form.when === when} onChange={() => set({ when })} style={BOX} />{PLAN_WHEN_WORDS[when] || when}</label>)}
          </fieldset>
          <fieldset style={FIELDSET} disabled={saving}>
            <legend style={LEGEND}>I will…</legend>
            {choices.planWill.map((will) => <label key={will} style={OPTION}><input type="radio" name="cycle-conference-will" checked={form.will === will} onChange={() => set({ will })} style={BOX} />{PLAN_WILL_WORDS[will] || will}</label>)}
          </fieldset>
        </>
      )}
      {notesOn && (
        <>
          <label style={{ ...LABEL, display: 'block' }}>
            My note (you can leave this empty)
            <textarea aria-describedby="cycle-conference-note-help" value={form.note} maxLength={choices.noteMax} disabled={saving} onChange={(event) => set({ note: event.target.value })} rows={2} style={{ ...FIELD, display: 'block', width: '100%', marginTop: 6 }} />
          </label>
          <p id="cycle-conference-note-help" style={{ ...MUTED, marginTop: 6 }}>{NOTE_IS_YOURS} At most {choices.noteMax} characters.</p>
        </>
      )}
      <div style={ROW}>
        <button type="button" onClick={() => onSave(student.studentId, request)} disabled={saving || !request} style={button(saving || !request)}>{saving ? 'Saving…' : 'Save the conference'}</button>
        <button type="button" onClick={onCancel} disabled={saving} style={button(saving)}>Cancel</button>
      </div>
    </div>
  );
}

export default function ClassGoalCycle({ classId, classLabel, cycles = liveCycles }) {
  const [asked, setAsked] = useState({ cycleId: null, attempt: 0 });
  const [state, setState] = useState({ status: 'loading' });
  const [draft, setDraft] = useState(null);
  const [closing, setClosing] = useState(false);
  const [conferWith, setConferWith] = useState(null);
  const [working, setWorking] = useState(false);
  const [problem, setProblem] = useState(null);
  const [said, setSaid] = useState(null);
  const [include, setInclude] = useState('no');
  const [withNotes, setWithNotes] = useState(false);
  const [notes, setNotes] = useState('');
  const busy = useRef(false);
  const gone = useRef(false);
  const top = useRef(null);
  const moved = useRef(false);

  useEffect(() => {
    gone.current = false;
    return () => { gone.current = true; };
  }, []);

  useEffect(() => {
    let left = false;
    setState((current) => (current.status === 'ready' ? { ...current, refreshing: true } : { status: 'loading' }));
    Promise.all([cycles.fetchClassCycle(classId), cycles.fetchClassProgress({ classId, cycleId: asked.cycleId })]).then(
      ([view, progress]) => { if (!left) setState({ status: 'ready', view, progress }); },
      (error) => {
        console.warn('The goal cycle could not load:', error);
        if (!left) setState({ status: 'failed', message: refusedWords(error, 'The goal cycle of this class could not be loaded. Check your connection and try again.') });
      },
    );
    return () => { left = true; };
  }, [cycles, classId, asked]);

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    top.current?.focus?.();
  });

  const ready = state.status === 'ready';
  const view = ready ? state.view : null;
  const progress = ready ? state.progress : null;
  const running = view?.cycle || null;
  const shown = progress?.cycle || null;
  const showingRunning = Boolean(running && shown && running.id === shown.id);
  const page = useMemo(() => (progress ? cycleRecord(progress, { classLabel, include, withNotes, notes }) : null), [progress, classLabel, include, withNotes, notes]);
  const title = page?.title || null;

  // The browser takes the page's title for the paper's heading and the PDF's file name.
  useEffect(() => {
    if (!title) return undefined;
    let before = null;
    const start = () => { if (before === null) before = document.title; document.title = title; };
    const end = () => { if (before !== null) document.title = before; before = null; setInclude('no'); setWithNotes(false); };
    window.addEventListener('beforeprint', start);
    window.addEventListener('afterprint', end);
    return () => {
      window.removeEventListener('beforeprint', start);
      window.removeEventListener('afterprint', end);
      if (before !== null) document.title = before;
    };
  }, [title]);

  /** One call, then both reads again, so the screen is the server's. */
  const send = async (call, { fallback, done }) => {
    if (busy.current) return;
    busy.current = true;
    setWorking(true);
    setProblem(null);
    setSaid(null);
    try {
      await call();
      if (gone.current) return;
      setSaid(done);
      setDraft(null);
      setClosing(false);
      setConferWith(null);
      moved.current = true;
      setAsked((current) => ({ cycleId: null, attempt: current.attempt + 1 }));
    } catch (error) {
      console.warn(fallback, error);
      if (!gone.current) setProblem(refusedWords(error, fallback));
    } finally {
      busy.current = false;
      if (!gone.current) setWorking(false);
    }
  };
  const start = (changes = null) => send(() => cycles.saveClassCycle({ classId, action: 'start', changes }), { fallback: 'The cycle could not be started.', done: 'The goal cycle has started. Students can set a goal now.' });
  const saveSettings = () => {
    const changes = settingChanges(view.settingsList, running ? running.settings : view.nextSettings, draft);
    if (!running) return start(changes.length ? changes : null);
    if (!changes.length) { setDraft(null); return undefined; }
    return send(() => cycles.saveClassCycle({ classId, action: 'change', changes }), { fallback: 'The settings could not be saved.', done: 'The settings are saved.' });
  };
  const close = () => send(() => cycles.saveClassCycle({ classId, action: 'close' }), { fallback: 'The cycle could not be closed.', done: 'The goal cycle is closed.' });
  const confer = (studentId, request) => send(() => cycles.conferOnGoal({ classId, studentId, ...request }), { fallback: 'The conference could not be saved.', done: 'The conference is saved.' });

  const saveText = () => {
    const link = document.createElement('a');
    const url = URL.createObjectURL(new Blob([recordAsText(page)], { type: 'text/plain;charset=utf-8' }));
    link.href = url;
    link.download = recordFileName(page.title);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setInclude('no');
    setWithNotes(false);
  };

  if (state.status === 'loading') return <p role="status" style={{ ...MUTED, marginTop: 14 }}>Loading the goal cycle of {classLabel}…</p>;
  if (state.status === 'failed') {
    return (
      <div role="alert" style={PROBLEM}>
        <p style={{ ...TEXT, color: 'inherit' }}>{state.message}</p>
        <button type="button" onClick={() => setAsked({ cycleId: null, attempt: asked.attempt + 1 })} style={BUTTON}>Try again</button>
      </div>
    );
  }

  const settings = running ? running.settings : view.nextSettings;
  const notesOn = shown?.settings?.conferenceNotes === true;
  const rows = progress.students.map(studentRow);
  const conferring = conferWith ? progress.students.find((student) => student.studentId === conferWith) : null;
  const withoutNumbers = include === 'no' ? page?.withoutNumbers : null;

  return (
    <div data-goal-cycle={classId}>
      <div ref={top} tabIndex={-1} role="status" aria-live="polite" style={{ outline: 'none' }}>{said && <p style={{ ...CARD, ...TEXT, background: 'var(--mm-surface-tint)' }}>{said}</p>}</div>
      {problem && <div role="alert" style={PROBLEM}><p style={{ ...TEXT, margin: 0, color: 'inherit' }}>{problem}</p></div>}

      <div style={CARD} data-cycle-card>
        <h3 style={H3}>The goal cycle</h3>
        {running ? <p style={TEXT}>{cycleHeading(running)}</p> : <><p style={TEXT}>{NO_CYCLE_RUNNING}</p><p style={MUTED}>{START_HELP}</p></>}
        {!draft && (
          <dl style={{ ...TEXT, margin: '0 0 6px' }} data-cycle-settings-summary>
            {settingsSummary(view.settingsList, settings).map((entry) => (
              <div key={entry.key} style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}><dt style={{ color: 'var(--mm-text-muted)' }}>{entry.label}:</dt><dd style={{ margin: 0, fontWeight: 850 }}>{entry.value}</dd></div>
            ))}
          </dl>
        )}
        {draft && <SettingsForm settingsList={view.settingsList} draft={draft} disabled={working} onChange={(key, value) => setDraft((current) => ({ ...current, [key]: value }))} />}
        {closing && <p style={TEXT}>{CLOSE_HELP}</p>}
        <div style={ROW}>
          {!running && !draft && <button type="button" onClick={() => start()} disabled={working} style={button(working)}>{working ? 'Starting…' : 'Start a goal cycle'}</button>}
          {!draft && !closing && <button type="button" onClick={() => setDraft({ ...settings })} disabled={working} style={button(working)}>{running ? 'Change settings' : 'Change settings first'}</button>}
          {draft && <button type="button" onClick={saveSettings} disabled={working} style={button(working)}>{working ? 'Saving…' : running ? 'Save settings' : 'Start with these settings'}</button>}
          {draft && <button type="button" onClick={() => setDraft(null)} disabled={working} style={button(working)}>Cancel</button>}
          {running && !draft && !closing && <button type="button" onClick={() => setClosing(true)} disabled={working} style={button(working)}>Close the cycle</button>}
          {closing && <button type="button" onClick={close} disabled={working} style={button(working)}>{working ? 'Closing…' : 'Close the cycle now'}</button>}
          {closing && <button type="button" onClick={() => setClosing(false)} disabled={working} style={button(working)}>Keep it running</button>}
        </div>
      </div>

      {view.past.length > 0 && (
        <label style={{ ...LABEL, display: 'block', marginTop: 14 }}>Show<br />
          <select value={asked.cycleId || ''} onChange={(event) => { setConferWith(null); setInclude('no'); setWithNotes(false); setAsked({ cycleId: event.target.value || null, attempt: asked.attempt + 1 }); }} style={FIELD}>
            <option value="">{running ? `Goal cycle ${running.number} (running)` : 'The last goal cycle'}</option>
            {view.past.filter((cycle) => running || cycle.id !== view.past[0].id).map((cycle) => <option key={cycle.id} value={cycle.id}>Goal cycle {cycle.number}: {recordDay(cycle.startsAt)}</option>)}
          </select>
        </label>
      )}

      {shown && (
        <div style={CARD} data-cycle-students>
          <h3 style={H3}>Students</h3>
          {!showingRunning && <p style={TEXT}>{cycleHeading(shown)}</p>}
          {totalsLines(progress).map((line) => <p key={line} style={{ ...TEXT, margin: 0 }}>{line}</p>)}
          {progress.incomplete && <p role="note" style={{ ...TEXT, color: 'var(--mm-warning-text)' }}>This cycle has more goals or conferences than this page reads, so some are missing here.</p>}
          {progress.goalsOfStudentsNotInClass > 0 && <p style={MUTED}>Not shown: goals of students who are no longer in this class.</p>}
          <div role="region" aria-label="Students' goals in this cycle" tabIndex={0} style={{ overflowX: 'auto', marginTop: 10 }}>
            <table aria-label="Students' goals in this cycle" style={{ width: '100%', minWidth: 760, borderCollapse: 'collapse' }}>
              <thead><tr>{['Student', 'Goal', 'So far', 'Result', 'Last conference', 'Looked back', 'Confer'].map((name) => <th key={name} scope="col" style={CELL}>{name}</th>)}</tr></thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.studentId} data-cycle-row={row.studentId}>
                    <th scope="row" style={{ ...CELL, fontWeight: 850 }}>{row.name}</th>
                    <td style={CELL}>{row.goal}{row.earlier && <><br /><span style={{ color: 'var(--mm-text-muted)' }}>{row.earlier}</span></>}</td>
                    <td style={CELL}>{row.figure}</td>
                    <td style={CELL}>{row.result}</td>
                    <td style={CELL}>{row.conferred}</td>
                    <td style={CELL}>{row.lookedBack}</td>
                    <td style={CELL}>
                      {showingRunning && row.mayConfer
                        ? <button type="button" aria-label={`Confer with ${row.name}`} onClick={() => { setProblem(null); setSaid(null); setConferWith(row.studentId); }} disabled={working} style={button(working)}>Confer</button>
                        : <span style={{ color: 'var(--mm-text-muted)' }}>{row.goal === 'No goal yet' ? 'No goal yet' : 'Goal ended'}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {conferring && <ConferenceForm key={conferring.studentId} student={conferring} choices={progress.conferring} notesOn={notesOn} saving={working} onSave={confer} onCancel={() => setConferWith(null)} />}

      {page && (
        <div style={CARD} data-cycle-record>
          <h3 style={H3}>A record to print or save</h3>
          <p style={MUTED}>The process and where the goals stand, in plain words. It is yours: nobody else is sent it.</p>
          <label style={{ ...LABEL, display: 'block' }}>
            My notes for this copy
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} maxLength={2000} style={{ ...FIELD, display: 'block', width: '100%', marginTop: 6 }} />
          </label>
          <p style={{ ...MUTED, marginTop: 6 }}>{RECORD_NOT_SAVED}</p>
          <fieldset style={{ ...FIELDSET, marginBottom: 6 }}>
            <legend style={{ ...LABEL, padding: 0 }}>Include students</legend>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center' }}>
              {INCLUDE_CHOICES.map(([value, words]) => (
                <label key={value} style={OPTION}><input type="radio" name="cycle-record-students" checked={include === value} onChange={() => { setInclude(value); if (value === 'no') setWithNotes(false); }} style={BOX} />{words}</label>
              ))}
              {/* Said before the print, not found out after it. */}
              <span role="status" data-cycle-record-without-numbers style={{ ...TEXT, margin: 0 }}>{withoutNumbers}</span>
            </div>
          </fieldset>
          {include !== 'no' && notesOn && (
            <OnOff on={withNotes} onPress={() => setWithNotes((current) => !current)}>Include my conference notes</OnOff>
          )}
          <div style={ROW}>
            <button type="button" onClick={() => window.print()} style={BUTTON}>Print or save as PDF</button>
            <button type="button" onClick={saveText} style={BUTTON}>Save as text</button>
          </div>
        </div>
      )}
      {page && createPortal(<Copy page={page} />, document.body)}
    </div>
  );
}
