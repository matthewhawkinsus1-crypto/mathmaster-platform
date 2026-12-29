/*
 * SET-UP CODES ON PAPER (docs/plans/2026-12-28-student-set-up-code-design.md).
 *
 * One slip for each student, a class to a page. The codes are in this answer
 * and nowhere else, so the window says they cannot be shown again before it is
 * closed. What prints is a copy of the slips beside the app, not the window.
 * Paper takes the light colours whatever the screen's (src/theme/tokens.css).
 */
import { useState } from 'react';
import { createPortal } from 'react-dom';
import Dialog from '../../ui/Dialog.jsx';
import { formatStudentName } from '../../platform/studentName';

const day = (value) => new Date(value).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
const count = (number, one, many) => `${number} ${number === 1 ? one : many}`;

const PRINT = `
.mm-slips-paper { display: none; }
.mm-slips { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); gap: 0; }
.mm-slip { border: 1px dashed var(--mm-border-strong); padding: 10px 12px; color: var(--mm-text-strong); background: var(--mm-surface); font: calc(13 * var(--mm-px))/1.4 system-ui, sans-serif; break-inside: avoid; }
.mm-slip strong { font-size: calc(15 * var(--mm-px)); overflow-wrap: anywhere; }
.mm-slip-code { font: 700 calc(22 * var(--mm-px))/1.3 ui-monospace, Menlo, Consolas, monospace; letter-spacing: 0.08em; margin: 4px 0; }
.mm-slip ol { margin: 4px 0 0; padding-left: 18px; }
@media print {
  body > *:not(.mm-slips-paper) { display: none !important; }
  .mm-slips-paper { display: block; color: var(--mm-text-strong); background: var(--mm-surface); }
  .mm-slips-paper h2 { font: 700 calc(16 * var(--mm-px))/1.3 system-ui, sans-serif; margin: 0 0 8px; }
  .mm-slips-paper section + section { break-before: page; }
  .mm-slips-paper .mm-slips { grid-template-columns: 1fr 1fr; }
  .mm-slips-paper .mm-slip { min-height: 4.4cm; box-sizing: border-box; }
}`;

function Slips({ sheets, expiresAt, headingLevel: Heading }) {
  return sheets.filter((sheet) => sheet.slips.length).map((sheet) => (
    <section key={sheet.classId || 'one'} style={{ marginBottom: 18 }}>
      {sheet.name && <Heading>{[sheet.name, sheet.period && !String(sheet.name).includes(sheet.period) ? sheet.period : ''].filter(Boolean).join(' · ')}</Heading>}
      <div className="mm-slips">
        {sheet.slips.map((slip) => (
          <div key={slip.studentId} className="mm-slip" data-set-up-slip={slip.studentId}>
            <strong>{formatStudentName(slip)}</strong>
            <div>Student ID: {slip.studentId}</div>
            <div className="mm-slip-code">{slip.code}</div>
            <ol>
              <li>Go to {window.location.host}. Choose &ldquo;I&apos;m a student&rdquo;, then &ldquo;First time here?&rdquo;.</li>
              <li>Type your student ID and this code.</li>
              <li>Choose a PIN that only you know.</li>
            </ol>
            <div>Use it by {day(expiresAt)}. It works once.</div>
          </div>
        ))}
      </div>
    </section>
  ));
}

/** `made`: { expiresAt, sheets } as makeStudentSetupCodes answers, or one student's slip from a PIN reset. */
export default function SetupCodeSheet({ made, onClose }) {
  const [closing, setClosing] = useState(false);
  const slips = made.sheets.reduce((total, sheet) => total + sheet.slips.length, 0);
  const setUp = made.sheets.reduce((total, sheet) => total + (sheet.setUp || 0), 0);
  const usesGoogle = made.sheets.reduce((total, sheet) => total + (sheet.usesGoogle || 0), 0);
  const leave = () => (slips && !closing ? setClosing(true) : onClose());
  return (
    <>
      <style>{PRINT}</style>
      {createPortal(<div className="mm-slips-paper"><Slips sheets={made.sheets} expiresAt={made.expiresAt} headingLevel="h2" /></div>, document.body)}
      <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.5)', display: 'grid', placeItems: 'center', padding: 16 }}>
        <Dialog aria-labelledby="mm-setup-codes-title" onClose={leave} style={{ background: 'var(--mm-surface)', color: 'var(--mm-text)', borderRadius: 12, padding: 20, width: 'min(860px, 100%)', maxHeight: '90vh', overflowY: 'auto', boxSizing: 'border-box', textAlign: 'left' }}>
          <h3 id="mm-setup-codes-title" style={{ margin: '0 0 8px' }}>{slips === 1 ? 'Set-up code' : 'Set-up codes'}</h3>
          <p style={{ margin: '0 0 12px', lineHeight: 1.55 }}>
            {slips ? `${count(slips, 'student has', 'students have')} a new code. Codes they had before have stopped working. ` : 'Nobody in these classes needs a code. '}
            {setUp > 0 && `${count(setUp, 'student is', 'students are')} set up already. `}
            {usesGoogle > 0 && `${count(usesGoogle, 'student uses', 'students use')} Google and ${usesGoogle === 1 ? 'needs' : 'need'} no code.`}
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
            {slips > 0 && <button type="button" data-autofocus className="tw-btn tw-btn-primary" onClick={() => window.print()}>{slips === 1 ? 'Print this slip' : 'Print the slips'}</button>}
            <button type="button" className="tw-btn" onClick={leave}>Close</button>
          </div>
          {closing && (
            <div role="alert" style={{ padding: '10px 12px', borderRadius: 8, background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)', marginBottom: 14 }}>
              <p style={{ margin: '0 0 8px' }}>These codes can&apos;t be shown again. If you have not printed them or written them down, stay here.</p>
              <button type="button" className="tw-btn" onClick={onClose}>Close for good</button>{' '}
              <button type="button" className="tw-btn" onClick={() => setClosing(false)}>Stay here</button>
            </div>
          )}
          <Slips sheets={made.sheets} expiresAt={made.expiresAt} headingLevel="h4" />
        </Dialog>
      </div>
    </>
  );
}
