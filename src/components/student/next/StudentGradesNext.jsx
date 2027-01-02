/*
 * GRADES IN THE NEW STUDENT VIEW (docs/plans/2026-12-14-student-view-design.md,
 * screens 06, 07, 08 and 10, and the phone's p06, p07, p08 and p10; the
 * build's slice 2b).
 *
 * In the place of today's StudentGradeCenter.jsx, with the props App gives
 * that one (src/app/student/next/studentNextScreen.js), on a page that draws
 * the frame only. Never drawn with the build's switch off.
 *
 * Presentational, as today's is: every number arrives in a prop or in the
 * TEAMS answer, and studentGradesView.js says which cell shows one. A grade
 * the teacher holds shows no number anywhere; "Hide grade" masks every number
 * here and, kept by the frame, on every screen that shows one.
 *
 * The laptop and tablet draw a table, one column per section, with a side
 * panel (below the tabs on a tablet); a press on a row opens that
 * assignment's grade beside a narrower table. The phone draws a list whose
 * rows open in place, and three segments. The words are the same in both.
 */
import { Suspense, lazy, useEffect, useId, useMemo, useRef, useState } from 'react';
import ExtensionNote from '../ExtensionNote.jsx';
import HiddenGradeMask from '../HiddenGradeMask.jsx';
import MyExtensions from '../MyExtensions.jsx';
import StudentGlobalNav, { STUDENT_DESTINATION } from '../StudentGlobalNav.jsx';
import TestCycleGradeBreakdown from '../TestCycleGradeBreakdown.jsx';
import WorkloadReceipt from '../WorkloadReceipt.jsx';
import { formatDateTime, studentDueText } from '../../../assignmentLifecycle';
import { LATE_PASS_OFFER, gradeRowOffersLatePass } from '../../../platform/rewards/latePassCandidates.js';
import { checkLatePassUse, spendLatePass } from '../../../platform/rewards/rewardsClient.js';
import { lateAnswerWords } from '../../../platform/student/lateAnswerWords.js';
import { LEVEL } from '../../../platform/student/navigationModel.js';
import { useTellFrameInside } from '../../../platform/student/nextView/studentFrameInside.js';
import { STUDENT_LAYOUT, useStudentFrameLayout } from '../../../platform/student/nextView/studentFrameLayout.js';
import { useGradesHidden } from '../../../platform/student/nextView/studentGradeHidden.js';
import { GRADES_TAB, RAISE_SHOWN, gradeCellFor, gradeIsHeld, missingEntries, raiseRowsFor, recoveriesFor, sectionCellsFor, statusChipFor } from '../../../platform/student/nextView/studentGradesView.js';
import { applyTodayToGradeActions, describeGradeMath, missingGradeWarning } from '../../../platform/student/studentGradeCenterModel.js';
import { CLOSED_WORK, EXIT_TICKET_SPELLED_OUT, SEE_RESULTS } from '../../../platform/student/studentWords.js';
import { lacksGradebook } from '../../../platform/rewards/practicePassWords.js';
import { TEAMS_DESTINATION, buildTeamsGradebook, resolveTeamsTarget } from '../../../platform/student/teamsGradebookModel.js';
import { TEAMS_LATE_PASS_KIND, TEAMS_PATH, buildTeamsNextSteps } from '../../../platform/student/teamsNextStepsModel.js';
import useMyLateAnswers from '../../../platform/student/useMyLateAnswers.js';
import useMyTeamsGrades from '../../../platform/student/useMyTeamsGrades.js';
import { latePassLeftText } from '../../../platform/student/nextView/studentNextWork.js';
import useStudentLatePasses from '../../../platform/student/nextView/useStudentLatePasses.js';
import '../../rewards/rewards.css';
import './studentGradesNext.css';

const UseLatePassDialog = lazy(() => import('../rewards/UseLatePassDialog.jsx'));
const StudentLatePassesNext = lazy(() => import('./StudentLatePassesNext.jsx'));
const StudentReportCardNext = lazy(() => import('./StudentReportCardNext.jsx'));
const DEFAULT_LATE_PASS = Object.freeze({
  onCheck: ({ assignmentId }) => checkLatePassUse({ assignmentId }),
  onUse: ({ assignmentId }) => spendLatePass({ assignmentId }),
});
const NO_SUMMARY = Object.freeze({ score: null, graded: 0, missing: 0, pending: 0, excused: 0, closed: 0, inProgress: [], notCountedOther: 0 });

function Chip({ chip }) {
  return <span className="sv-g-chip" data-tone={chip.tone}><span aria-hidden="true">{chip.icon} </span>{chip.text}</span>;
}

function Score({ cell, hidden }) {
  if (cell.kind === 'score' && hidden) return <HiddenGradeMask />;
  if (cell.kind === 'none') return <><span aria-hidden="true">—</span><span className="mm-visually-hidden">No grade yet</span></>;
  return cell.text;
}

/* ---------------------------------------------------------------- one assignment's grade (07, p07) */

/** What a student can do about it, and the buttons today's row has, in its order. */
function GradeActions({ entry, today, act }) {
  const actions = applyTodayToGradeActions(entry.actions || {}, today);
  const start = () => {
    if (actions.start.opensResult) act.openResult(entry.assignmentId);
    else act.start(entry.assignmentId, Number.isInteger(actions.start.questionIndex) ? actions.start.questionIndex : undefined);
  };
  return (
    <>
      {actions.waitText && <p data-wait-line className="sv-g-strong">{actions.waitText}</p>}
      <div className="sv-g-actions">
        {actions.start && <button type="button" className="sv-g-button sv-g-button--main" onClick={start}>{actions.start.label}</button>}
        {actions.viewResults && <button type="button" className="sv-g-button" onClick={() => act.openResult(entry.assignmentId)}>{SEE_RESULTS}</button>}
        {act.latePassOffered(entry) && (
          <button type="button" className="sv-g-button" data-row-late-pass="" onClick={() => act.askLatePass(entry)}><span aria-hidden="true">⏰ </span>{LATE_PASS_OFFER.useLabel}</button>
        )}
        {actions.practiceNoCredit && <button type="button" className="sv-g-button" onClick={() => act.practice(entry.assignmentId)}>{CLOSED_WORK.tryAgain}</button>}
      </div>
    </>
  );
}

function RecoveryCard({ item, onOpen }) {
  const meter = item.showMastery && Number(item.masteryRequired) > 0;
  return (
    <div className="sv-g-recovery" data-recovery={item.section}>
      <strong>{item.headline}</strong>
      <p>{item.detail}{item.endsAtLabel ? ` Open until ${item.endsAtLabel}.` : ''}</p>
      {meter && (
        <p className="sv-g-meter">
          <progress max={item.masteryRequired} value={Math.min(Number(item.masteryCorrect) || 0, item.masteryRequired)} aria-hidden="true" />
          {Number(item.masteryCorrect) || 0} of {item.masteryRequired} to unlock it
        </p>
      )}
      {onOpen && <button type="button" className="sv-g-button sv-g-button--main" onClick={() => onOpen(item)}>{item.actionLabel}</button>}
    </div>
  );
}

function GradeDetail({ entry, today, hidden, recoveries, extensionWords, late, act, headingId, children }) {
  const grade = gradeCellFor(entry);
  const cells = sectionCellsFor(entry).filter((cell) => cell.kind !== 'absent');
  return (
    <>
      {children}
      {/* The teacher's word on this grade comes first (the design's "Where every piece of today's information went"). */}
      {entry.teacherGradeText && <p data-teacher-grade className="sv-g-strong">{entry.teacherGradeText}</p>}
      {late && <p data-late-answers="">{late.sentence}</p>}
      {entry.exclusionText && !late?.headline && <p className="sv-g-quiet">{entry.exclusionText}</p>}
      <ExtensionNote words={extensionWords} />
      {cells.length > 0 && (
        <table className="sv-g-sections" aria-labelledby={headingId}>
          <thead><tr><th scope="col">Section</th><th scope="col">Score</th><th scope="col">Counts</th><th scope="col">Answered</th></tr></thead>
          <tbody>
            {cells.map((cell) => (
              <tr key={cell.key} data-section={cell.key} data-cell={cell.kind}>
                <th scope="row">{cell.key === 'dol' ? EXIT_TICKET_SPELLED_OUT : cell.label}</th>
                <td>{cell.kind === 'none' ? 'Not attempted' : cell.kind === 'excused' ? '✓ Excused (Practice Pass)' : <Score cell={cell} hidden={hidden} />}</td>
                <td>{cell.share || '—'}</td>
                <td>{cell.answered || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {!gradeIsHeld(entry) && <TestCycleGradeBreakdown entry={entry} hidden={hidden} compact />}
      <WorkloadReceipt receipt={entry.workloadReceipt} showGrade={!hidden && grade.kind === 'score'} />
      {recoveries.map((item) => <RecoveryCard key={item.key} item={item} onOpen={act.openRecovery} />)}
      <GradeActions entry={entry} today={today} act={act} />
    </>
  );
}

const closedWords = (entry) => `${studentDueText(entry.dueAt)}${entry.frozen ? ` · Closed ${formatDateTime(entry.lateDueAt)}` : ''}`;

function GradePanel({ entry, hidden, headingRef, onClose, lateWindow, ...rest }) {
  const id = useId();
  const grade = gradeCellFor(entry);
  return (
    <section className="sv-g-card sv-g-panel" aria-labelledby={id} data-grade-panel={entry.assignmentId}>
      <GradeDetail entry={entry} hidden={hidden} headingId={id} {...rest}>
        <div className="sv-g-panel__top">
          <p className="sv-g-over">{closedWords(entry)}</p>
          <button type="button" className="sv-g-close" onClick={onClose}>Close<span className="mm-visually-hidden"> this grade</span></button>
        </div>
        <h2 id={id} ref={headingRef} tabIndex={-1}>{entry.title}</h2>
        <p className="sv-g-panel__grade"><strong data-kind={grade.kind}><Score cell={grade} hidden={hidden} /></strong> <Chip chip={statusChipFor(entry, rest.recoveries, lateWindow, rest.late)} /></p>
      </GradeDetail>
    </section>
  );
}

/* ---------------------------------------------------------------- the table (06) and the list (p06) */

const COLUMNS = Object.freeze([['warmup', 'Warm-Up'], ['classwork', 'Classwork'], ['practice', 'Practice'], ['dol', 'Exit tkt']]);

function GradeTable({ caption, entries, selected, hidden, recoveries, lateWindows, lateFor, onOpen }) {
  const narrow = Boolean(selected);
  return (
    <table className="sv-g-card sv-g-table" data-narrow={narrow || undefined}>
      <caption className="mm-visually-hidden">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Assignment</th>
          {!narrow && COLUMNS.map(([key, label]) => <th key={key} scope="col">{key === 'dol' ? <abbr title="Exit ticket (DOL)">{label}</abbr> : label}</th>)}
          <th scope="col">Grade</th>
          <th scope="col">Status</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => {
          const grade = gradeCellFor(entry);
          const current = selected?.assignmentId === entry.assignmentId;
          return (
            // The whole row is a larger target for a pointer; the keyboard has its one button.
            <tr key={entry.assignmentId} data-grade-status={entry.status} data-current={current || undefined} onClick={() => onOpen(entry.assignmentId)}>
              <th scope="row">
                <button type="button" data-open-grade={entry.assignmentId} aria-expanded={current} onClick={(event) => { event.stopPropagation(); onOpen(entry.assignmentId); }}>{entry.title}</button>
              </th>
              {!narrow && sectionCellsFor(entry).map((cell) => (
                <td key={cell.key} data-section={cell.key} data-cell={cell.kind}>
                  {cell.kind === 'held' ? <><span aria-hidden="true">Held</span><span className="mm-visually-hidden">{cell.text}</span></>
                    : cell.kind === 'none' ? <><span aria-hidden="true">—</span><span className="mm-visually-hidden">Not attempted</span></>
                      : cell.kind === 'absent' ? <span className="mm-visually-hidden">None</span> : <Score cell={cell} hidden={hidden} />}
                </td>
              ))}
              <td className="sv-g-grade" data-cell={grade.kind}><Score cell={grade} hidden={hidden} /></td>
              <td><Chip chip={statusChipFor(entry, recoveriesFor(recoveries, entry.assignmentId), lateWindows.get(entry.assignmentId), lateFor(entry))} /></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function GradeList({ label, entries, open, hidden, recoveries, lateWindows, lateFor, todayByAssignment, extensionWordsByAssignmentId, onOpen, act }) {
  const id = useId();
  return (
    <ul className="sv-g-card sv-g-list" aria-label={label}>
      {entries.map((entry) => {
        const grade = gradeCellFor(entry);
        const mine = recoveriesFor(recoveries, entry.assignmentId);
        const isOpen = open === entry.assignmentId;
        const bodyId = `${id}-${entry.assignmentId}`;
        return (
          <li key={entry.assignmentId} data-grade-status={entry.status}>
            <button type="button" className="sv-g-list__row" data-open-grade={entry.assignmentId} aria-expanded={isOpen} aria-controls={isOpen ? bodyId : undefined} onClick={() => onOpen(entry.assignmentId)}>
              <span className="sv-g-list__name"><span id={`${bodyId}-name`}>{entry.title}</span><Chip chip={statusChipFor(entry, mine, lateWindows.get(entry.assignmentId), lateFor(entry))} /></span>
              <span className="sv-g-grade" data-cell={grade.kind}><Score cell={grade} hidden={hidden} /></span>
              <span className="sv-g-turn" aria-hidden="true">›</span>
            </button>
            {isOpen && (
              <div id={bodyId} className="sv-g-list__body">
                <GradeDetail entry={entry} hidden={hidden} headingId={`${bodyId}-name`} recoveries={mine} today={todayByAssignment?.[entry.assignmentId] || null} extensionWords={extensionWordsByAssignmentId[entry.assignmentId] || null} late={lateFor(entry)} act={act}>
                  <p className="sv-g-over">{closedWords(entry)}</p>
                </GradeDetail>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* ---------------------------------------------------------------- the numbers */

function HideGrade({ hidden, onToggle, compact = false }) {
  const verb = hidden ? 'Show' : 'Hide';
  return (
    <button type="button" className={`sv-g-button${compact ? ' sv-g-hide' : ''}`} data-hide-grade="" onClick={onToggle}>
      <span aria-hidden="true">{hidden ? '👁 ' : '🙈 '}</span>{compact ? <span>{verb}<span className="mm-visually-hidden"> grade</span></span> : `${verb} grade`}
    </button>
  );
}

function Numbers({ summary, teams, gradebook, hidden, onToggleHidden, courseLine, onShowMissing, compact }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const math = describeGradeMath(summary);
  const warning = missingGradeWarning(summary);
  const number = (value) => (hidden ? <HiddenGradeMask /> : value);
  const checked = gradebook?.asOfLabel && <p className="sv-g-quiet">TEAMS checked {gradebook.asOfLabel}</p>;
  const missingWords = warning && (
    <p className="sv-g-warn" data-missing-warning="">{warning.text}{onShowMissing && <> <button type="button" className="sv-g-link" data-show-missing="" onClick={onShowMissing}>{warning.actionLabel}</button></>}</p>
  );
  const counts = `${summary.graded} graded · ${summary.missing} missing · ${summary.pending} pending`;
  return (
    <section className="sv-g-card sv-g-numbers" aria-labelledby={`${id}-name`} data-grade-numbers="">
      <h2 id={`${id}-name`} className={compact ? 'mm-visually-hidden' : undefined}>{courseLine}</h2>
      <div className="sv-g-numbers__row">
        <dl>
          <div data-number="mathmaster"><dt>MathMaster</dt><dd>{summary.score === null ? 'No graded work yet' : number(`${summary.score}%`)}</dd></div>
          {gradebook && <div data-number="teams"><dt>Report card <span className="sv-g-source">TEAMS</span></dt><dd>{gradebook.average === null ? 'No average yet' : number(gradebook.average)}</dd></div>}
          {gradebook?.projected && <div data-number="projected"><dt>Projected <span className="sv-g-source">TEAMS</span></dt><dd>{number(gradebook.projected.text)}</dd></div>}
        </dl>
        <HideGrade hidden={hidden} onToggle={onToggleHidden} compact={compact} />
      </div>
      {/* Never a projected number without its sentence, which is the server's; a phone has it in a few words, and all of it
          with how the numbers are figured (p06: one compact line). */}
      {gradebook?.projected && !hidden && <p className="sv-g-quiet" data-projected-words="">{(!compact && gradebook.projected.disclaimer) || 'Projected is an estimate, not your grade.'}</p>}
      {!compact && checked}
      {teams?.status === 'none' && teams.reason && <p className="sv-g-quiet" data-teams-grade-none="">{teams.reason}</p>}
      {teams?.status === 'error' && <p className="sv-g-quiet" role="status" data-teams-grade-error="">Your TEAMS grade did not load. <button type="button" className="sv-g-link" onClick={() => teams.reload?.()}>Try again</button></p>}
      {!compact && <p className="sv-g-quiet">MathMaster: {counts}</p>}
      {!compact && missingWords}
      <button type="button" className="sv-g-link" aria-expanded={open} onClick={() => setOpen((was) => !was)}>How these are figured</button>
      {open && (
        <div className="sv-g-math" data-grade-math="">
          {compact && <>{missingWords}<p>{counts}</p>{!hidden && gradebook?.projected?.disclaimer && <p>{gradebook.projected.disclaimer}</p>}{checked}</>}
          {hidden ? <p>Your grade is hidden. Press Show grade to see how it is figured.</p> : <><p><strong>{math.headline}</strong></p>{math.lines.map((line) => <p key={line}>{line}</p>)}</>}
          {gradebook && <p>The report card number is your average in TEAMS. It is the grade on your report card.</p>}
        </div>
      )}
    </section>
  );
}

/* ---------------------------------------------------------------- ways to raise it (08, p08) */

function RaiseButton({ row, act, main = false }) {
  if (row.way.action === 'none') return null;
  const open = () => (row.opportunity && act.openRecovery ? act.openRecovery(row.opportunity) : act.way(row.way));
  return (
    <button type="button" className={`sv-g-button${main ? ' sv-g-button--main' : ''}`} data-way-kind={row.way.kind} onClick={open}>
      {row.way.actionLabel}<span className="mm-visually-hidden">: {row.heading}</span>
    </button>
  );
}

function RaiseShort({ rows, act, onSeeAll }) {
  const id = useId();
  if (!rows) return null;
  return (
    <section className="sv-g-card" aria-labelledby={id} data-raise-short="">
      <h2 id={id}>Raise my grade <span className="sv-g-count">{rows.length}</span></h2>
      {rows.length === 0 ? <p className="sv-g-quiet">You're all caught up. Nothing to make up right now.</p> : (
        <ul className="sv-g-ways">
          {rows.slice(0, RAISE_SHOWN).map((row) => (
            <li key={row.way.id} data-urgency={row.way.urgency}>
              <span><strong>{row.heading}</strong><span className="sv-g-way">{row.short}</span></span>
              <RaiseButton row={row} act={act} />
            </li>
          ))}
        </ul>
      )}
      {rows.length > 0 && <button type="button" className="sv-g-link" onClick={onSeeAll}>{rows.length > RAISE_SHOWN ? `See all ${rows.length}` : 'See how each one works'}</button>}
    </section>
  );
}

function RaiseAll({ rows, act }) {
  if (!rows?.length) return <p className="sv-g-card sv-g-empty">You're all caught up. Nothing to make up right now.</p>;
  const recoveries = rows.filter((row) => row.opportunity);
  const others = rows.filter((row) => !row.opportunity);
  return (
    <div className="sv-g-raise">
      {recoveries.length > 0 && (
        <section aria-label="Recoveries">
          <h2>Recoveries</h2>
          <ul className="sv-g-card sv-g-ways">
            {recoveries.map((row) => (
              <li key={row.way.id}>
                <div><strong>{row.heading}</strong><RecoveryCard item={row.opportunity} onOpen={act.openRecovery} /></div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {others.length > 0 && (
        <section aria-label={recoveries.length ? 'Other ways' : 'Ways to raise your grade'}>
          <h2>{recoveries.length ? 'Other ways' : 'Ways to raise your grade'}</h2>
          <ul className="sv-g-card sv-g-ways">
            {others.map((row) => (
              <li key={row.way.id} data-urgency={row.way.urgency} data-way-waiting={row.way.action === 'none' || undefined}>
                <span>{row.way.text}</span><RaiseButton row={row} act={act} main />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- the tabs */

function Tabs({ tabs, current, onChoose, panelId, phone }) {
  const list = useRef(null);
  const move = (event) => {
    const at = tabs.findIndex((tab) => tab.id === current);
    const to = { ArrowRight: (at + 1) % tabs.length, ArrowLeft: (at - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    onChoose(tabs[to].id);
    list.current?.querySelectorAll('[role="tab"]')[to]?.focus();
  };
  return (
    <div ref={list} role="tablist" aria-label="Grades" className={phone ? 'sv-g-segments' : 'sv-g-tabs'} onKeyDown={move}>
      {tabs.map((tab) => (
        <button key={tab.id} type="button" role="tab" id={`${panelId}-${tab.id}`} data-grades-tab={tab.id} aria-selected={tab.id === current} aria-controls={panelId} tabIndex={tab.id === current ? 0 : -1} onClick={() => onChoose(tab.id)}>
          {tab.label}{tab.count === undefined ? null : <span className="sv-g-count"> {tab.count}</span>}
        </button>
      ))}
    </div>
  );
}

export default function StudentGradesNext({
  gradeCenter, supportPresentation = {}, onOpenResult = null, onPractice = null, onStart = null, todayByAssignment = null,
  waysToRaise = undefined, onWayAction = null, whatChangedPanel = null, extensionWordsByAssignmentId = {}, onNavigate = null, onLogout = null,
  watchLateAnswers = undefined, // for tests, as today's Grades has it (useMyLateAnswers.js)
  studentId = null, teamsGrades = undefined, recoveryOpportunities = [], onOpenRecovery = null, latePass = DEFAULT_LATE_PASS, latePassesHeld = 0,
  // The new view's own: what the Late Passes tab reads (useStudentLatePasses.js).
  next = null, // the mount's (App.jsx): the student, and My Rewards' own Late Pass answers
  latePassTab = next?.latePass ? { ...next.latePass, passes: next.rewardWallet?.latePasses, student: next.student } : null,
}) {
  const layout = useStudentFrameLayout();
  const phone = layout === STUDENT_LAYOUT.PHONE;
  const [hidden, toggleHidden] = useGradesHidden(studentId);
  const waitingAnswers = useMyLateAnswers(studentId, watchLateAnswers);
  const lateFor = (entry) => lateAnswerWords(entry, waitingAnswers[entry.assignmentId]);
  const loadedTeams = useMyTeamsGrades({ studentId, enabled: teamsGrades === undefined });
  const teams = teamsGrades === undefined ? loadedTeams : teamsGrades;
  const [classId, setClassId] = useState(null);
  const classes = teams?.grades?.classes || [];
  const shown = classes.find((entry) => entry.classId === classId) || classes[0] || null;
  const gradebook = useMemo(() => buildTeamsGradebook(shown, { now: new Date() }), [shown]);

  const [tab, setTab] = useState(GRADES_TAB.ALL);
  // The phone's Missing is a filter on All, and its past marking periods are the last row of All.
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [latePassFor, setLatePassFor] = useState(null);
  const latePassUsed = useRef(false);
  const [passes, reloadPasses] = useStudentLatePasses(latePassTab);
  const hideCountdowns = supportPresentation.hideCountdowns === true;
  const lateWindows = useMemo(() => new Map((passes?.windows || []).map((entry) => [entry.assignmentId, { left: latePassLeftText(entry, { hideCountdowns }) }])), [passes, hideCountdowns]);
  // What a pass could add is only what the TEAMS answer promises for that lesson.
  const latePassGains = useMemo(() => Object.fromEntries((passes ? buildTeamsNextSteps(shown, { now: new Date() })?.stepsFor(TEAMS_PATH.IMPACT) || [] : [])
    .filter((step) => step.kind === TEAMS_LATE_PASS_KIND && step.gainLabel).map((step) => [step.action.target.assignmentId, step.gainLabel])), [passes, shown]);
  const panelId = useId();
  const page = useRef(null);
  const headingRef = useRef(null);

  const { periodGroups = [], currentPeriod, currentSummary, pastPeriodGroups = [], courseLabel, entriesByAssignmentId = {} } = gradeCenter || {};
  const entries = periodGroups.find((group) => group.period.isCurrent)?.entries || [];
  const past = pastPeriodGroups.filter((group) => group.entries.length > 0);
  const missing = missingEntries(entries);
  const summary = currentSummary || NO_SUMMARY;
  const rows = raiseRowsFor(waysToRaise, recoveryOpportunities);
  const canUseLatePass = Boolean(latePass?.onCheck && latePass?.onUse);

  const currentIds = new Set(entries.map((entry) => entry.assignmentId));
  const act = {
    openResult: (id) => onOpenResult?.(id),
    practice: (id) => onPractice?.(id),
    start: (id, questionIndex) => (questionIndex === undefined ? onStart?.(id) : onStart?.(id, questionIndex)),
    way: (way) => onWayAction?.(way),
    openRecovery: onOpenRecovery,
    // As today: closed work of the current marking period, for a student who holds a pass. Pressing it only asks.
    latePassOffered: (entry) => canUseLatePass && latePassesHeld > 0 && currentIds.has(entry.assignmentId) && gradeRowOffersLatePass({ entry, passesHeld: latePassesHeld }),
    askLatePass: (entry) => setLatePassFor({ assignmentId: entry.assignmentId, title: entry.title || 'this assignment' }),
  };
  // The TEAMS card's buttons, as today's Grades sends them (StudentGradeCenter.jsx openTeamsWork).
  const openTeamsWork = (action) => {
    if (action?.target?.kind === TEAMS_LATE_PASS_KIND) {
      if (canUseLatePass && action.target.assignmentId) setLatePassFor({ assignmentId: action.target.assignmentId, title: action.target.title || 'this lesson' });
      return;
    }
    const go = resolveTeamsTarget(action?.target, { recoveries: recoveryOpportunities });
    if (!go) return;
    if (go.destination === TEAMS_DESTINATION.RECOVERY && onOpenRecovery) onOpenRecovery(go.opportunity);
    else if (go.destination === TEAMS_DESTINATION.ASSIGNMENT) onStart?.(go.assignmentId, undefined, { section: go.section });
    else onOpenResult?.(go.assignmentId);
  };

  const tabs = [
    { id: GRADES_TAB.ALL, label: 'All', count: entries.length },
    { id: GRADES_TAB.RAISE, label: 'Raise my grade', count: rows ? rows.length : undefined },
    ...(phone ? [] : [{ id: GRADES_TAB.MISSING, label: 'Missing', count: missing.length }]),
    // A district with no gradebook sync has no report card to show here.
    ...(globalThis.__SCREENS_FOLLOW_DISTRICT__ && lacksGradebook() ? [] : [{ id: GRADES_TAB.TEAMS, label: phone ? 'Report card' : 'Report card (TEAMS)' }]),
    ...(phone || !passes ? [] : [{ id: GRADES_TAB.PASSES, label: 'Late Passes', count: passes.held }]),
    ...(phone || !past.length ? [] : [{ id: GRADES_TAB.PAST, label: 'Past marking periods' }]),
  ];
  // A window that narrows takes a laptop-only tab to its place on the phone.
  const current = tabs.some((entry) => entry.id === tab) ? tab : GRADES_TAB.ALL;
  const filtered = phone && (onlyMissing || tab === GRADES_TAB.MISSING) && missing.length > 0;
  const choose = (id) => { setTab(id); setOpenId(null); setOnlyMissing(false); };

  const selected = !phone && openId ? entriesByAssignmentId[openId] || null : null;
  const close = () => {
    const id = openId;
    setOpenId(null);
    // Back to the row it came from.
    window.requestAnimationFrame(() => page.current?.querySelector(`[data-open-grade="${CSS.escape(String(id))}"]`)?.focus());
  };
  const open = (id) => { if (id === openId) close(); else setOpenId(id); };
  useTellFrameInside({ level: LEVEL.GRADES, title: selected?.title || null, onUp: close });
  // The grade that just opened is what the student asked for: the keyboard and a screen reader go to its name.
  useEffect(() => { if (selected) headingRef.current?.focus({ preventScroll: layout === STUDENT_LAYOUT.WIDE }); }, [selected?.assignmentId, layout]); // eslint-disable-line react-hooks/exhaustive-deps
  const onKeyDown = (event) => { if (event.key === 'Escape' && selected && !latePassFor && !event.defaultPrevented) { event.preventDefault(); close(); } };

  const listProps = { hidden, recoveries: recoveryOpportunities, lateWindows, lateFor, onOpen: open };
  const grades = (list, caption) => (phone
    ? <GradeList {...listProps} label={caption} entries={list} open={openId} todayByAssignment={todayByAssignment} extensionWordsByAssignmentId={extensionWordsByAssignmentId} act={act} />
    : <GradeTable {...listProps} caption={caption} entries={list} selected={selected} />);
  const pastGroups = past.map((group) => (
    <section key={group.period.id} aria-labelledby={`${panelId}-${group.period.id}`}>
      <h2 id={`${panelId}-${group.period.id}`} className="sv-g-period">{group.period.label} <span className="sv-g-quiet">{group.summary.score === null ? 'No grade yet' : hidden ? <HiddenGradeMask /> : `${group.summary.score}%`}{group.period.archived ? ' · Closed' : ''}</span></h2>
      {grades(group.entries, `Grades, ${group.period.label}`)}
    </section>
  ));
  const numbers = (
    <Numbers
      summary={summary} teams={teams} gradebook={gradebook} hidden={hidden} onToggleHidden={toggleHidden} compact={phone}
      courseLine={[courseLabel, currentPeriod?.label].filter(Boolean).join(' · ') || 'MathMaster'}
      onShowMissing={missing.length ? () => { if (phone) { setTab(GRADES_TAB.ALL); setOnlyMissing(true); } else choose(GRADES_TAB.MISSING); } : null}
    />
  );
  const raise = <RaiseShort rows={rows} act={act} onSeeAll={() => choose(GRADES_TAB.RAISE)} />;

  const all = (
    <>
      {phone && missing.length > 0 && (
        <div className="sv-g-filter">
          <span className="sv-g-quiet">Tap a grade to see its sections.</span>
          <button type="button" className="sv-g-button" data-missing-filter="" aria-pressed={filtered} onClick={() => { setTab(GRADES_TAB.ALL); setOnlyMissing(!filtered); setOpenId(null); }}><span aria-hidden="true">✕ </span>Missing {missing.length}</button>
        </div>
      )}
      {entries.length > 0 && grades(filtered ? missing : entries, `Grades, ${currentPeriod?.label || 'this marking period'}`)}
      {entries.length === 0 && <p className="sv-g-card sv-g-empty"><strong>No grades yet.</strong> Anything your teacher publishes shows up here with its grade as soon as you start it.</p>}
      {phone && past.length > 0 && <details className="sv-g-card sv-g-past"><summary>Past marking periods</summary>{pastGroups}</details>}
      {!selected && <><MyExtensions wordsByAssignmentId={extensionWordsByAssignmentId} />{whatChangedPanel}</>}
    </>
  );
  const gradeNow = (id) => {
    const cell = entriesByAssignmentId[id] ? gradeCellFor(entriesByAssignmentId[id]) : null;
    if (!cell || cell.kind === 'none') return null;
    return cell.kind === 'held' ? cell.text : hidden ? <HiddenGradeMask /> : `${cell.text} now`;
  };
  const latePasses = passes && (
    <Suspense fallback={<p role="status" className="sv-g-quiet">Opening your Late Passes…</p>}>
      <StudentLatePassesNext passes={passes} gradeNow={gradeNow} gains={latePassGains} hidden={hidden} hideCountdowns={hideCountdowns} onContinue={act.start} onUse={act.askLatePass} onFinished={reloadPasses} />
    </Suspense>
  );
  const body = {
    [GRADES_TAB.ALL]: all,
    [GRADES_TAB.RAISE]: <><RaiseAll rows={rows} act={act} />{phone && latePasses}</>,
    [GRADES_TAB.PASSES]: latePasses,
    [GRADES_TAB.MISSING]: missing.length ? grades(missing, 'Missing assignments') : <p className="sv-g-card sv-g-empty">Nothing is missing.</p>,
    [GRADES_TAB.TEAMS]: gradebook ? (
      <Suspense fallback={<p role="status" className="sv-g-quiet">Opening your report card…</p>}>
        <StudentReportCardNext teams={teams} shown={shown} gradebook={gradebook} classes={classes} onChooseClass={setClassId} hidden={hidden} onAction={openTeamsWork} studentId={studentId} />
      </Suspense>
    ) : <p className="sv-g-card sv-g-empty" role="status">{teams?.status === 'none' ? teams.reason || 'There is no TEAMS grade to show yet.' : teams?.status === 'error' ? 'Your TEAMS grade did not load. Try again from the numbers on this page.' : 'Checking TEAMS…'}</p>,
    [GRADES_TAB.PAST]: pastGroups,
  }[current];
  // The numbers and the four ways stand beside the grades; the other tabs have the page's width.
  const besideGrades = ![GRADES_TAB.RAISE, GRADES_TAB.TEAMS, GRADES_TAB.PASSES].includes(current);
  const list = <div key="list" className="sv-g-body">{body}</div>;
  const side = besideGrades && !phone && (
    <div key="side" className="sv-g-side">
      {selected ? (
        <GradePanel
          entry={selected} hidden={hidden} headingRef={headingRef} onClose={close} act={act} recoveries={recoveriesFor(recoveryOpportunities, selected.assignmentId)}
          today={todayByAssignment?.[selected.assignmentId] || null} extensionWords={extensionWordsByAssignmentId[selected.assignmentId] || null} lateWindow={lateWindows.get(selected.assignmentId)} late={lateFor(selected)}
        />
      ) : <>{numbers}{raise}</>}
    </div>
  );

  const support = [supportPresentation.highContrast ? 'mathmaster-support-high-contrast' : '', supportPresentation.largeText ? 'mathmaster-support-large-text' : ''];
  return (
    <>
    {/* Today's confirm step, outside this page's own styles: it looks as it does everywhere else. */}
    {latePassFor && canUseLatePass && (
      <div className={support.filter(Boolean).join(' ') || undefined}>
        <Suspense fallback={null}>
          <UseLatePassDialog
            start={latePassFor}
            onCheck={latePass.onCheck}
            onUse={async (input) => { const result = await latePass.onUse(input); latePassUsed.current = true; return result; }}
            onClose={() => { setLatePassFor(null); if (latePassUsed.current) { latePassUsed.current = false; teams?.reload?.(); reloadPasses(); } }}
          />
        </Suspense>
      </div>
    )}
    <div
      ref={page} data-student-grades-next={layout} onKeyDown={onKeyDown}
      className={['sv-g', `sv-g--${layout}`, ...support].filter(Boolean).join(' ')}
    >
      {/* Hidden while the frame draws the places; here if the frame could not be drawn, so there is always a way out. */}
      <StudentGlobalNav current={STUDENT_DESTINATION.GRADES} onNavigate={onNavigate} onLogout={onLogout} style={{ marginBottom: 16 }} />
      {/* The frame's top bar shows the name; the page's heading is this one. */}
      <h1 className="mm-visually-hidden">Grades</h1>
      {phone && numbers}
      <div className="sv-g-head">
        <Tabs tabs={tabs} current={current} onChoose={choose} panelId={panelId} phone={phone} />
        {/* Always one press away: beside the tabs wherever the numbers' own card is not on the page. */}
        {!phone && (!besideGrades || selected) && <HideGrade hidden={hidden} onToggle={toggleHidden} />}
      </div>
      <div role="tabpanel" id={panelId} aria-labelledby={`${panelId}-${current}`} className="sv-g-main" data-beside={(besideGrades && !phone) || undefined}>
        {/* The page's order is the eye's: beside the grades on a laptop, above them on a tablet. */}
        {layout === STUDENT_LAYOUT.WIDE ? <>{list}{side}</> : <>{side}{list}</>}
      </div>
    </div>
    </>
  );
}
