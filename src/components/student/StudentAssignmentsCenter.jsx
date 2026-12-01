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
import { formatDateTime, formatRemainingTime, studentDueText } from '../../assignmentLifecycle';
import { RecoveryInlineNotice } from './RecoveryOpportunities.jsx';
import { readAssignmentsView, writeAssignmentsView } from '../../platform/student/assignmentsCenterMemory.js';
import { SEE_RESULTS } from '../../platform/student/studentWords.js';
import ExtensionNote from './ExtensionNote.jsx';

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

const control = (primary) => ({
  appearance: 'none', WebkitAppearance: 'none', fontFamily: 'inherit',
  minHeight: MIN_TOUCH_TARGET_PX, padding: '10px 16px', borderRadius: 10,
  fontWeight: 900, fontSize: 'calc(14 * var(--mm-px))', cursor: 'pointer', flex: '1 1 auto',
  border: primary ? 0 : '2px solid var(--mm-border)',
  background: primary ? 'var(--mm-primary)' : 'var(--mm-surface)',
  color: primary ? 'var(--mm-on-primary)' : 'var(--mm-text)',
});

function AssignmentRow({ row, onContinue, onOpenResult, onPractice, studentId, onOpenRecovery, extensionWords = null }) {
  const tone = STATUS_TONE[row.status] || STATUS_TONE.notStarted;
  return (
    <article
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
            {row.frozen
              ? ` · Closed ${formatDateTime(row.lateDueAt)}`
              : row.lifecycle?.isLate
                ? ` · Closes in ${formatRemainingTime(row.lifecycle.millisecondsRemaining)}`
                : ''}
            {/* Which term this belongs to, because the filter can be set to
                every period at once and a row then has to say where it is. */}
            {row.gradingPeriod?.label ? ` · ${row.gradingPeriod.label}` : ''}
          </div>
          <ExtensionNote words={extensionWords} />
        </div>
        <div style={{ textAlign: 'right', minWidth: 0 }}>
          {row.displayGrade !== null && (
            <div style={{ fontSize: 'clamp(calc(17 * var(--mm-px)), calc(5.5vw * var(--mm-text-scale, 1)), calc(22 * var(--mm-px)))', fontWeight: 1000, color: 'var(--mm-text-strong)' }}>{row.displayGrade}%</div>
          )}
          {row.statusLabel && (
            <span style={{ display: 'inline-block', marginTop: 4, padding: '4px 9px', borderRadius: 999, fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase', background: tone.bg, color: tone.color }}>
              {row.statusLabel}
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
      <RecoveryInlineNotice opportunities={row.recovery} studentId={studentId} onOpen={onOpenRecovery} />

      {/* Every button comes from the one "Today" rule (resolveActions): Start/
          Continue only when it lands on work open this minute, at the
          question it names; a Recovery opens the result page where it lives;
          waiting work says what it waits for; closed work is a no-credit
          retry; excused work offers its result only. */}
      <div data-row-actions={row.assignmentId} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 14 }}>
        {row.canContinue && (
          <button
            type="button"
            style={control(true)}
            onClick={() => onContinue?.(row.assignmentId, row.continueQuestionIndex ?? undefined)}
          >
            {row.continueLabel}
          </button>
        )}
        {row.canRecover && (
          <button type="button" style={control(true)} onClick={() => onOpenResult?.(row.assignmentId)}>
            {row.recoveryLabel}
          </button>
        )}
        {row.waitText && (
          <span data-row-wait style={{ flex: '1 1 200px', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text)', lineHeight: 1.45 }}>
            {row.waitText}
          </span>
        )}
        {row.canViewResults && (
          <button type="button" style={control(!row.canContinue && !row.canRecover)} onClick={() => onOpenResult?.(row.assignmentId)}>
            {SEE_RESULTS}
          </button>
        )}
        {row.canPractice && (
          <button type="button" style={control(false)} onClick={() => onPractice?.(row.assignmentId)}>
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
}) {
  // As the student left them, when they come Back (assignmentsCenterMemory.js).
  const [remembered] = useState(() => readAssignmentsView(studentId));
  const [search, setSearch] = useState(remembered.search || '');
  const [periodId, setPeriodId] = useState(remembered.periodId || null);
  const [category, setCategory] = useState(
    Object.values(ASSIGNMENT_CATEGORY).includes(remembered.category) ? remembered.category : ASSIGNMENT_CATEGORY.ACTIVE,
  );
  useEffect(() => { writeAssignmentsView(studentId, { search, category, periodId }); }, [studentId, search, category, periodId]);
  // On a phone the search and the marking period fold behind one button
  // (NAV-13, index.css); a search in progress keeps them open.
  const [filtersOpen, setFiltersOpen] = useState(false);

  const center = useMemo(() => buildStudentAssignmentsCenter({
    dashboard, gradeCenter, gradingPeriodSettings, search, periodId, category, recoveryByAssignment,
  }), [dashboard, gradeCenter, gradingPeriodSettings, search, periodId, category, recoveryByAssignment]);

  const { categories, activeCategory, activePeriodId, periodOptions, isSearching, visibleEntries, totalCount } = center;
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
        fontSize: supportPresentation.largeText ? '120%' : undefined,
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

        {isSearching ? (
          <p style={{ margin: '0 0 12px', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-primary-text)' }}>
            {/* Search deliberately reaches past the tabs and the period filter,
                so it says so — otherwise the counts above look wrong. */}
            {visibleEntries.length} result{visibleEntries.length === 1 ? '' : 's'} across every tab and marking period.
          </p>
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
          role={isSearching ? undefined : 'tabpanel'}
          aria-labelledby={isSearching ? undefined : assignmentsTabId(activeCategory)}
        >
        {!isSearching && activeGroup?.hint && (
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
            />
          ))
        )}
        </div>

        <BuildStamp />
      </div>
    </div>
  );
}
