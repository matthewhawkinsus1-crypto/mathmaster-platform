import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  describeTeamsRemovals,
  describeTeamsSyncState,
  formatTeamsSections,
  groupTeamsExceptions,
  parseTeamsSectionsDraft,
  publishResultMessage,
  removableTeamsTargets,
  removalConfirmationMatches,
} from '../../platform/gradeTransfer/teamsSyncPanelModel.js';
import {
  getTeamsSyncState,
  publishTeamsSyncTargets,
  setTeamsSyncMatches,
  setTeamsSyncRemoval,
  setTeamsSyncSections,
} from '../../platform/gradeTransfer/teamsSyncStore.js';
import { selectionSummary } from '../../platform/gradeTransfer/teamsGradebookMirror.js';
import { teamsMatchConflicts, teamsMatchPayload, teamsMatchTable } from '../../platform/gradeTransfer/teamsSyncMatch.js';

// The gradebook mirror is its own chunk: it is only for a teacher who opens it.
const TeamsGradebookMirror = lazy(() => import('./TeamsGradebookMirror.jsx'));

/*
 * AUTOMATIC TEAMS SYNC (#612), inside Grade Export.
 *
 * Per class: link it to its TEAMS section(s), send its current grades to the
 * sync, and see what the last sync did and what needs the teacher. The
 * MathMaster extension in the teacher's own TEAMS tab does the writing; this
 * screen never touches TEAMS.
 *
 * It loads nothing until the teacher opens it, so Grade Export costs no extra
 * call for a teacher who does not use the sync. Once open, a class that joins
 * the list later (Grade Export's class filter changed) is loaded when it
 * appears, so no card is left at "Checking…". Grades are sent only once
 * Grade Export's own history has loaded (`ready`), so the sync starts from
 * the same Practice Pass and extension state the export uses.
 */
export default function TeamsSyncPanel({
  classes = [],
  // (classId) => sync targets for that class (teamsSync.js buildTeamsSyncTargets).
  buildTargets,
  // ({ studentId, sisStudentId }) => the student's name from the roster.
  labelFor = (row) => row.sisStudentId || '',
  // (sisStudentId) => the MathMaster student with that district ID, or ''.
  studentIdFor = () => '',
  // (classId) => [{ id, title }]: the class's assignments, to choose make-ups from.
  makeupOptionsFor = () => [],
  ready = false,
}) {
  const [opened, setOpened] = useState(false);
  const [states, setStates] = useState({});
  const [drafts, setDrafts] = useState({});
  const [working, setWorking] = useState(null);
  const [notices, setNotices] = useState({});
  // Classes whose sync state has been asked for, once each.
  const requested = useRef(new Set());
  // Remove from TEAMS: which class's list is open (its lessons are built only
  // then), the lesson chosen to remove, and the typed grade counts.
  const [removalOpen, setRemovalOpen] = useState({});
  const [removalChoice, setRemovalChoice] = useState({});
  const [removalArmed, setRemovalArmed] = useState(null);
  const [confirmDrafts, setConfirmDrafts] = useState({});
  // Match lessons to the teacher's own TEAMS assignments: which class's list
  // is open (it is built only then), and the choices changed from it.
  const [matchOpen, setMatchOpen] = useState({});
  const [matchChoices, setMatchChoices] = useState({});
  // The gradebook mirror: which class's is open (it loads only then).
  const [mirrorOpen, setMirrorOpen] = useState({});

  const notice = (classId, value) => setNotices((current) => ({ ...current, [classId]: value }));

  const load = async (classId) => {
    try {
      const state = await getTeamsSyncState({ classId });
      setStates((current) => ({ ...current, [classId]: state }));
      setDrafts((current) => (current[classId] === undefined ? { ...current, [classId]: formatTeamsSections(state.sections) } : current));
    } catch (error) {
      notice(classId, { tone: 'danger', text: `The TEAMS sync status could not load: ${error.message}` });
    }
  };

  const onToggle = (event) => {
    if (!event.currentTarget.open || opened) return;
    setOpened(true);
  };

  const classIds = classes.map((entry) => entry.classId).join('|');
  useEffect(() => {
    if (!opened) return;
    classIds.split('|').filter(Boolean).forEach((classId) => {
      if (requested.current.has(classId)) return;
      requested.current.add(classId);
      load(classId);
    });
  }, [opened, classIds]);

  const saveSections = async (entry) => {
    const parsed = parseTeamsSectionsDraft(drafts[entry.classId]);
    if (!parsed.ok) {
      notice(entry.classId, { tone: 'warning', text: parsed.error });
      return;
    }
    setWorking(entry.classId);
    try {
      await setTeamsSyncSections({ classId: entry.classId, sections: parsed.sections });
      await load(entry.classId);
      setDrafts((current) => ({ ...current, [entry.classId]: formatTeamsSections(parsed.sections) }));
      notice(entry.classId, {
        tone: 'success',
        text: parsed.sections.length
          ? `Linked to TEAMS ${formatTeamsSections(parsed.sections)}.`
          : 'Unlinked from TEAMS. Nothing more is synced for this class.',
      });
    } catch (error) {
      notice(entry.classId, { tone: 'danger', text: error.message });
    } finally {
      setWorking(null);
    }
  };

  const sendGrades = async (entry) => {
    setWorking(entry.classId);
    try {
      const result = await publishTeamsSyncTargets({ classId: entry.classId, targets: buildTargets(entry.classId) });
      await load(entry.classId);
      notice(entry.classId, publishResultMessage(result, entry.name || entry.period || 'this class'));
    } catch (error) {
      notice(entry.classId, { tone: 'danger', text: error.message });
    } finally {
      setWorking(null);
    }
  };

  // Remove from TEAMS, confirm the grades that go with it, or send it back.
  const changeRemoval = async (entry, targetKey, action, confirmGradeCount) => {
    setWorking(entry.classId);
    try {
      await setTeamsSyncRemoval({ classId: entry.classId, targetKey, action, confirmGradeCount });
      await load(entry.classId);
      setRemovalArmed(null);
      if (action === 'remove') setRemovalChoice((current) => ({ ...current, [entry.classId]: '' }));
      notice(entry.classId, {
        tone: 'success',
        text: action === 'restore'
          ? 'Sent to TEAMS again. The extension creates its TEAMS assignment on its next sync.'
          : action === 'confirm'
            ? 'Confirmed. The extension removes it from TEAMS on its next sync.'
            : 'Marked to remove from TEAMS. The lesson stays in MathMaster. On its next sync, the extension marks the assignment in your TEAMS tab for you to delete with TEAMS\'s own Delete.',
      });
    } catch (error) {
      notice(entry.classId, { tone: 'danger', text: error.message });
    } finally {
      setWorking(null);
    }
  };

  // Save every lesson section's match for the class (teamsSyncMatch.js).
  const saveMatches = async (entry, table, choices) => {
    setWorking(entry.classId);
    try {
      const matches = teamsMatchPayload(table, choices);
      const saved = await setTeamsSyncMatches({ classId: entry.classId, matches });
      await load(entry.classId);
      setMatchChoices((current) => ({ ...current, [entry.classId]: {} }));
      const matched = Object.keys(saved.matches || {}).length;
      notice(entry.classId, {
        tone: 'success',
        text: `Saved. ${matched} lesson section${matched === 1 ? '' : 's'} go${matched === 1 ? 'es' : ''} to your own TEAMS assignments; the sync makes a new TEAMS assignment for the other ${matches.length - matched}.`,
      });
    } catch (error) {
      notice(entry.classId, { tone: 'danger', text: error.message });
    } finally {
      setWorking(null);
    }
  };

  return (
    <details className="tw-disclosure" data-teams-sync-panel onToggle={onToggle}>
      <summary>
        Automatic TEAMS sync
        <span className="tw-small tw-muted" style={{ fontWeight: 600 }}>Link classes to TEAMS; grades go there without a file</span>
      </summary>
      <div className="tw-disclosure__body tw-stack" style={{ gap: 12 }}>
        <p className="tw-small tw-muted" style={{ margin: 0 }}>
          The MathMaster extension in your signed-in TEAMS tab creates each lesson&apos;s Warm-Up, Classwork, Practice and DOL
          assignments and imports the grades. While a lesson is open, scores show in TEAMS at #Count 0 and do not count toward
          the average. When it closes, #Count changes to 1 once, after every student whose open-lesson score is in TEAMS has a
          final grade (TEAMS cannot clear a score, so it waits). Grades you typed in TEAMS are never overwritten. Your TEAMS
          password never leaves your browser. MathMaster sends each linked class&apos;s current grades to the sync every 30 minutes
          from 6 am to 10 pm; Send now does it right away.
        </p>
        <p className="tw-small tw-muted" style={{ margin: 0 }}>
          A class whose inclusion students TEAMS keeps in their own section has two TEAMS sections: enter both, separated by a
          comma (for example 15001/05, 15001/55). Each student&apos;s grade goes to the section TEAMS lists them in.
        </p>
        {classes.map((entry) => {
          const state = states[entry.classId];
          const status = describeTeamsSyncState(state);
          const groups = groupTeamsExceptions(state?.lastStep?.exceptions || [], labelFor);
          const linked = (state?.sections || []).length > 0;
          const isWorking = working === entry.classId;
          const name = entry.name || entry.period || entry.classId;
          const inputId = `teams-sections-${entry.classId}`;
          return (
            <div key={entry.classId} className="tw-card tw-stack" style={{ gap: 8 }} data-teams-sync-class={entry.classId}>
              <div className="tw-row" style={{ gap: 8 }}>
                <strong>{name}</strong>
                <span className="tw-pill" data-tone={status.tone}>{status.headline}</span>
              </div>
              {status.details.map((line) => <div key={line} className="tw-small tw-muted">{line}</div>)}
              <div className="tw-row" style={{ alignItems: 'flex-end' }}>
                {/* minWidth 0 and a minmax(0, 1fr) column let the field shrink to a phone
                    at 200% text; otherwise the input's own width holds it at 360px. */}
                <label htmlFor={inputId} className="tw-small tw-strong" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 4, flex: '1 1 240px', minWidth: 0, maxWidth: 360 }}>
                  TEAMS section(s)
                  <input
                    id={inputId}
                    className="tw-input"
                    style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
                    value={drafts[entry.classId] ?? ''}
                    placeholder="e.g. 15001/05"
                    disabled={!state || isWorking}
                    onChange={(event) => setDrafts((current) => ({ ...current, [entry.classId]: event.target.value }))}
                  />
                </label>
                <button type="button" className="tw-btn tw-btn--sm" disabled={!state || isWorking} onClick={() => saveSections(entry)}>
                  {isWorking ? 'Saving…' : 'Save sections'}
                </button>
                <button
                  type="button"
                  className="tw-btn tw-btn--sm tw-btn--primary"
                  disabled={!linked || !ready || isWorking}
                  title={!ready ? 'Waiting for the export history to load' : undefined}
                  onClick={() => sendGrades(entry)}
                >
                  Send now
                </button>
              </div>
              {/* Always in the card, so a screen reader announces the text put in it: a status mounted with its text
                  already in it is not announced by every one (a11y sweep 2026-11-28). Hidden while it has nothing to say. */}
              <div role="status" className={notices[entry.classId] ? 'tw-notice' : 'tw-sr-only'} data-tone={notices[entry.classId]?.tone}>{notices[entry.classId]?.text}</div>
              {selectionSummary(state?.selection, Number(state?.targetCount || 0)) && (
                <div className="tw-small tw-strong">{selectionSummary(state.selection, Number(state.targetCount || 0))}</div>
              )}
              {groups.length > 0 && (
                <details data-teams-sync-decisions>
                  <summary className="tw-small tw-link" style={{ display: 'inline' }}>
                    Needs your decision ({state.lastStep.exceptionCount})
                  </summary>
                  {groups.map((group) => (
                    <div key={group.title} className="tw-stack" style={{ gap: 2, marginTop: 6 }}>
                      <span className="tw-small tw-strong">{group.title}</span>
                      <ul className="tw-small" style={{ margin: 0, paddingLeft: 18 }}>
                        {group.items.map((item, index) => (
                          <li key={`${item.code}-${item.who}-${item.where}-${index}`}>
                            {[item.who, item.where, item.values].filter(Boolean).join(' · ') || item.message}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {state.lastStep.exceptionCount > (state.lastStep.exceptions || []).length && (
                    <div className="tw-small tw-muted">Showing the first {(state.lastStep.exceptions || []).length}.</div>
                  )}
                </details>
              )}
              {linked && (
                <details
                  data-teams-sync-mirror
                  onToggle={(event) => { const open = event.currentTarget.open; setMirrorOpen((current) => ({ ...current, [entry.classId]: open })); }}
                >
                  <summary className="tw-small tw-link tw-strong" style={{ display: 'inline' }}>
                    TEAMS gradebook: every TEAMS grade and average, what has synced, and what to sync
                  </summary>
                  {mirrorOpen[entry.classId] && (
                    <Suspense fallback={<div role="status" className="tw-small tw-muted">Loading the TEAMS gradebook…</div>}>
                      <TeamsGradebookMirror classId={entry.classId} className={name} buildTargets={buildTargets} labelFor={labelFor} studentIdFor={studentIdFor} makeupOptionsFor={makeupOptionsFor} onSaved={() => load(entry.classId)} />
                    </Suspense>
                  )}
                </details>
              )}
              {linked && (
                <details
                  data-teams-sync-matches
                  onToggle={(event) => { const open = event.currentTarget.open; setMatchOpen((current) => ({ ...current, [entry.classId]: open })); }}
                >
                  <summary className="tw-small tw-link" style={{ display: 'inline' }}>
                    Match lessons to assignments already in TEAMS{state?.matchesReviewedAt ? ` (${Object.keys(state.matches || {}).length} matched)` : ''}
                  </summary>
                  {matchOpen[entry.classId] && (() => {
                    const table = teamsMatchTable({
                      targets: buildTargets(entry.classId) || [],
                      sections: state.sections,
                      teamsColumns: state.teamsColumns,
                      matches: state.matches,
                      columnMap: state.columnMap,
                      reviewed: Boolean(state.matchesReviewedAt),
                    });
                    const choices = matchChoices[entry.classId] || {};
                    const unread = table.filter((section) => !section.readAt).map((section) => section.sectionRef);
                    const conflicts = teamsMatchConflicts(table, choices);
                    const conflicted = new Set(conflicts.flatMap((item) => item.keys));
                    const choose = (key, value) => setMatchChoices((current) => ({ ...current, [entry.classId]: { ...current[entry.classId], [key]: value } }));
                    return (
                      <div className="tw-stack" style={{ gap: 8, marginTop: 6 }}>
                        <p className="tw-small tw-muted" style={{ margin: 0 }}>
                          If you made assignments in TEAMS yourself for some of these lessons, match each one here, so the sync writes into
                          yours instead of making a second one (which would count those grades twice). A matched assignment keeps your
                          #Count and dates; MathMaster adds only final grades and never changes a grade you entered. A lesson left on
                          &quot;New TEAMS assignment&quot; gets one from the sync. Suggestions are marked; check each before you save.
                        </p>
                        {unread.length > 0 && (
                          <div role="status" className="tw-notice" data-tone="warning">
                            MathMaster has not read TEAMS {unread.join(', ')} yet. In the MathMaster TEAMS extension, press Preview for this
                            class (it changes nothing in TEAMS), then open this again.
                          </div>
                        )}
                        {table.filter((section) => section.readAt).map((section) => (
                          <div key={section.sectionRef} className="tw-stack" style={{ gap: 6 }}>
                            <span className="tw-small tw-strong">TEAMS {section.sectionRef}: {section.columns.length} assignment{section.columns.length === 1 ? '' : 's'} read</span>
                            <ul className="tw-small" style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'grid', gap: 6 }} aria-label={`Lessons and TEAMS ${section.sectionRef} assignments for ${name}`}>
                              {section.rows.map((row) => {
                                const selectId = `teams-match-${entry.classId}-${row.key}`;
                                const value = Object.prototype.hasOwnProperty.call(choices, row.key) ? choices[row.key] : row.choice;
                                const syncedTo = row.synced ? section.columns.find((column) => column.id === row.synced) : null;
                                return (
                                  <li key={row.key} className="tw-stack" style={{ gap: 2 }} data-teams-match={row.key}>
                                    <label htmlFor={selectId} className="tw-strong" style={{ overflowWrap: 'anywhere' }}>{row.lesson}</label>
                                    {row.synced ? (
                                      <span className="tw-muted">The sync already writes to {syncedTo ? `"${syncedTo.name}"` : 'its TEAMS assignment'}.</span>
                                    ) : (
                                      <span className="tw-row" style={{ gap: 6, alignItems: 'center' }}>
                                        <select
                                          id={selectId}
                                          className="tw-input"
                                          style={{ flex: '1 1 240px', minWidth: 0, maxWidth: 420, boxSizing: 'border-box' }}
                                          value={value}
                                          disabled={isWorking}
                                          aria-invalid={conflicted.has(row.key) || undefined}
                                          onChange={(event) => choose(row.key, event.target.value)}
                                        >
                                          <option value="">New TEAMS assignment (the sync makes it)</option>
                                          {section.columns.map((column) => (
                                            <option key={column.id} value={column.id}>{column.name}{column.dueDate ? ` · due ${column.dueDate.slice(5).replace('-', '/')}` : ''}</option>
                                          ))}
                                        </select>
                                        {row.proposed && value === row.choice && <span className="tw-pill" data-tone="primary">Suggested</span>}
                                      </span>
                                    )}
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                        {conflicts.length > 0 && (
                          <div role="status" className="tw-notice" data-tone="warning">
                            {conflicts.length === 1 ? 'One TEAMS assignment is' : `${conflicts.length} TEAMS assignments are`} matched to two lessons. Choose one lesson for each.
                          </div>
                        )}
                        <div className="tw-row">
                          <button
                            type="button"
                            className="tw-btn tw-btn--sm tw-btn--primary"
                            disabled={isWorking || unread.length > 0 || conflicts.length > 0}
                            title={unread.length ? 'Preview this class in the extension first' : undefined}
                            onClick={() => saveMatches(entry, table, choices)}
                            data-teams-match-save
                          >
                            {isWorking ? 'Saving…' : 'Save matches'}
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </details>
              )}
              {linked && (
                <details
                  data-teams-sync-removals
                  onToggle={(event) => { const open = event.currentTarget.open; setRemovalOpen((current) => ({ ...current, [entry.classId]: open })); }}
                >
                  <summary className="tw-small tw-link" style={{ display: 'inline' }}>
                    Remove a lesson from TEAMS{Object.keys(state?.removals || {}).length ? ` (${Object.keys(state.removals).length} removed)` : ''}
                  </summary>
                  {removalOpen[entry.classId] && (() => {
                    const targets = buildTargets(entry.classId) || [];
                    const removable = removableTeamsTargets(state, targets);
                    const removed = describeTeamsRemovals(state, targets);
                    const choice = removalChoice[entry.classId] || '';
                    const chosen = removable.find((target) => target.key === choice);
                    const selectId = `teams-remove-${entry.classId}`;
                    return (
                      <div className="tw-stack" style={{ gap: 8, marginTop: 6 }}>
                        <p className="tw-small tw-muted" style={{ margin: 0 }}>
                          Takes the lesson&apos;s TEAMS assignment out of TEAMS. The lesson, its grades and Grade Export stay in MathMaster.
                          Only an assignment MathMaster made is removed; one you made in TEAMS is left there. If it has grades in TEAMS,
                          you confirm how many first.
                        </p>
                        <div className="tw-row" style={{ alignItems: 'flex-end' }}>
                          <label htmlFor={selectId} className="tw-small tw-strong" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 4, flex: '1 1 240px', minWidth: 0, maxWidth: 420 }}>
                            Lesson
                            <select
                              id={selectId}
                              className="tw-input"
                              style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
                              value={choice}
                              disabled={isWorking || !removable.length}
                              onChange={(event) => { setRemovalArmed(null); setRemovalChoice((current) => ({ ...current, [entry.classId]: event.target.value })); }}
                            >
                              <option value="">{removable.length ? 'Choose a lesson…' : 'No lessons to remove'}</option>
                              {removable.map((target) => <option key={target.key} value={target.key}>{target.name}</option>)}
                            </select>
                          </label>
                          {removalArmed === `${entry.classId}|${choice}` && chosen ? (
                            <>
                              <button type="button" className="tw-btn tw-btn--sm tw-btn--danger" disabled={isWorking} onClick={() => changeRemoval(entry, chosen.key, 'remove')}>
                                Yes, remove from TEAMS
                              </button>
                              <button type="button" className="tw-btn tw-btn--sm" disabled={isWorking} onClick={() => setRemovalArmed(null)}>Cancel</button>
                            </>
                          ) : (
                            <button type="button" className="tw-btn tw-btn--sm" disabled={isWorking || !chosen} onClick={() => setRemovalArmed(`${entry.classId}|${choice}`)}>
                              Remove from TEAMS
                            </button>
                          )}
                        </div>
                        {removed.length > 0 && (
                          <ul className="tw-small" style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'grid', gap: 8 }} aria-label={`Lessons removed from TEAMS for ${name}`}>
                            {removed.map((item) => {
                              const confirmId = `teams-confirm-${entry.classId}-${item.targetKey}`;
                              const typed = confirmDrafts[confirmId] ?? '';
                              const alreadyConfirmed = item.confirmCount > 0 && item.confirmedGradeCount !== null && item.confirmedGradeCount >= item.confirmCount;
                              return (
                                <li key={item.targetKey} className="tw-stack" style={{ gap: 4 }} data-teams-removal={item.targetKey}>
                                  <span className="tw-strong" style={{ overflowWrap: 'anywhere' }}>{item.lesson}</span>
                                  {item.lines.map((line) => (
                                    <span key={line.sectionRef || 'all'} className="tw-row" style={{ gap: 6 }}>
                                      <span className="tw-pill" data-tone={alreadyConfirmed && line.state === 'confirm' ? 'neutral' : line.tone}>{line.sectionRef ? `TEAMS ${line.sectionRef}` : 'TEAMS'}</span>
                                      <span>
                                        {alreadyConfirmed && line.state === 'confirm' ? 'Confirmed. Removed on the next sync.' : line.text}
                                        {line.state === 'confirm' && !alreadyConfirmed ? ` ${line.gradeCount} grade${line.gradeCount === 1 ? '' : 's'}.` : ''}
                                      </span>
                                    </span>
                                  ))}
                                  {item.confirmCount > 0 && !alreadyConfirmed && (
                                    <div className="tw-row" style={{ alignItems: 'flex-end' }}>
                                      <label htmlFor={confirmId} className="tw-small" style={{ display: 'grid', gap: 4, minWidth: 0 }}>
                                        {`Type ${item.confirmCount} to remove its ${item.totalGrades} TEAMS grade${item.totalGrades === 1 ? '' : 's'} with it`}
                                        <input
                                          id={confirmId}
                                          className="tw-input"
                                          inputMode="numeric"
                                          style={{ width: 120 }}
                                          value={typed}
                                          disabled={isWorking}
                                          onChange={(event) => setConfirmDrafts((current) => ({ ...current, [confirmId]: event.target.value }))}
                                        />
                                      </label>
                                      <button
                                        type="button"
                                        className="tw-btn tw-btn--sm tw-btn--danger"
                                        disabled={isWorking || !removalConfirmationMatches(typed, item.confirmCount)}
                                        onClick={() => changeRemoval(entry, item.targetKey, 'confirm', item.confirmCount)}
                                      >
                                        Remove with its grades
                                      </button>
                                    </div>
                                  )}
                                  <div>
                                    <button type="button" className="tw-btn tw-btn--sm" disabled={isWorking} onClick={() => changeRemoval(entry, item.targetKey, 'restore')}>
                                      Send to TEAMS again
                                    </button>
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    );
                  })()}
                </details>
              )}
            </div>
          );
        })}
      </div>
    </details>
  );
}
