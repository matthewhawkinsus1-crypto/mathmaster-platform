import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { deriveDomainReadiness, resolveAdaptiveRigorFromProfile } from '../../platform/rigor/courseRigor.js';
import { courseLabel, courseLevelLabel, resolveStudentCourseContext } from '../../../functions/shared/classModel.mjs';
import { collectStudentEvidence } from '../../masteryEngine.js';
import { evidenceRowsToEvents } from '../../platform/profile/legacyEvidenceAdapter.js';
import SupportProfileEditor from './SupportProfileEditor.jsx';
import { buildStudentLearningProfile } from '../../platform/profile/studentLearningProfile.js';
import { adaptLegacyMasteryToPhase5 } from '../../platform/profile/legacyMasteryAdapter.js';
import StudentPerformanceBadge from '../common/StudentPerformanceBadge.jsx';
import StudentNameLink from '../common/StudentNameLink.jsx';
import StudentLearningProfileView from './StudentLearningProfileView.jsx';
import AdaptationReport from './AdaptationReport.jsx';
import { fetchEvidenceEventsForTeacher } from '../../platform/history/evidencePersistence.js';
import { buildWeeklyPathPlan } from '../../platform/path/weeklyPathPlan.js';
import { weekStartsOnFor } from '../../platform/path/weeklyPathGoal.js';
import { compareStudentsByName, formatStudentName, studentSearchText } from '../../platform/studentName';
import MyMathPathApp from '../student/MyMathPathApp.jsx';
import { buildStudentPathOptions } from '../../platform/path/studentPathOptions.js';
import { overridesForClassContext, storedPacingForClassContext, storedWeeklyGoalForClassContext } from '../../platform/path/pathStore.js';
import { assignmentIsForStudent } from '../../assignmentLifecycle.js';
import StudentAssignmentsList from './StudentAssignmentsList.jsx';
import { useClassPracticePasses } from '../../platform/rewards/useClassPracticePasses.js';
import { tabKeyTarget } from '../../platform/interaction/tabListKeys.js';
import './teacherWorkspace.css';

const tabButton = (active) => ({
  padding: '8px 11px', border: active ? '1px solid #1a73e8' : '1px solid var(--mm-border)', borderRadius: 8,
  background: active ? 'var(--mm-primary-soft)' : 'var(--mm-surface)', color: active ? 'var(--mm-primary-text)' : 'var(--mm-text)', fontWeight: 800, cursor: 'pointer',
});

// A STUDENT'S DETAIL PAGE CHOOSES ITS VIEW FROM A TAB LIST (TT27, fifth slice). The seven views were plain buttons:
// which one was showing was said by colour alone, so a screen reader heard seven buttons and never which view it was
// in, and each was a Tab stop on the way to the view itself. They are tabs now, as Live Class's and the administrator's
// sections are (platform/interaction/tabListKeys.js): the selected one is the one Tab stop and says it is selected;
// Left, Right, Home and End move focus between them without choosing; Enter, Space and a click choose; and the view
// under them is a tab panel named by its tab. The buttons look as they did.
export const STUDENT_DETAIL_VIEWS = Object.freeze([
  ['overview', 'Overview'],
  ['profile', 'Learning Profile'],
  ['progress', 'Progress'],
  ['assignments', 'Assignments'],
  ['path', 'My Math Path'],
  ['supports', 'Supports'],
  ['account', 'Account'],
]);
export const STUDENT_DETAIL_PANEL_ID = 'student-detail-panel';
export const studentDetailTabId = (view) => `student-detail-tab-${view}`;
export const moveBetweenStudentDetailTabs = (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const tabs = [...event.currentTarget.querySelectorAll('[role="tab"]')];
  const from = tabs.indexOf(event.target);
  if (from < 0) return;
  const to = tabKeyTarget(event.key, from, tabs.length);
  if (to === null) return;
  event.preventDefault();
  tabs[to].focus();
};

/** The row of views above a student's detail page, as a tab list. */
export function StudentDetailTabs({ active, onSelect }) {
  return (
    <div role="tablist" aria-label="Student details" onKeyDown={moveBetweenStudentDetailTabs} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
      {STUDENT_DETAIL_VIEWS.map(([view, label]) => (
        <button
          type="button"
          key={view}
          role="tab"
          id={studentDetailTabId(view)}
          aria-selected={active === view}
          aria-controls={STUDENT_DETAIL_PANEL_ID}
          tabIndex={active === view ? 0 : -1}
          onClick={() => onSelect(view)}
          style={tabButton(active === view)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// `masteryConfidence` is a 0-1 fraction, not a label. Rendering it raw once put
// "0.62" on a teacher screen under the heading "Confidence", and rounding it
// without converting put "1%". It is shown as a word plus the evidence count,
// because the count is what actually tells a teacher whether to trust the band.
const confidenceLabel = (profile) => {
  if (!profile) return 'No evidence yet';
  const skills = Number(profile.skillsWithEvidence || 0);
  if (!skills) return 'No evidence yet';
  const fraction = Number(profile.masteryConfidence || 0);
  const word = fraction >= 0.7 ? 'High' : fraction >= 0.4 ? 'Medium' : 'Low';
  return `${word} · ${skills} skill${skills === 1 ? '' : 's'} with evidence`;
};

const pill = (background, color) => ({ display: 'inline-block', padding: '3px 7px', borderRadius: 999, background, color, fontSize: 'calc(10 * var(--mm-px))', fontWeight: 900 });

// `profile` here is the normalized view (src/studentSupport.js): the flat ids
// of the revision in effect today. Inclusion alone used to be the only thing
// this column reflected, so a student with accommodations read "—".
const hasActiveSupports = (profile) => Boolean(
  profile?.inclusionStatus || profile?.accommodations?.length || profile?.modifications?.length,
);
const supportStatusLabel = (profile) => {
  if (!hasActiveSupports(profile)) return 'None flagged';
  return profile?.modifications?.length ? 'Active · MOD' : 'Active';
};

const noSubscription = () => () => {};

export default function StudentsRoster({
  students = [],
  classes = [],
  courseProfiles = {},
  masteryProfilesByStudentId = {},
  assignments = [],
  pacingByClass = {},
  skillOverrides = [],
  // Each class's weekly settings: the day its week begins.
  weeklyGoalsByClass = {},
  onChangeClassPeriod,
  // Supports are saved only as immutable, dated revisions (SupportProfileEditor);
  // the parent refreshes its copy of the student's profile when one is saved.
  teacherEmail = '',
  onSupportProfileSaved = null,
  onGenerateIEPReport,
  isRootAdmin = false,
  onOpenAdministration,
  // The workspace-wide profile drawer. When absent this screen falls back to
  // its own detail pane, so the roster still works standalone.
  onOpenProfileDrawer = null,
  // Student -> Assignment -> Work. Each assignment row opens the assignment's
  // hub, and "Work" opens this student's own responses in the gradebook.
  onOpenAssignment = null,
  onOpenStudentWork = null,
  gradingPeriodSettings = null,
  // The student whose record to open, asked for from outside this screen (platform/teacher/recordToOpen.js).
  recordToOpenStore = null,
  // Chooses the class bar's class.
  onSelectClass = null,
  // Opens another of the workspace's screens, by its tab.
  onSelectTab = null,
}) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('name');
  const [selectedId, setSelectedId] = useState(null);
  const [detailTab, setDetailTab] = useState('overview');
  // Delivered-question evidence for the open student. Loaded only when the
  // Assignments tab is actually opened — the roster itself must stay free of
  // per-student reads, or a class of 150 costs 150 fetches to render a list.
  const [detailEvidence, setDetailEvidence] = useState({ studentId: null, events: [], loading: false, error: null });

  useEffect(() => {
    if (detailTab !== 'assignments' || !selectedId) return undefined;
    if (detailEvidence.studentId === selectedId && !detailEvidence.error) return undefined;
    let cancelled = false;
    setDetailEvidence({ studentId: selectedId, events: [], loading: true, error: null });
    fetchEvidenceEventsForTeacher(selectedId)
      .then((events) => {
        if (!cancelled) setDetailEvidence({ studentId: selectedId, events, loading: false, error: null });
      })
      .catch((error) => {
        // A missing history is not a broken screen. The rest of the tab still
        // has something useful to say.
        if (!cancelled) {
          setDetailEvidence({
            studentId: selectedId, events: [], loading: false,
            error: error?.message || 'Delivery history is temporarily unavailable.',
          });
        }
      });
    return () => { cancelled = true; };
  }, [detailTab, selectedId, detailEvidence.studentId, detailEvidence.error]);
  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const matches = needle
      ? students.filter((student) => studentSearchText(student).includes(needle))
      : students;
    return matches.slice().sort((a, b) => {
      if (sort === 'period') {
        // Unassigned students sort last rather than under "U".
        const periodA = a.classPeriod || 'zzz';
        const periodB = b.classPeriod || 'zzz';
        if (periodA !== periodB) return periodA.localeCompare(periodB, undefined, { numeric: true });
      }
      if (sort === 'inclusion') {
        const flagA = a.profile?.inclusionStatus ? 0 : 1;
        const flagB = b.profile?.inclusionStatus ? 0 : 1;
        if (flagA !== flagB) return flagA - flagB;
      }
      if (sort === 'id') return String(a.id).localeCompare(String(b.id), undefined, { numeric: true });
      return compareStudentsByName(a, b);
    });
  }, [students, search, sort]);
  const selected = students.find((student) => student.id === selectedId) || null;
  // Where Practice is excused by a Practice Pass: asked once for the class, when a student's Assignments are opened.
  const hasPracticePass = useClassPracticePasses(selected?.classId || null, detailTab === 'assignments');
  const recordToOpen = useSyncExternalStore(recordToOpenStore?.subscribe || noSubscription, () => recordToOpenStore?.read() || null);
  const recordHeadingRef = useRef(null);
  useEffect(() => {
    if (!recordToOpen) return;
    setSelectedId(recordToOpen.id);
    setDetailTab('overview');
    // `students` is the chosen class only: a student of another class is opened in their own.
    if (!students.some((student) => student.id === recordToOpen.id)) {
      const classId = recordToOpen.classId || null;
      onSelectClass?.({ classId, classPeriod: classes.find((entry) => entry.classId === classId)?.period || null });
    }
  }, [recordToOpen]); // eslint-disable-line react-hooks/exhaustive-deps
  const askedRecordShown = Boolean(recordToOpen) && selected?.id === recordToOpen.id;
  useEffect(() => {
    if (!askedRecordShown) return;
    // The button that was pressed is gone, and the list may have been scrolled far down.
    recordHeadingRef.current?.focus({ preventScroll: true });
    recordHeadingRef.current?.scrollIntoView({ block: 'center' });
    recordToOpenStore.ask(null);
  }, [askedRecordShown]); // eslint-disable-line react-hooks/exhaustive-deps

  // ONE PROFILE PER STUDENT, AND NO NEW FIRESTORE READS.
  //
  // The roster already derives every student's mastery synchronously from the
  // `grades` documents in memory. The same rows convert into evidence events,
  // so the honest Student Learning Profile can appear on the screen teachers
  // actually use rather than only in a detail pane nobody opens. A per-student
  // server fetch here would be 150 extra reads on a screen that currently makes
  // none, which in practice would mean the profile never got shown at all.
  // The class is authoritative, not the period. Two classes can share "Period 3"
  // — an Algebra I section and an Algebra II section — and a period-keyed course
  // lookup answers for whichever one happened to be written last. Every course
  // decision on this screen now goes through the one shared resolver.
  const classesById = useMemo(
    () => Object.fromEntries((Array.isArray(classes) ? classes : []).map((entry) => [entry.classId, entry])),
    [classes],
  );
  const courseContextFor = (student) => resolveStudentCourseContext({ student, classesById, courseProfiles });

  const learningProfiles = useMemo(() => {
    const byId = {};
    students.forEach((student) => {
      const rows = collectStudentEvidence({ student, assignments });
      const { events } = evidenceRowsToEvents(rows);
      const legacy = masteryProfilesByStudentId[student.id] || null;
      byId[student.id] = buildStudentLearningProfile({
        courseId: resolveStudentCourseContext({ student, classesById, courseProfiles }).courseId,
        evidenceEvents: events,
        // The legacy summaries speak in `score`; the profile reads the Phase 5
        // `mastery.estimate` contract. One shared adapter converts between them,
        // rather than this screen inventing a second mapping table — which is
        // how the repository acquired four of them in the first place.
        masteryProfilesByTeks: legacy
          ? adaptLegacyMasteryToPhase5({ legacyProfile: legacy, evidenceRows: rows })
          : {},
      });
    });
    return byId;
  }, [students, assignments, masteryProfilesByStudentId, courseProfiles, classesById]);

  const masterySummary = (student) => masteryProfilesByStudentId[student.id] || {};
  // ONE VERDICT PER STUDENT.
  //
  // This used to run `deriveDomainReadiness` over the legacy per-TEKS summaries
  // and answer with its own advanced/developing/onTrack table — so the roster
  // row printed a posture derived from one calculator immediately beside a
  // badge derived from another. When they disagreed, nothing on the screen said
  // which one to believe. The posture now reads the same Student Learning
  // Profile the badge does; only the class level is still a class fact.
  const pathPosture = (student) => resolveAdaptiveRigorFromProfile({
    courseLevel: courseContextFor(student).courseLevel,
    profile: learningProfiles[student.id],
  });
  const pathLabel = (student) => pathPosture(student).label;

  if (selected) {
    const mastery = masterySummary(selected);
    const domains = deriveDomainReadiness(mastery);
    const classRecord = classesById[selected.classId] || null;
    // The resolver answers from the class when there is one and falls back to
    // the period-keyed legacy profile only for a student who has not been
    // migrated yet — and says which it used, so this screen can stop guessing.
    const courseContext = courseContextFor(selected);
    const courseId = courseContext.courseId;
    const classProfile = {
      course: courseId,
      courseLabel: courseLabel(courseId),
      courseLevel: courseContext.courseLevel,
    };
    const selectedAssignments = (Array.isArray(assignments) ? assignments : []).filter((assignment) => assignmentIsForStudent(assignment, {
      classId: selected.classId || null,
      classPeriod: selected.classPeriod || null,
    }));
    const pacing = storedPacingForClassContext(pacingByClass, {
      classId: selected.classId,
      classPeriod: selected.classPeriod,
    });
    const selectedPathOptions = buildStudentPathOptions({
      student: selected,
      assignments: selectedAssignments,
      courseId,
      pacing,
      teacherOverrides: overridesForClassContext(skillOverrides, {
        classId: selected.classId,
        classPeriod: selected.classPeriod,
      }),
    });
    return (
      <div style={{ textAlign: 'left' }}>
        <button type="button" onClick={() => setSelectedId(null)} style={{ border: 0, background: 'transparent', color: 'var(--mm-primary)', fontWeight: 900, padding: 0, cursor: 'pointer' }}>← All students</button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap', margin: '10px 0 16px' }}>
          <div><h2 ref={recordHeadingRef} tabIndex={-1} style={{ margin: 0 }}>{formatStudentName(selected)}</h2><div style={{ marginTop: 5, color: 'var(--mm-text-muted)' }}>ID {selected.id} · {classRecord?.name || selected.classPeriod || 'Unassigned'} · {classProfile.courseLabel} · <strong>{courseLevelLabel(classProfile.courseLevel)}</strong></div></div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {isRootAdmin ? (
              <label style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800 }}>Class <select value={selected.classId || ''} onChange={(event) => onChangeClassPeriod(selected.id, event.target.value || null)} style={{ marginLeft: 5, padding: '8px 9px', border: '1px solid var(--mm-border)', borderRadius: 7 }}><option value="">Unassigned</option>{classes.filter((entry) => entry?.status !== 'archived').map((entry) => <option key={entry.classId} value={entry.classId}>{entry.name || entry.period || entry.classId}{entry.period ? ` · ${entry.period}` : ''}</option>)}</select></label>
            ) : (
              <span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>Class membership is managed in Administration</span>
            )}
            <button type="button" onClick={() => onGenerateIEPReport(selected)} style={{ padding: '9px 13px', border: '1px solid #6f2da8', borderRadius: 8, background: 'var(--mm-surface)', color: 'var(--mm-accent-text)', fontWeight: 900 }}>Support evidence report</button>
          </div>
        </div>
        <StudentDetailTabs active={detailTab} onSelect={setDetailTab} />

        <div id={STUDENT_DETAIL_PANEL_ID} role="tabpanel" aria-labelledby={studentDetailTabId(detailTab)}>
        {detailTab === 'overview' && <section style={{ padding: 18, border: '1px solid var(--mm-border)', borderRadius: 10 }}><h3 style={{ marginTop: 0 }}>Overview</h3><div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 10 }}><div><div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>Academic profile</div><StudentPerformanceBadge profile={learningProfiles[selected.id]} studentName={formatStudentName(selected)} onClick={() => setDetailTab('profile')} /></div><div><div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>Evidence confidence</div><strong>{confidenceLabel(learningProfiles[selected.id])}</strong></div><div><div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>Supports</div><strong>{supportStatusLabel(selected.profile)}</strong></div><div><div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>Adaptive path</div><strong>{pathLabel(selected)}</strong></div></div></section>}

        {detailTab === 'profile' && (
          <StudentLearningProfileView
            studentName={formatStudentName(selected)}
            profile={learningProfiles[selected.id]}
            // The SAME plan the student's own screen is built from. If the two
            // ever disagree, a teacher is being shown a recommendation the
            // student never received, which is worse than showing nothing.
            plan={buildWeeklyPathPlan({
              options: selectedPathOptions,
              courseId,
              profile: learningProfiles[selected.id],
              sessions: classProfile.courseLevel === 'honors' ? 5 : 4,
              honors: classProfile.courseLevel === 'honors',
              weekStartsOn: weekStartsOnFor(storedWeeklyGoalForClassContext(weeklyGoalsByClass, { classId: selected.classId, classPeriod: selected.classPeriod })),
            })}
          />
        )}

        {detailTab === 'progress' && <section style={{ padding: 18, border: '1px solid var(--mm-border)', borderRadius: 10 }}><h3 style={{ marginTop: 0 }}>Domain readiness</h3><p style={{ color: 'var(--mm-text-muted)' }}>Advanced is evidence-driven by domain and never changes this student&apos;s Standard/Honors enrollment.</p>{domains.length === 0 ? <div data-progress-empty><p style={{ margin: '0 0 6px', fontWeight: 700 }}>Nothing to show here yet.</p><p style={{ margin: '0 0 10px' }}>This page fills in when {selected.firstName || 'the student'} has answered questions that are tagged to a standard. Work turned in so far is under Assignments.</p><button type="button" onClick={() => setDetailTab('assignments')} style={{ padding: '9px 13px', border: '1px solid var(--mm-border)', borderRadius: 7, background: 'var(--mm-surface)', color: 'var(--mm-text)', fontWeight: 800 }}>Open Assignments</button></div> : domains.map((domain) => <div key={domain.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '9px 0', borderBottom: '1px solid var(--mm-border-soft)' }}><span>{domain.title}</span><strong>{domain.readiness === 'advanced' ? 'Advanced' : domain.readiness === 'developing' ? 'Developing' : 'On Track'}{domain.score ? ` · ${domain.score}%` : ''}</strong></div>)}</section>}

        {detailTab === 'assignments' && (
          <div>
            <section style={{ padding: 18, border: '1px solid var(--mm-border)', borderRadius: 10, marginBottom: 16 }}>
              <h3 style={{ marginTop: 0 }}>Assignments</h3>
              <StudentAssignmentsList
                student={selected}
                assignments={selectedAssignments}
                excusedAssignmentIds={new Set(selectedAssignments.filter((assignment) => hasPracticePass(selected, assignment)).map((assignment) => assignment.id))}
                gradingPeriodSettings={gradingPeriodSettings}
                onOpenAssignment={onOpenAssignment}
                onOpenStudentWork={onOpenStudentWork}
              />
            </section>
            {detailEvidence.loading && <p style={{ color: 'var(--mm-text-muted)' }}>Loading delivery history…</p>}
            {detailEvidence.error && <p style={{ color: 'var(--mm-warning-text)' }}>{detailEvidence.error}</p>}
            {!detailEvidence.loading && !detailEvidence.error && (
              <AdaptationReport events={detailEvidence.events} studentName={formatStudentName(selected)} />
            )}
          </div>
        )}

        {detailTab === 'path' && <section style={{ padding: 18, border: '1px solid var(--mm-border)', borderRadius: 10 }}><h3 style={{ marginTop: 0 }}>My Math Path</h3><p style={{ color: 'var(--mm-text-muted)' }}>Current adaptive posture: <strong>{pathLabel(selected)}</strong>. The panel below is the student&apos;s real Path and mastery view in teacher read-only mode.</p>{classProfile.courseLevel === 'honors' && domains.some((domain) => domain.readiness === 'developing') && <div style={{ padding: 12, marginBottom: 12, borderRadius: 8, background: 'var(--mm-warning-soft)', color: 'var(--mm-warning-text)' }}><strong>Honors target preserved.</strong> Prerequisite repair can run before the student returns to Honors-level work.</div>}{classProfile.courseLevel !== 'honors' && domains.some((domain) => domain.readiness === 'advanced') && <div style={{ padding: 12, marginBottom: 12, borderRadius: 8, background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)' }}><strong>Individual enrichment active.</strong> This student can receive CCMR/deeper work without being relabeled as Honors.</div>}<div style={{ marginTop: 14, overflow: 'hidden', border: '1px solid var(--mm-border-soft)', borderRadius: 12 }}><MyMathPathApp key={selected.id} readOnly initialTab="dashboard" studentId={selected.id} studentName={formatStudentName(selected, { lastFirst: false })} studentProfile={{ ...(selected.profile || {}), course: courseId, courseLevel: classProfile.courseLevel || 'standard' }} assignments={selectedAssignments} pathOptions={selectedPathOptions} courseId={courseId} studentRecord={selected} onOpenPathSimulator={onSelectTab ? () => onSelectTab('simulator') : null} /></div></section>}

        {detailTab === 'supports' && <section style={{ padding: 18, border: '1px solid var(--mm-border)', borderRadius: 10 }}><SupportProfileEditor student={selected} teacherEmail={teacherEmail} onSaved={onSupportProfileSaved} /></section>}

        {detailTab === 'account' && <section style={{ padding: 18, border: '1px solid var(--mm-border)', borderRadius: 10 }}><h3 style={{ marginTop: 0 }}>Account</h3><p style={{ color: 'var(--mm-text-muted)' }}>Student PIN and Google-link support is available from Student Access.</p>{isRootAdmin && <div style={{ marginTop: 18, padding: 14, border: '1px solid var(--mm-error-border-soft)', borderRadius: 9, background: 'var(--mm-error-bg)' }}><strong style={{ color: 'var(--mm-error-text)' }}>Danger Zone</strong><p style={{ color: 'var(--mm-text-muted)' }}>Permanent account and data erasure requires the protected Administration workspace and typed confirmation.</p><button type="button" onClick={onOpenAdministration} style={{ padding: '9px 13px', border: 0, borderRadius: 7, background: '#b3261e', color: '#fff', fontWeight: 900 }}>Open Administration</button></div>}</section>}
        </div>
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: 16 }}><div><h2 style={{ margin: 0 }}>Students</h2><p style={{ margin: '5px 0 0', color: 'var(--mm-text-muted)' }}>Compact roster first. Open a student only when you need details.</p></div><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search student or class" aria-label="Search student or class" style={{ width: 'min(360px, 100%)', padding: '10px 12px', border: '1px solid var(--mm-border)', borderRadius: 8 }} />
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)', fontWeight: 700 }}>
          Sort
          <select value={sort} onChange={(event) => setSort(event.target.value)} style={{ padding: '9px 10px', border: '1px solid var(--mm-border)', borderRadius: 8 }}>
            <option value="name">Last name</option>
            <option value="id">Student ID</option>
            <option value="period">Class period</option>
            <option value="inclusion">Inclusion first</option>
          </select>
        </label>
      </div></div>
      <div role="region" aria-label="Students" tabIndex={0} style={{ overflowX: 'auto', border: '1px solid var(--mm-border)', borderRadius: 10 }}><table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr style={{ background: 'var(--mm-surface-sunken)' }}><th style={{ textAlign: 'left', padding: 11 }}>Student</th><th style={{ textAlign: 'left' }}>Class</th><th style={{ padding: '0 8px' }}>Mastery</th><th style={{ padding: '0 8px' }}>Supports</th><th style={{ textAlign: 'left', padding: '0 8px', whiteSpace: 'nowrap' }}>Math Path</th><th style={{ position: 'relative' }}><span className="mm-visually-hidden">Actions</span></th></tr></thead><tbody>{filtered.map((student) => { const rowContext = courseContextFor(student); return <tr key={student.id} style={{ borderTop: '1px solid var(--mm-border-soft)' }}><td style={{ padding: 11 }}><StudentNameLink studentId={student.id} studentName={formatStudentName(student)} showMissingId={false} profile={learningProfiles[student.id]} onOpen={onOpenProfileDrawer || ((id) => { setSelectedId(id); setDetailTab('profile'); })} /><div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>ID {student.id}</div></td><td><div>{classesById[student.classId]?.name || student.classPeriod || 'Unassigned'}</div><div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>{courseLabel(rowContext.courseId)}{rowContext.courseLevel === 'honors' ? ' · Honors' : ''}</div></td><td style={{ textAlign: 'center' }}><StudentPerformanceBadge profile={learningProfiles[student.id]} size="small" studentName={formatStudentName(student)} onClick={() => { setSelectedId(student.id); setDetailTab('profile'); }} /></td><td style={{ textAlign: 'center' }}>{hasActiveSupports(student.profile) ? <span style={pill('var(--mm-accent-soft)', 'var(--mm-accent-text)')}>{supportStatusLabel(student.profile)}</span> : '—'}</td><td style={{ fontSize: 'calc(12 * var(--mm-px))', padding: '0 8px' }}>{/* No posture yet: Mastery, two columns back, says so already. */ pathPosture(student).established ? pathLabel(student) : '—'}</td><td style={{ textAlign: 'right', paddingRight: 10 }}><button type="button" onClick={() => { setSelectedId(student.id); setDetailTab('overview'); }} style={{ padding: '8px 11px', border: '1px solid #1a73e8', borderRadius: 7, background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 900 }}>Open</button></td></tr>; })}</tbody></table></div>
      {!filtered.length && <p style={{ color: 'var(--mm-text-muted)' }}>No students match that search.</p>}
    </div>
  );
}
