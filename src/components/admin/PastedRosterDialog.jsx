import { useEffect, useMemo, useRef, useState } from 'react';
import { describeAuthError, teacherAdmin } from '../../auth/authService';
import { formatStudentLabel } from '../../platform/studentName';
import {
  PASTED_ROSTER_COLUMNS,
  PASTED_ROSTER_MAX_ROWS,
  UNKNOWN_OUTCOME_WORDING,
  parsePastedRoster,
  previewPastedRoster,
  rowState,
  rowsNotCreated,
  rowsNotCreatedCsv,
  rowsToPasteBack,
  sendPastedRoster,
  summarizePastedRoster,
} from '../../platform/admin/pastedRosterModel.js';
import Dialog from '../../ui/Dialog.jsx';

/*
 * "PASTE A LIST" — Sign-in Access, for whoever may use the single "Create
 * student account" form (today the root administrator only), and only while
 * PASTED_LIST_ROSTERING is on. Design:
 * docs/plans/2026-12-17-pasted-list-rostering-design.md.
 *
 * paste → preview → confirm → running → finished (or stopped). Nothing is
 * sent before Confirm. Each ready row is ONE call of the existing
 * createStudentAccount, through teacherAdmin.createStudentAccount with exactly
 * the fields the single form sends, one row at a time. A failed row never
 * stops the rest; nothing is retried. Closing while running stops further
 * sends, waits for the row in flight and says what was and was not sent.
 *
 * It shows what the single form shows for a created account (name and ID): the
 * server returns no PIN, password or token, and nothing here logs anything.
 *
 * Loaded lazily by SignInAccess.jsx, so it never costs the app's first load.
 */

const field = { display: 'block', fontWeight: 800, color: 'var(--mm-text)', fontSize: 'calc(13 * var(--mm-px))', marginTop: 12 };
const input = {
  display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 5, minHeight: 40, padding: '0 10px',
  border: '1px solid var(--mm-border)', borderRadius: 8, background: 'var(--mm-surface)', color: 'var(--mm-text)',
  fontSize: 'calc(15 * var(--mm-px))',
};
const button = {
  minHeight: 40, padding: '0 14px', border: '1px solid var(--mm-border)', borderRadius: 8,
  background: 'var(--mm-surface)', color: 'var(--mm-text)', fontWeight: 800, cursor: 'pointer',
};
const primary = { ...button, border: 0, background: 'var(--mm-primary)', color: 'var(--mm-on-primary)' };
const TONES = {
  error: { background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)' },
  warning: { background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)' },
  success: { background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)' },
};
const notice = (tone) => ({ margin: '12px 0 0', padding: '10px 12px', borderRadius: 8, lineHeight: 1.5, ...TONES[tone] });
const cell = { padding: '7px 8px', textAlign: 'left', verticalAlign: 'top', borderBottom: '1px solid var(--mm-border-soft)' };

const STATE_WORDING = {
  blocked: 'Will not be sent',
  notSent: 'Not sent',
  sending: 'Sending…',
  created: 'Created',
  refused: 'Refused',
  unknown: 'Outcome unknown',
};

const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

const classOptionLabel = (entry) => `${entry.name} · ${entry.period}${entry.teacherOfRecord ? ` · ${entry.teacherOfRecord}` : ''}`;

/** Hand the person a text file (the failures CSV). */
const saveTextFile = (name, text) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
};

export default function PastedRosterDialog({ classes = [], students = [], checkNewStudentAccount, onClose }) {
  const [phase, setPhase] = useState('paste'); // paste | preview | confirm | running | stopping | finished | stopped
  const [text, setText] = useState('');
  const [classId, setClassId] = useState('');
  const [parsed, setParsed] = useState({ rows: [], header: null, error: null });
  const [results, setResults] = useState({});
  const [copied, setCopied] = useState('');
  const stopped = useRef(false);
  // Set on the first Confirm, before anything is awaited: a second click (a
  // double click lands both in the same tick, before the button is redrawn)
  // starts nothing. There is one run per dialog; nothing resets it.
  const started = useRef(false);
  // The rows exactly as confirmed. The run, the table and the leftover all
  // read this snapshot from Confirm on, so a roster refreshed meanwhile (which
  // would now list a created student) cannot relabel a created row.
  const [confirmedRows, setConfirmedRows] = useState(null);

  // Leaving the screen any other way sends nothing further: the loop asks
  // before every row.
  useEffect(() => () => { stopped.current = true; }, []);

  const running = phase === 'running' || phase === 'stopping';
  // While rows are being sent, leaving the page asks first.
  useEffect(() => {
    if (!running || typeof window === 'undefined') return undefined;
    const warn = (event) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [running]);

  const chosenClass = classes.find((entry) => entry.classId === classId) || null;
  const previewRows = useMemo(
    () => previewPastedRoster({ rows: parsed.rows, classId, classes, students, checkNewStudentAccount }),
    [parsed.rows, classId, classes, students, checkNewStudentAccount],
  );
  const rows = confirmedRows || previewRows;
  const counts = summarizePastedRoster(rows, results);
  const leftover = useMemo(() => rowsNotCreated(rows, results, describeAuthError), [rows, results]);
  const settled = phase === 'finished' || phase === 'stopped';

  const preview = () => {
    setParsed(parsePastedRoster(text));
    setResults({});
    setPhase('preview');
  };

  const send = async () => {
    if (started.current) return;
    started.current = true;
    const snapshot = previewRows;
    setConfirmedRows(snapshot);
    stopped.current = false;
    setResults({});
    setPhase('running');
    const outcome = await sendPastedRoster({
      rows: snapshot,
      // Exactly what the single form sends.
      send: (row) => teacherAdmin.createStudentAccount({ studentId: row.studentId, firstName: row.firstName, lastName: row.lastName, classId }),
      isStopped: () => stopped.current,
      report: (key, result) => setResults((current) => ({ ...current, [key]: result })),
    });
    setPhase(outcome.stopped || stopped.current ? 'stopped' : 'finished');
  };

  // Close (or Escape): while running, stop after the row in flight and show
  // what was and was not sent; otherwise close, saying how many were created.
  const requestClose = () => {
    if (phase === 'running') {
      stopped.current = true;
      setPhase('stopping');
      return;
    }
    if (phase === 'stopping') return;
    onClose?.({ created: counts.created, answered: counts.answered });
  };

  const copyLeftover = async () => {
    try {
      await navigator.clipboard.writeText(rowsToPasteBack(leftover));
      setCopied('Copied. The rows are also in the box below.');
    } catch {
      setCopied('Could not reach the clipboard: select the rows in the box below and copy them.');
    }
  };

  const inFlight = rows.find((row) => results[row.key]?.state === 'sending');
  const position = counts.answered + (inFlight ? 1 : 0);

  return (
    <div role="presentation" style={{ position: 'fixed', inset: 0, zIndex: 12000, display: 'grid', placeItems: 'center', padding: 16, background: 'rgba(32,33,36,.72)' }}>
      <Dialog
        as="section"
        aria-labelledby="pasted-roster-title"
        onClose={requestClose}
        closeOnEscape={phase !== 'stopping'}
        data-pasted-roster-phase={phase}
        style={{ width: 'min(880px, 100%)', maxHeight: '92vh', overflowY: 'auto', boxSizing: 'border-box', padding: 22, borderRadius: 14, background: 'var(--mm-surface)', color: 'var(--mm-text)', boxShadow: '0 24px 70px rgba(0,0,0,.3)' }}
      >
        <h3 id="pasted-roster-title" style={{ marginTop: 0 }}>Paste a list of students</h3>

        {phase === 'paste' && (
          <div>
            <p style={{ margin: 0, lineHeight: 1.55, color: 'var(--mm-text-muted)' }}>
              Copy three columns from a spreadsheet — <strong>{PASTED_ROSTER_COLUMNS.join(', ')}</strong>, in that order — and paste them below.
              Tab- or comma-separated. A header row is optional; if there is one, it must name the columns in that order. Up to {PASTED_ROSTER_MAX_ROWS} rows. Nothing is sent until you confirm.
            </p>
            <label style={field}>Class for every student in the list
              <select value={classId} onChange={(event) => setClassId(event.target.value)} style={input} data-field="class">
                <option value="">Choose a class…</option>
                {classes.map((entry) => <option key={entry.classId} value={entry.classId}>{classOptionLabel(entry)}</option>)}
              </select>
            </label>
            <label style={field}>Rows
              <textarea value={text} onChange={(event) => setText(event.target.value)} rows={10} spellCheck={false} data-field="rows" placeholder={'1500123\tJordan\tWilliams\n1500124\tAvery\tLee'} style={{ ...input, minHeight: 180, padding: 10, fontFamily: 'ui-monospace, Menlo, Consolas, monospace' }} />
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
              <button type="button" onClick={requestClose} style={button} data-action="close">Cancel</button>
              <button type="button" onClick={preview} disabled={!text.trim()} style={{ ...primary, opacity: text.trim() ? 1 : 0.55 }} data-action="preview">Preview</button>
            </div>
          </div>
        )}

        {phase !== 'paste' && (
          <div>
            {parsed.error && <p role="alert" style={notice('error')}>{parsed.error}</p>}
            {parsed.header && <p style={{ margin: '0 0 8px', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>Header row (line {parsed.header.line}), not sent: {parsed.header.cells.join(' · ')}</p>}
            {!parsed.error && (
              <p role="status" data-pasted-roster-counts style={{ margin: '0 0 8px', fontWeight: 700 }}>
                {running && `Sending ${position} of ${counts.ready}${phase === 'stopping' ? ' — stopping after this row' : ''}. `}
                {settled && `${plural(counts.created, 'account')} created, ${counts.refused} refused, ${counts.unknown} with an unknown outcome, ${plural(counts.notSent + counts.blocked, 'row')} not sent. `}
                {!running && !settled && `${plural(counts.ready, 'row')} ready, ${plural(counts.blocked, 'row')} will not be sent${chosenClass ? ` · ${classOptionLabel(chosenClass)}` : ''}.`}
              </p>
            )}
            {phase === 'stopped' && (
              <p role="alert" style={notice('warning')} data-pasted-roster-stopped>
                Stopped. {plural(counts.created, 'account was', 'accounts were')} created and {plural(counts.refused, 'row was', 'rows were')} refused.{' '}
                <strong>{plural(counts.notSent, 'ready row was', 'ready rows were')} not sent</strong>; they are listed below to copy and paste again.
              </p>
            )}
            {counts.unknown > 0 && (
              <p role="alert" style={notice('warning')} data-pasted-roster-unknown>
                {plural(counts.unknown, 'row has', 'rows have')} an unknown outcome: the account may exist. Refresh the account list and check before sending {counts.unknown === 1 ? 'it' : 'them'} again.
              </p>
            )}

            {rows.length > 0 && (
              <div role="region" aria-label="Pasted rows" tabIndex={0} style={{ overflowX: 'auto', marginTop: 8 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'calc(13 * var(--mm-px))' }}>
                  <thead><tr style={{ background: 'var(--mm-surface-sunken)' }}><th style={cell}>Line</th><th style={cell}>{PASTED_ROSTER_COLUMNS[0]}</th><th style={cell}>{PASTED_ROSTER_COLUMNS[1]}</th><th style={cell}>{PASTED_ROSTER_COLUMNS[2]}</th><th style={cell}>Result</th></tr></thead>
                  <tbody>
                    {rows.map((row) => {
                      const state = rowState(row, results);
                      const shownState = state === 'notSent' && !running && !settled ? 'ready' : state;
                      const result = results[row.key];
                      const detail = state === 'blocked' ? row.reason
                        : state === 'refused' ? describeAuthError(result.error)
                          : state === 'unknown' ? UNKNOWN_OUTCOME_WORDING
                            : state === 'created' ? `${formatStudentLabel({ studentId: row.studentId, firstName: row.firstName, lastName: row.lastName, ...result.result }, { includeId: true })} is ready for sign-in setup.`
                              : state === 'notSent' ? row.warning || ''
                                : '';
                      return (
                        <tr key={row.key} data-row-key={row.key} data-row-state={shownState}>
                          <td style={cell}>{row.line}</td>
                          <td style={cell}>{row.studentId ? `ID ${row.studentId}` : ''}</td>
                          <td style={cell}>{row.firstName}</td>
                          <td style={cell}>{row.lastName}</td>
                          <td style={{ ...cell, color: state === 'blocked' || state === 'refused' ? 'var(--mm-error-text)' : state === 'unknown' ? 'var(--mm-warning-text)' : 'inherit' }}>
                            <strong>{shownState === 'ready' ? 'Ready' : STATE_WORDING[state]}</strong>{detail ? ` — ${detail}` : ''}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {phase === 'confirm' && (
              <p role="alert" style={notice('warning')} data-pasted-roster-confirm>
                Create {plural(counts.ready, 'student account')} in {chosenClass ? classOptionLabel(chosenClass) : 'the chosen class'}? They are created one at a time.
                {counts.blocked > 0 && ` ${plural(counts.blocked, 'row')} will not be sent.`}
                {rows.some((row) => row.warning) && ` ${plural(rows.filter((row) => row.warning).length, 'ready row has', 'ready rows have')} the name of a student already in MathMaster: check the table first.`}
              </p>
            )}

            {settled && leftover.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <label style={field}>Rows not created ({leftover.length}), ready to paste again
                  <textarea readOnly value={rowsToPasteBack(leftover)} rows={Math.min(8, leftover.length + 1)} data-field="leftover" style={{ ...input, minHeight: 80, padding: 10, fontFamily: 'ui-monospace, Menlo, Consolas, monospace' }} />
                </label>
                {copied && <p role="status" style={{ margin: '6px 0 0', fontSize: 'calc(13 * var(--mm-px))' }}>{copied}</p>}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
              {phase === 'preview' && <button type="button" onClick={() => setPhase('paste')} style={button} data-action="edit">Edit the paste</button>}
              {phase === 'preview' && <button type="button" onClick={() => setPhase('confirm')} disabled={counts.ready === 0} style={{ ...primary, opacity: counts.ready ? 1 : 0.55 }} data-action="review">Create {plural(counts.ready, 'account')}…</button>}
              {phase === 'confirm' && <button type="button" onClick={() => setPhase('preview')} style={button} data-action="back">Back</button>}
              {phase === 'confirm' && <button type="button" onClick={send} style={primary} data-action="confirm">Confirm and create</button>}
              {phase === 'running' && <button type="button" onClick={requestClose} style={button} data-action="stop">Stop after this row</button>}
              {settled && leftover.length > 0 && <button type="button" onClick={copyLeftover} style={button} data-action="copy">Copy rows not created</button>}
              {settled && leftover.length > 0 && <button type="button" onClick={() => saveTextFile('students-not-created.csv', rowsNotCreatedCsv(leftover))} style={button} data-action="download">Download failures (CSV)</button>}
              <button type="button" onClick={requestClose} disabled={phase === 'stopping'} style={button} data-action="close">{running ? 'Stop and close' : 'Close'}</button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
