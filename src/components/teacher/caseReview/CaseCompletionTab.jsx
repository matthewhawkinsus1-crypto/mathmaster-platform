import { absenceDatesText, extensionAmountText } from '../../../../functions/shared/extensionReasons.mjs';
import { laterDateLabel } from '../../../platform/caseReview/laterDate.js';
import { extensionRowsFor } from '../../../platform/caseReview/completionAnalysis.js';
import { CASE_PROVENANCE } from '../../../platform/caseReview/caseProvenance.js';
import { Prov, Tile, day, when } from './CaseReviewParts.jsx';

/*
 * COMPLETION & ENGAGEMENT — what was recorded, labelled by how. Four kinds of
 * time stay apart: active (server ledger, else browser seconds, else Not
 * recorded), elapsed, the assignment window, and Practice Mode time (never
 * recorded). "No open record" is never "never opened".
 */

const yes = (value) => (value === null || value === undefined ? 'Not determinable' : (value ? 'Yes' : 'No'));

export default function CaseCompletionTab({ model }) {
  const summary = model.completion.summary;
  const extensions = extensionRowsFor(model.completion.assignments);
  return (
    <>
      <section className="cr-section" aria-labelledby="cr-completion">
        <h2 id="cr-completion">Completion and work pattern</h2>
        <div className="cr-tiles">
          <Tile value={summary.assigned} label="assigned" />
          <Tile value={summary.openedRecorded} label="with a record of being opened" />
          <Tile value={summary.noOpenRecord} label="no open record (not the same as never opened)" prov={CASE_PROVENANCE.NOT_RECORDED} />
          <Tile value={summary.started} label="started" />
          <Tile value={summary.completed} label="completed" />
          <Tile value={summary.incomplete} label="incomplete" />
          <Tile value={summary.missing} label="missing" />
          <Tile value={summary.completedLate} label="completed after the due date" />
          <Tile value={`${summary.resumed} of ${summary.resumedDeterminable}`} label="resumed on another day (where dated)" />
          <Tile value={summary.reopened} label="reopened (extension or Recovery)" />
          <Tile value={summary.practiceModeLoaded ? summary.practiceModeAssignments : '—'} label={summary.practiceModeLoaded ? 'with Practice Mode activity' : 'Practice Mode records not loaded'} />
          <Tile value={summary.workSessions} label="server-timed work sessions" prov={CASE_PROVENANCE.DERIVED} />
        </div>
        <p className="cr-note">
          First recorded activity: {when(summary.firstActivityMs)} · last recorded activity: {when(summary.lastActivityMs)}.
          Active time: {summary.activeMinutesServer} server-timed minutes{summary.activeMinutesBrowser ? `, ${summary.activeMinutesBrowser} browser-counted minutes (earlier method)` : ''};
          not recorded for {summary.timeNotRecorded} assignment{summary.timeNotRecorded === 1 ? '' : 's'} with work. Practice Mode time is not recorded by MathMaster.
          {summary.notCountedAfterClose ? ` ${summary.notCountedAfterClose} answer${summary.notCountedAfterClose === 1 ? '' : 's'} arrived after a final cutoff and were not counted.` : ''}
        </p>
        <p className="cr-note">
          Work sessions are runs of server-timed active minutes with no gap over 20 minutes. Elapsed time runs from the first to the last active minute;
          the assignment window runs from release to the student&apos;s own final cutoff. These are different numbers and are never combined.
        </p>
      </section>
      <section className="cr-section" aria-labelledby="cr-extensions">
        <h2 id="cr-extensions">Extensions for absences</h2>
        {extensions.length === 0 ? <p className="cr-note">No attendance extension is recorded in this period.</p> : (
          <div className="cr-scroll-x" role="region" aria-label="Extensions for absences" tabIndex={0}>
            <table className="cr-table" data-case-extensions>
              <thead>
                <tr><th>Assignment</th><th>Marked absent</th><th>Extended by</th><th>Last day before</th><th>Last day now</th><th>Granted</th><th>Finished</th></tr>
              </thead>
              <tbody>
                {extensions.map((row) => (
                  <tr key={row.assignmentId}>
                    <td>{row.title}</td>
                    <td>{absenceDatesText(row) || 'Days not recorded'}</td>
                    <td>{extensionAmountText(row) || 'Not recorded'}{row.shortenedAfterReview ? ' (shortened after the teacher\'s review)' : ''}</td>
                    <td>{row.previousFinalAtMs !== null ? day(row.previousFinalAtMs) : 'Not recorded'}</td>
                    <td>{row.finalAtMs !== null ? day(row.finalAtMs) : 'Not recorded'}</td>
                    <td>{row.grantedAtMs !== null ? when(row.grantedAtMs) : 'Not recorded'} <Prov level={row.provenance} />{row.grants > 1 ? <div className="cr-note">{row.grants} grants; the Timeline lists each</div> : null}</td>
                    <td>{row.completed ? (row.usedAddedTime ? 'Yes, in the added time' : 'Yes') : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <section className="cr-section" aria-labelledby="cr-completion-table">
        <h2 id="cr-completion-table">By assignment</h2>
        <div className="cr-scroll-x" role="region" aria-label="Completion by assignment" tabIndex={0}>
          <table className="cr-table">
            <thead>
              <tr>
                <th>Assignment</th><th>Opened</th><th>Status</th><th>Completed on</th><th>After due</th><th>Resumed</th><th>Reopened</th>
                <th>Active time</th><th>Elapsed · window</th><th>Practice Mode</th>
              </tr>
            </thead>
            <tbody>
              {model.completion.assignments.map((row) => (
                <tr key={row.assignmentId}>
                  <td>{row.title}</td>
                  <td>{row.opened.recorded ? <>{row.opened.firstAtMs ? day(row.opened.firstAtMs) : 'Yes'} <Prov level={row.opened.provenance} /></> : <>No open record <Prov level={CASE_PROVENANCE.NOT_RECORDED} /></>}</td>
                  <td>{row.statusLabel}</td>
                  <td>{row.completedAt ? <>{when(row.completedAt.atMs)} <Prov level={row.completedAt.provenance} /></> : '—'}</td>
                  <td>
                    {row.late ? 'Completed after due' : 'No'}
                    {row.afterDeadline.notCountedAfterClose ? <div className="cr-note">{row.afterDeadline.notCountedAfterClose} answer{row.afterDeadline.notCountedAfterClose === 1 ? '' : 's'} not counted (after the final cutoff)</div> : null}
                  </td>
                  <td>{yes(row.resumed)}{row.workDays.length > 1 ? ` (${row.workDays.length} days)` : ''}</td>
                  <td>{[row.reopened.attendanceExtension ? 'Attendance extension' : '', laterDateLabel(row.reopened.laterDate), ...row.reopened.recoveries.map((recovery) => `${recovery.section === 'dol' ? 'DOL' : 'Warm-Up'} Recovery (${recovery.status})`)].filter(Boolean).join(' · ') || '—'}</td>
                  <td>
                    {row.time.activeMinutes !== null ? `${row.time.activeMinutes} min` : 'Not recorded'} <Prov level={row.time.activeProvenance} />
                    {row.sessions.ledger.length ? <div className="cr-note">{row.sessions.ledger.length} server-timed session{row.sessions.ledger.length === 1 ? '' : 's'}</div>
                      : row.sessions.summaries.length ? <div className="cr-note">{row.sessions.summaries.length} browser session summar{row.sessions.summaries.length === 1 ? 'y' : 'ies'}</div> : null}
                  </td>
                  <td>{row.time.elapsedMinutes !== null ? `${row.time.elapsedMinutes} min` : '—'} · {row.time.windowDays !== null ? `${row.time.windowDays} days` : '—'}</td>
                  <td>{row.practiceMode.loaded === false ? 'Not loaded' : row.practiceMode.recorded ? <>{row.practiceMode.questionsPracticed} q · {row.practiceMode.correct} correct <Prov level={CASE_PROVENANCE.LEGACY} /></> : 'None recorded'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {model.completion.assignments.some((row) => row.time.activeNote) && (
          <p className="cr-note">Active time: {[...new Set(model.completion.assignments.map((row) => row.time.activeNote).filter(Boolean))].join(' ')}</p>
        )}
      </section>
    </>
  );
}
