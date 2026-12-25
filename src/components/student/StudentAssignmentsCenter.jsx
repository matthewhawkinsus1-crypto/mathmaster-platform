import React, { useEffect, useMemo, useState } from 'react';
import WorkloadReceipt from './WorkloadReceipt.jsx';
import { EmptyState, ProgressBar } from '../../ui/primitives';
import StudentGlobalNav, { STUDENT_DESTINATION } from './StudentGlobalNav.jsx';
import BuildStamp from './BuildStamp.jsx';
import {
  ALL_PERIODS_ID,
  ASSIGNMENT_CATEGORY,
  buildStudentAssignmentsCenter,
} from '../../platform/student/studentAssignmentsCenterModel.js';
import { MIN_TOUCH_TARGET_PX } from '../../platform/mobile/mobileInteractionFoundation.js';
import { formatDateTime, studentDueText } from '../../assignmentLifecycle';
import { RecoveryInlineNotice } from './RecoveryOpportunities.jsx';
import { readAssignmentsView, writeAssignmentsView } from '../../platform/student/assignmentsCenterMemory.js';
import { SEE_RESULTS } from '../../platform/student/studentWords.js';
import ExtensionNote from './ExtensionNote.jsx';
import { lateAnswerWords } from '../../platform/student/lateAnswerWords.js';
import useMyLateAnswers from '../../platform/student/useMyLateAnswers.js';

/*
 * THE ASSIGNMENTS CENTER.
 *
 * The reported problem, in a student's words: "I can't find the assignment I
 * finished." Home is built to surface the next action, so finished work sits
 * inside a collapsed group underneath however many active cards there are —
 * which in November is a lot of scrolling to reach the thing you came for.
 *
 * So this screen is built around finding rather than doing: four tabs, a search
 * box that ignores the tabs, and a marking-period filter that can reach back
 * into closed terms. Nothing is hidden behind progressive disclosure.
 *
 * Presentational. Every number arrives from buildStudentAssignmentsCenter,
 * which merges the dashboard model and the Grade Center model and computes no
 * grade of its own.
 */

const STATUS_TONE = {
  graded: { bg: 'var(--mm-success-bg)', color: 'var(--mm-success-text)' },
  completed: { bg: 'var(--mm-success-bg)', color: 'var(--mm-success-text)' },
  inProgress: { bg: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)' },
  pendingGrade: { bg: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)' },
  late: { bg: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)' },
  missing: { bg: 'var(--mm-error-bg)', color: 'var(--mm-error-text)' },
  practiceOnly: { bg: 'var(--mm-primary-subtle)', color: 'var(--mm-accent-text)' },
  excused: { bg: 'var(--mm-surface-control)', color: 'var(--mm-text)' },
  locked: { bg: 'var(--mm-surface-control)', color: 'var(--mm-text)' },
  notStarted: { bg: 'var(--mm-surface-control)', color: 'var(--mm-text)' },
};

// What an assignment can still earn (assignmentStanding.js `tone`).
const STANDING_TONE = {
  warning: { background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)', border: 'var(--mm-warning-border-soft)' },
  primary: { background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)', border: 'var(--mm-primary-border)' },
  success: { background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', border: 'var(--mm-success-border)' },
  neutral: { background: 'var(--mm-surface-control)', color: 'var(--mm-text)', border: 'var(--mm-border)' },
};

const control = (primary) => ({
  appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit',
  minHeight: MIN_TOUCH_TARGET_PX, padding: '10px 16px', borderRadius: 10,
  fontWeight: 900, fontSize: 'calc(14 * var(--mm-px))', cursor: 'pointer', flex: '1 1 auto',
  border: primary ? 0 : '2px solid var(--mm-border)',
  background: primary ? 'var(--mm-primary)' : 'var(--mm-surface)',
  color: primary ? 'var(--mm-on-primary)' : 'var(--mm-text)',
});

function AssignmentRow({ row, onContinue, onOpenResult, onPractice, studentId, onOpenRecovery, extensionWords = null, late = null }) {
  const tone = STATUS_TONE[row.status] || STATUS_TONE.notStarted;
  // The row's main button, which the whole card opens (index.css,
  // .mm-assignment-card): Start/Continue, else its Recovery, else its results.
  const opens = row.canContinue ? 'continue' : row.canRecover ? 'recover' : row.canViewResults ? 'results' : null;
  return (
    <article
      className="mm-assignment-card"
      data-assignment-row={row.assignmentId}
      style={{
        background: 'var(--mm-surface)', borderRadius: 12, border: '1px solid var(--mm-border)',
        padding: 16, marginBottom: 12, textAlign: 'left', minWidth: 0,
      }}
    >
      <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 200px', minWidth: 0 }}>
          {/* Under the screen's h1 with nothing between: h2 (NAV-23; it was an h3). */}
          <h2 style={{ margin: 0, fontSize: 'calc(16 * var(--mm-px))', color: 'var(--mm-text-strong)', overflowWrap: 'anywhere' }}>{row.title}</h2>
          {/* Named as one thing, because it is one thing. A student who sees
              four stages listed as four assignments starts asking which of
              them counts. */}
          {row.isTestCycle && (
            <div style={{ marginTop: 4, fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, letterSpacing: .3, textTransform: 'uppercase', color: 'var(--mm-accent-text)' }}>
              Test Cycle · Review → Test → Corrections → Retest
            </div>
          )}
          {row.testCycleDetail && (
            <div data-test-cycle-discovery={row.testCycleKey} style={{ marginTop: 4, fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text)', lineHeight: 1.45 }}>
              {row.testCycleDetail}
            </div>
          )}
          <div style={{ marginTop: 4, fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)', overflowWrap: 'anywhere' }}>
            {studentDueText(row.dueAt)}
            {row.frozen ? ` · Closed ${formatDateTime(row.lateDueAt)}` : ''}
            {/* Which term this belongs to, because the filter can be set to
                every period at once and a row then has to say where it is. */}
            {row.gradingPeriod?.label ? ` · ${row.gradingPeriod.label}` : ''}
          </div>
          {/* What it can still earn, and until when, in the same words on
              every row: late work still earns credit until its last day;
              reopened work says what it can earn and by when; a finished
              lesson says a second try is open. Nothing for work that is
              simply due later. */}
          {row.standing?.line && (
            <div
              data-standing={row.standing.standing}
              data-second-chance={row.standing.secondChance ? 'true' : undefined}
              style={{
                display: 'inline-block', marginTop: 8, padding: '5px 10px', borderRadius: 8, fontSize: 'calc(13 * var(--mm-px))', fontWeight: 800, lineHeight: 1.4, overflowWrap: 'anywhere',
                background: (STANDING_TONE[row.standing.tone] || STANDING_TONE.neutral).background,
                color: (STANDING_TONE[row.standing.tone] || STANDING_TONE.neutral).color,
                border: `1px solid ${(STANDING_TONE[row.standing.tone] || STANDING_TONE.neutral).border}`,
              }}
            >
              {row.standing.line}
            </div>
          )}
          {late && (
            <p data-late-answers="" style={{ margin: '8px 0 0', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5, color: 'var(--mm-text)' }}>{late.sentence}</p>
          )}
          <ExtensionNote words={extensionWords} />
        </div>
        <div style={{ textAlign: 'right', minWidth: 0 }}>
          {row.displayGrade !== null && (
            <div style={{ fontSize: 'clamp(calc(17 * var(--mm-px)), calc(5.5vw * var(--mm-text-scale, 1)), calc(22 * var(--mm-px)))', fontWeight: 1000, color: 'var(--mm-text-strong)' }}>{row.displayGrade}%</div>
          )}
          {row.statusLabel && (
            <span style={{ display: 'inline-block', marginTop: 4, padding: '4px 9px', borderRadius: 999, fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase', background: tone.bg, color: tone.color }}>
              {late?.headline || row.statusLabel}
            </span>
          )}
        </div>
      </div>

      {row.questionsTotal > 0 && !row.isTestCycle && (
        <div style={{ marginTop: 12 }}>
          <ProgressBar
            value={row.questionsDone}
            max={row.questionsTotal}
            label={`${row.questionsDone} of ${row.questionsTotal} question${row.questionsTotal === 1 ? '' : 's'} finished`}
          />
        </div>
      )}
      <WorkloadReceipt receipt={row.workloadReceipt} showGrade={row.displayGrade !== null} />

      {/* An open Warm-Up/DOL Recovery, with its own button: the row's Practice
          button is the assignment's practice, which never unlocks one. */}
      <div className="mm-assignment-card__above">
        <RecoveryInlineNotice opportunities={row.recovery} studentId={studentId} onOpen={onOpenRecovery} />
      </div>

      {/* Every button comes from the one "Today" rule (resolveActions): Start/
          Continue only when it lands on work open this minute, at the
          question it names; a Recovery opens the result page where it lives;
          waiting work says what it waits for; closed work is a no-credit
          retry; excused work offers its result only. */}
      <div data-row-actions={row.assignmentId} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 14 }}>
        {row.canContinue && (
          <button
            type="button"
            className={opens === 'continue' ? 'mm-assignment-card__open' : 'mm-assignment-card__above'}
            style={control(true)}
            onClick={() => onContinue?.(row.assignmentId, row.continueQuestionIndex ?? undefined)}
          >
            {row.continueLabel}
          </button>
        )}
        {row.canRecover && (
          <button type="button" className={opens === 'recover' ? 'mm-assignment-card__open' : 'mm-assignment-card__above'} style={control(true)} onClick={() => onOpenResult?.(row.assignmentId)}>
            {row.recoveryLabel}
          </button>
        )}
        {row.waitText && (
          <span data-row-wait style={{ flex: '1 1 200px', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text)', lineHeight: 1.45 }}>
            {row.waitText}
          </span>
        )}
        {row.canViewResults && (
          <button type="button" className={opens === 'results' ? 'mm-assignment-card__open' : 'mm-assignment-card__above'} style={control(!row.canContinue && !row.canRecover)} onClick={() => onOpenResult?.(row.assignmentId)}>
            {SEE_RESULTS}
          </button>
        )}
        {row.canPractice && (
          <button type="button" className="mm-assignment-card__above" style={control(false)} onClick={() => onPractice?.(row.assignmentId)}>
            {row.practiceLabel}
          </button>
        )}
        {/* Nothing to open and no wait to name (a release date not yet
            reached, say): still say so, rather than an empty row. */}
        {!row.canContinue && !row.canRecover && !row.waitText && !row.canViewResults && !row.canPractice && (
          <span style={{ fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>Not open yet — it appears here when it opens.</span>
        )}
      </div>
    </article>
  );
}

// The category tabs and the one panel they control (NAV-23).
const ASSIGNMENTS_PANEL_ID = 'assignments-panel';
const assignmentsTabId = (categoryId) => `assignments-tab-${categoryId}`;

export default function StudentAssignmentsCenter({
  dashboard,
  gradeCenter,
  gradingPeriodSettings = null,
  supportPresentation = {},
  onNavigate = null,
  onLogout = null,
  onContinue = null,
  onOpenResult = null,
  onPractice = null,
  // Open Warm-Up/DOL Recoveries by assignment id (buildStudentRecoveryDiscovery),
  // the signed-in student (for the NEW mark) and the handler that opens one.
  recoveryByAssignment = {},
  studentId = null,
  onOpenRecovery = null,
  // Why each extension was given, by assignment id (useMyExtensionReasons).
  extensionWordsByAssignmentId = {},
  // What the server reopened, by assignment id (reopenedWorkByAssignment):
  // {} while nothing is reopened, and then no row says anything of it.
  reopenedByAssignment = {},
  // Home's "at a glance" count that was pressed (assignmentStanding.js
  // ATTENTION): the list opens on exactly the work it counted. Told once.
  initialAttention = null,
  onInitialAttentionShown = null,
  // For tests: what tells this screen which late answers wait (useMyLateAnswers).
  watchLateAnswers = undefined,
}) {
  const waitingAnswers = useMyLateAnswers(studentId, watchLateAnswers);
  // As the student left them, when they come Back (assignmentsCenterMemory.js).
  const [remembered] = useState(() => readAssignmentsView(studentId));
  const [search, setSearch] = useState(remembered.search || '');
  const [periodId, setPeriodId] = useState(remembered.periodId || null);
  const [category, setCategory] = useState(
    Object.values(ASSIGNMENT_CATEGORY).includes(remembered.category) ? remembered.category : ASSIGNMENT_CATEGORY.ACTIVE,
  );
  // "Late or missing", "Due today" or "Second chances": as the student left
  // it on this entry, else what Home sent them here for.
  const [attention, setAttention] = useState(remembered.attention || initialAttention || null);
  useEffect(() => { onInitialAttentionShown?.(); }, [onInitialAttentionShown]);
  useEffect(() => { writeAssignmentsView(studentId, { search, category, periodId, attention }); }, [studentId, search, category, periodId, attention]);
  // On a phone the search and the marking period fold behind one button
  // (NAV-13, index.css); a search in progress keeps them open.
  const [filtersOpen, setFiltersOpen] = useState(false);

  const center = useMemo(() => buildStudentAssignmentsCenter({
    dashboard, gradeCenter, gradingPeriodSettings, search, periodId, category, recoveryByAssignment, reopenedByAssignment, attention,
    // The dashboard's own clock, so a row's "until …" and Home's agree.
    nowValue: dashboard?.nowValue,
  }), [dashboard, gradeCenter, gradingPeriodSettings, search, periodId, category, recoveryByAssignment, reopenedByAssignment, attention]);

  const { categories, activeCategory, activePeriodId, periodOptions, isSearching, visibleEntries, totalCount, attentionOptions, activeAttention } = center;
  const attentionShown = attentionOptions.find((option) => option.id === activeAttention) || null;
  const activeGroup = categories.find((group) => group.id === activeCategory) || null;
  // Left/Right (and Up/Down), Home and End select the neighbouring tab and
  // move focus to it.
  const moveBetweenTabs = (event) => {
    const index = categories.findIndex((group) => group.id === activeCategory);
    if (index < 0 || !categories.length) return;
    const last = categories.length - 1;
    const next = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = categories[(next + categories.length) % categories.length];
    setCategory(target.id);
    document.getElementById(assignmentsTabId(target.id))?.focus();
  };

  return (
    <div
      className={`${supportPresentation.highContrast ? 'mathmaster-support-high-contrast' : ''} ${supportPresentation.largeText ? 'mathmaster-support-large-text' : ''}`}
      style={{
        fontFamily: '"Segoe UI", sans-serif',
        background: supportPresentation.highContrast ? 'var(--mm-surface)' : 'var(--mm-surface-control)',
        minHeight: '100vh', padding: '20px 14px 48px',
      }}
    >
      <div style={{ maxWidth: 920, margin: '0 auto' }}>
        <StudentGlobalNav
          current={STUDENT_DESTINATION.ASSIGNMENTS}
          onNavigate={onNavigate}
          onLogout={onLogout}
          style={{ marginBottom: 16 }}
        />

        <header style={{ marginBottom: 14, textAlign: 'left' }}>
          <h1 style={{ margin: 0, fontSize: 'clamp(calc(20 * var(--mm-px)), calc(6vw * var(--mm-text-scale, 1)), calc(26 * var(--mm-px)))', color: 'var(--mm-primary-text)' }}>My Assignments</h1>
          <p style={{ margin: '4px 0 0', fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
            Everything your teacher has assigned you — {totalCount} assignment{totalCount === 1 ? '' : 's'}, including finished and closed work.
          </p>
        </header>

        {/* Phone only (index.css): one row instead of two until the student
            asks for the search. Laptops always show the search and period. */}
        <button
          type="button"
          className="mm-assignments-filters__toggle"
          aria-expanded={filtersOpen || Boolean(search)}
          aria-controls="assignments-filters"
          onClick={(event) => {
            if (search) return; // a search in progress stays open
            const opening = !filtersOpen;
            setFiltersOpen(opening);
            if (opening && typeof window !== 'undefined') {
              const toggleButton = event.currentTarget;
              window.requestAnimationFrame(() => {
                // Only while the student is still on the toggle: on a slow
                // device the frame can come after they have moved on (a tab
                // lost its focus to the search in CI).
                const active = document.activeElement;
                if (active && active !== toggleButton && active !== document.body) return;
                document.getElementById('assignments-search')?.focus();
              });
            }
          }}
          style={{
            appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit',
            width: '100%', minHeight: MIN_TOUCH_TARGET_PX, marginBottom: 12, padding: '9px 13px',
            borderRadius: 10, border: '2px solid var(--mm-border)', background: 'var(--mm-surface)', color: 'var(--mm-text)',
            fontWeight: 800, fontSize: 'calc(14 * var(--mm-px))', textAlign: 'left', cursor: 'pointer',
            justifyContent: 'space-between', alignItems: 'center', gap: 8,
          }}
        >
          <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <span aria-hidden="true">🔍 </span>Search · {periodOptions.find((option) => option.id === activePeriodId)?.label || 'All marking periods'}
          </span>
          <span aria-hidden="true">{filtersOpen || search ? '▴' : '▾'}</span>
        </button>
        <div
          id="assignments-filters"
          className="mm-assignments-filters"
          data-open={filtersOpen || Boolean(search) ? 'true' : 'false'}
          style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}
        >
          <label htmlFor="assignments-search" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
            Search assignments
          </label>
          <input
            id="assignments-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search all assignments by title…"
            style={{
              flex: '1 1 220px', minWidth: 0, minHeight: MIN_TOUCH_TARGET_PX,
              padding: '9px 13px', borderRadius: 10, border: '2px solid var(--mm-border)',
              fontSize: 'calc(14 * var(--mm-px))', fontFamily: 'inherit',
            }}
          />
          <label htmlFor="assignments-period" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
            Marking period
          </label>
          <select
            id="assignments-period"
            value={activePeriodId || ALL_PERIODS_ID}
            onChange={(event) => setPeriodId(event.target.value)}
            style={{
              flex: '1 1 180px', minWidth: 0, minHeight: MIN_TOUCH_TARGET_PX,
              padding: '9px 11px', borderRadius: 10, border: '2px solid var(--mm-border)',
              fontSize: 'calc(14 * var(--mm-px))', fontFamily: 'inherit', background: 'var(--mm-surface)',
            }}
          >
            {/* Past marking periods stay selectable. A closed term is exactly
                where a student goes looking for old work. */}
            {periodOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}{option.archived ? ' (closed)' : ''} · {option.count}
              </option>
            ))}
            <option value={ALL_PERIODS_ID}>All marking periods · {totalCount}</option>
          </select>
        </div>

        {/* THE THREE QUESTIONS A STUDENT COMES HERE WITH: what is late or
            missing, what is due today, what can still be raised. One press
            shows exactly that work, wherever it is filed; pressing it again
            (or "Show everything") goes back to the tabs. Offered only when
            something answers it, so a caught-up student sees none of this. */}
        {attentionOptions.length > 0 && (
          <div role="group" aria-label="Show only" data-attention-filters style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {attentionOptions.map((option) => {
              const active = option.id === activeAttention;
              return (
                <button
                  key={option.id}
                  type="button"
                  data-attention={option.id}
                  aria-pressed={active}
                  onClick={() => setAttention(active ? null : option.id)}
                  style={{
                    appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit',
                    minHeight: MIN_TOUCH_TARGET_PX, padding: '8px 14px', borderRadius: 12, cursor: 'pointer',
                    display: 'inline-flex', alignItems: 'center', gap: 8, flex: '1 1 150px',
                    border: `2px solid ${active ? 'var(--mm-primary)' : 'var(--mm-border-strong)'}`,
                    background: active ? 'var(--mm-primary)' : 'var(--mm-surface)',
                    color: active ? 'var(--mm-on-primary)' : 'var(--mm-text-strong)',
                    fontWeight: 900, fontSize: 'calc(14 * var(--mm-px))', textAlign: 'left',
                  }}
                >
                  <span style={{ fontSize: 'calc(20 * var(--mm-px))', lineHeight: 1 }}>{option.count}</span>
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {isSearching ? (
          <p style={{ margin: '0 0 12px', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-primary-text)' }}>
            {/* Search deliberately reaches past the tabs and the period filter,
                so it says so — otherwise the counts above look wrong. */}
            {visibleEntries.length} result{visibleEntries.length === 1 ? '' : 's'} across every tab and marking period.
          </p>
        ) : attentionShown ? (
          // One of the three questions is chosen: it reaches across the tabs,
          // like search, so the tabs step aside and the way back is one press.
          <div data-attention-shown={attentionShown.id} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', margin: '0 0 12px', textAlign: 'left' }}>
            <p role="status" style={{ margin: 0, flex: '1 1 220px', fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.5, fontWeight: 800, color: 'var(--mm-primary-text)' }}>
              {attentionShown.label}: {attentionShown.count} assignment{attentionShown.count === 1 ? '' : 's'}, from every tab and marking period. <span style={{ fontWeight: 700, color: 'var(--mm-text-muted)' }}>{attentionShown.hint}</span>
            </p>
            <button type="button" data-attention-clear onClick={() => setAttention(null)} style={{ ...control(false), flex: '0 1 auto' }}>Show everything</button>
          </div>
        ) : (
          // Real tabs (NAV-23): each controls the one panel below; the selected
          // tab is the one Tab stop, and the arrow keys, Home and End move
          // between them (and select, as the pattern's automatic activation).
          <div role="tablist" aria-label="Assignment categories" onKeyDown={moveBetweenTabs} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {categories.map((group) => {
              const active = group.id === activeCategory;
              return (
                <button
                  key={group.id}
                  id={assignmentsTabId(group.id)}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={ASSIGNMENTS_PANEL_ID}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setCategory(group.id)}
                  style={{
                    appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit',
                    minHeight: MIN_TOUCH_TARGET_PX, padding: '9px 14px', borderRadius: 999,
                    border: `2px solid ${active ? '#1a73e8' : 'var(--mm-border)'}`,
                    background: active ? '#1a73e8' : 'var(--mm-surface)',
                    color: active ? '#fff' : 'var(--mm-text)',
                    fontWeight: 900, fontSize: 'calc(13 * var(--mm-px))', cursor: 'pointer',
                  }}
                >
                  {group.label} · {group.count}
                </button>
              );
            })}
          </div>
        )}

        <div
          id={ASSIGNMENTS_PANEL_ID}
          role={isSearching || attentionShown ? undefined : 'tabpanel'}
          aria-labelledby={isSearching || attentionShown ? undefined : assignmentsTabId(activeCategory)}
        >
        {!isSearching && !attentionShown && activeGroup?.hint && (
          <p style={{ margin: '0 0 12px', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.5, color: 'var(--mm-text-muted)' }}>{activeGroup.hint}</p>
        )}

        {visibleEntries.length === 0 ? (
          <EmptyState
            icon={isSearching ? '🔍' : '📄'}
            title={isSearching ? 'No assignments match that search' : 'Nothing in this group'}
            message={isSearching
              ? 'Try part of the title instead. Search looks through every tab and every marking period, including closed ones.'
              : 'Try another tab, or switch the marking period filter to All marking periods to see older work.'}
          />
        ) : (
          visibleEntries.map((row) => (
            <AssignmentRow
              key={row.assignmentId}
              row={row}
              extensionWords={extensionWordsByAssignmentId[row.assignmentId] || null}
              onContinue={onContinue}
              onOpenResult={onOpenResult}
              onPractice={onPractice}
              studentId={studentId}
              onOpenRecovery={onOpenRecovery}
              late={lateAnswerWords(row.gradeEntry, waitingAnswers[row.assignmentId])}
            />
          ))
        )}
        </div>

        <BuildStamp />
      </div>
    </div>
  );
}
