import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ALGEBRA_I_REPORTING_CATEGORIES,
  TEXAS_MATH_ACTIVE_COURSES,
  TEXAS_MATH_COURSES,
  getTexasCourse,
  getTexasCoursePrerequisites,
  getTexasStandard,
  getTexasStandardsForCourse,
  getTexasVerticalAlignment,
  getTexasVerticalPath,
} from './texasStandards.js';
import {
  buildClassMasteryProfiles,
  buildItemAnalytics,
  buildStandardsExportPayload,
} from './masteryEngine.js';
import { legacyPerformanceTone, toneChip } from './platform/profile/performanceTone.js';
import { itemsForClass } from './platform/mastery/itemsForClass.js';
import { compareStudentsByName, formatStudentName, studentIdLabel } from './platform/studentName.js';
import {
  SERVER_RECORD_CELL_NAME, SERVER_RECORD_EXPORT_HEADERS, SERVER_RECORD_LABEL, SERVER_RECORD_NAME, SERVER_RECORD_NOTE, SERVER_RECORD_SOURCES,
  serverRecordCellText, serverRecordCodes, serverRecordExportCells, serverRecordFor, serverRecordsByStudentId,
} from './platform/mastery/serverMasteryRecord.js';
import { fetchTeacherServerMastery } from './platform/mastery/teacherServerMasteryReads.js';
import { teksDashboardAssignments } from './platform/mastery/teksDashboardAssignments.js';
import { teksCourseForClasses, teksPathwayStart } from './platform/mastery/teksScreenCourse.js';
import CognitiveDemandView from './components/teacher/CognitiveDemandView.jsx';
import CcmrDashboard from './components/teacher/CcmrDashboard.jsx';
// The goals of a class, for its own teacher: only in a build with student goals on (globalThis.__STUDENT_GOALS__,
// vite.config.js). Off, nothing below uses these three and the build drops them, so this file builds as it did.
import GoalEvidencePage from './components/teacher/goals/GoalEvidencePage.jsx';
import { classesOfTeacher } from './platform/teacher/goalEvidenceModel.js';
import { signedInEmail } from './services/goalEvidenceService.js';

const pct = (value) => `${Math.round(Number(value) || 0)}%`;
const escapeCsv = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
const csv = (rows) => rows.map((row) => row.map(escapeCsv).join(',')).join('\n');

const download = (filename, content, type = 'text/plain;charset=utf-8') => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
};

// The colours were written out here, a fifth independent copy of the same
// mapping. The vocabulary was already the profile's — didNotMeet, approaches,
// meets, masters — so only the table was separate, which is the worst version
// of the problem: the labels agreed and the colours did not, and colour is what
// a teacher scanning a table actually reads.
const PerformanceBadge = ({ performance }) => (
  <span style={toneChip(legacyPerformanceTone(performance?.key))}>
    {performance?.shortLabel || performance?.label || 'Insufficient'}
  </span>
);

// [background, text], in theme tokens: a light badge on a dark row was a light
// island, and its text the light theme's.
const standardBadgeTone = (classification) => {
  if (classification === 'readiness') return ['var(--mm-success-bg)', 'var(--mm-success-text)'];
  if (classification === 'supporting') return ['var(--mm-primary-soft)', 'var(--mm-primary-text)'];
  if (classification === 'content') return ['var(--mm-accent-soft)', 'var(--mm-accent-text)'];
  return ['var(--mm-surface-control)', 'var(--mm-text-muted)'];
};

const StandardBadge = ({ standard }) => {
  const [background, color] = standardBadgeTone(standard?.classification);
  return (
    <span style={{ padding: '3px 7px', borderRadius: '999px', background, color, fontSize: 'calc(10 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase' }}>
      {standard?.classification || 'TEKS'}
    </span>
  );
};

const CourseTabs = ({ selectedCourseId, onSelect }) => (
  <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap' }}>
    {TEXAS_MATH_ACTIVE_COURSES.map((course) => (
      <button
        key={course.id}
        type="button"
        onClick={() => onSelect(course.id)}
        style={{
          border: selectedCourseId === course.id ? '2px solid #1a73e8' : '1px solid var(--mm-border)',
          background: selectedCourseId === course.id ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
          color: selectedCourseId === course.id ? 'var(--mm-primary-text)' : 'var(--mm-text)',
          borderRadius: '999px',
          padding: '7px 12px',
          fontWeight: 900,
          cursor: 'pointer',
        }}
      >
        {course.label}
      </button>
    ))}
  </div>
);

const getCourseProfile = (profile, courseId) => {
  if (!profile) return null;
  if (profile.courses?.[courseId]) return profile.courses[courseId];
  const courseTeks = Object.fromEntries(Object.entries(profile.teks || {}).filter(([code]) => getTexasStandard(code)?.courseId === courseId));
  if (!Object.keys(courseTeks).length) return null;
  return {
    courseId,
    course: getTexasCourse(courseId)?.label || courseId,
    overall: profile.overall,
    modifiedOverall: profile.modifiedOverall,
    teks: courseTeks,
  };
};

const PathwayCard = ({ standard, label, emphasis = false, onSelect }) => {
  if (!standard) {
    return (
      <div style={{ minHeight: '118px', padding: '12px', border: '1px dashed var(--mm-border)', borderRadius: '10px', background: 'var(--mm-surface-sunken)' }}>
        <strong style={{ color: 'var(--mm-text-muted)' }}>{label}</strong>
        <div style={{ marginTop: '12px', color: 'var(--mm-text-subtle)', fontSize: 'calc(12 * var(--mm-px))' }}>No linked TEKS loaded.</div>
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={() => onSelect?.(standard)}
      style={{ minHeight: '118px', width: '100%', textAlign: 'left', padding: '12px', border: emphasis ? '2px solid #1a73e8' : '1px solid var(--mm-tint-border)', borderRadius: '10px', background: emphasis ? 'var(--mm-primary-subtle)' : 'var(--mm-surface)', cursor: onSelect ? 'pointer' : 'default' }}
    >
      <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(10 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase' }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginTop: '6px', flexWrap: 'wrap' }}>
        <strong style={{ color: 'var(--mm-primary-text)' }}>{standard.code}</strong>
        <span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>{standard.course}</span>
      </div>
      <div style={{ marginTop: '7px', fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text)', lineHeight: 1.35 }}>{standard.description}</div>
    </button>
  );
};

export default function TexasStandardsDashboard({ allStudents = [], assignments = [], classes = [], learningProfilesByStudentId = {}, courseLevelByStudentId = {}, onOpenStudent = null, activeClassId = null, loadServerMastery = fetchTeacherServerMastery }) {
  // The server's mastery record (F4): its own source beside the assignment evidence, loaded once, here, in this lazy
  // screen. A read that fails leaves the dashboard as it was, and says so.
  const [serverDocuments, setServerDocuments] = useState([]);
  const [serverRecordState, setServerRecordState] = useState('loading');
  useEffect(() => {
    let live = true;
    Promise.resolve()
      .then(() => loadServerMastery())
      .then((documents) => { if (live) { setServerDocuments(Array.isArray(documents) ? documents : []); setServerRecordState('ready'); } })
      .catch(() => { if (live) setServerRecordState('unavailable'); });
    return () => { live = false; };
  }, [loadServerMastery]);
  const serverRecords = useMemo(() => serverRecordsByStudentId(serverDocuments), [serverDocuments]);
  const [pickedClassId, setClassId] = useState('All');
  const [view, setView] = useState('matrix');
  const [search, setSearch] = useState('');
  const [readinessOnly, setReadinessOnly] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  // The course and the pathway's standard the teacher picked, for the classes on the screen when they picked it.
  const [picked, setPicked] = useState(null);

  const classOptions = useMemo(() => (Array.isArray(classes) ? classes : [])
    .filter((entry) => entry?.status !== 'archived' && allStudents.some((student) => student?.classId === entry.classId))
    .slice()
    .sort((a, b) => String(a.name || a.period || '').localeCompare(String(b.name || b.period || ''), undefined, { numeric: true })), [classes, allStudents]);
  // A class picked in this screen's own list counts while that class is on the screen; after the class bar moves on, no more.
  const classId = classOptions.some((entry) => entry.classId === pickedClassId) ? pickedClassId : 'All';
  // Named students by last name, then any with no name on file (by id).
  const students = useMemo(
    () => allStudents
      .filter((student) => classId === 'All' || String(student.classId || '') === classId)
      .sort(compareStudentsByName),
    [allStudents, classId],
  );
  // This screen's own copy, with a v5 lesson's questions read from its sections (decision 69).
  const masteryAssignments = useMemo(() => teksDashboardAssignments(assignments), [assignments]);
  // The class bar's class, or this screen's own list's. Item Analysis lists every lesson until one of them names a class.
  const chosenClassId = activeClassId || (classId === 'All' ? null : classId);
  const profiles = useMemo(() => buildClassMasteryProfiles({ students, assignments: masteryAssignments }), [students, masteryAssignments]);
  const profileMap = useMemo(() => Object.fromEntries(profiles.map((profile) => [profile.studentId, profile])), [profiles]);
  const itemAnalytics = useMemo(() => buildItemAnalytics({ students, assignments: masteryAssignments }), [students, masteryAssignments]);
  // Until the teacher picks a course, the course of the classes shown; another class chosen, that class's course.
  const oneClass = classOptions.filter((entry) => entry.classId === classId);
  const shownClasses = oneClass.length ? oneClass : classOptions;
  const shownKey = shownClasses.map((entry) => entry.classId).join('|');
  const current = picked?.shownKey === shownKey ? picked : null;
  if (picked && !current) setPicked(null);
  const selectedCourseId = current?.courseId || teksCourseForClasses(shownClasses);
  const selectedPathwayCode = current?.pathwayCode || teksPathwayStart(selectedCourseId);
  const setSelectedPathwayCode = (pathwayCode, courseId = selectedCourseId) => setPicked({ shownKey, courseId, pathwayCode });
  const selectedCourse = getTexasCourse(selectedCourseId) || TEXAS_MATH_ACTIVE_COURSES[0];
  const selectedRegistry = useMemo(() => getTexasStandardsForCourse(selectedCourseId), [selectedCourseId]);
  const courseItemAnalytics = useMemo(
    () => itemsForClass(itemAnalytics, masteryAssignments, chosenClassId).filter((row) => row.courseIds?.includes(selectedCourseId)),
    [itemAnalytics, masteryAssignments, chosenClassId, selectedCourseId],
  );
  const taggedItems = courseItemAnalytics.filter((row) => row.primaryTeks.length && row.dok).length;
  const coverage = courseItemAnalytics.length ? Math.round(taggedItems / courseItemAnalytics.length * 100) : 0;

  const visibleCodes = useMemo(() => {
    const present = new Set();
    profiles.forEach((profile) => {
      const courseProfile = getCourseProfile(profile, selectedCourseId);
      Object.keys(courseProfile?.teks || {}).forEach((code) => present.add(code));
    });
    // A standard the server's record holds for these students, in this course, is shown too.
    serverRecordCodes(serverRecords, students.map((student) => student.id), (code) => getTexasStandard(code)?.courseId === selectedCourseId)
      .forEach((code) => present.add(code));
    return [...present]
      .filter((code) => selectedCourseId !== 'algebra1' || !readinessOnly || getTexasStandard(code)?.classification === 'readiness')
      .sort();
  }, [profiles, selectedCourseId, readinessOnly, serverRecords, students]);

  const selectedStudent = students.find((student) => student.id === selectedStudentId) || students[0] || null;
  const selectedProfile = selectedStudent ? profileMap[selectedStudent.id] : null;
  const selectedCourseProfile = getCourseProfile(selectedProfile, selectedCourseId);

  const filteredRegistry = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return selectedRegistry.filter((standard) => {
      if (selectedCourseId === 'algebra1' && readinessOnly && standard.classification !== 'readiness') return false;
      if (!needle) return true;
      return `${standard.code} ${standard.description} ${standard.classification}`.toLowerCase().includes(needle);
    });
  }, [selectedRegistry, selectedCourseId, readinessOnly, search]);

  const pathwayStandard = getTexasStandard(selectedPathwayCode)
    || selectedRegistry[0]
    || getTexasStandardsForCourse('algebra2')[0]
    || null;
  const pathway = pathwayStandard ? getTexasVerticalAlignment(pathwayStandard.code) : { current: null, prior: [], next: [] };
  const priorPath = pathwayStandard ? getTexasVerticalPath(pathwayStandard.code, { direction: 'prior', maxDepth: 4 }) : [];

  const handleCourseSelect = (courseId) => {
    setReadinessOnly(false);
    setSelectedPathwayCode(getTexasStandardsForCourse(courseId)[0]?.code || selectedPathwayCode, courseId);
  };

  const handlePathwayStandardSelect = (standard) => {
    if (!standard) return;
    setSelectedPathwayCode(standard.code, getTexasStandardsForCourse(standard.courseId).length ? standard.courseId : selectedCourseId);
  };

  const exportStudentTeks = () => {
    const rows = [['Student ID', 'Class', 'Course', 'TEKS', 'Classification', 'Reporting Category', 'Items', 'Weighted Score', 'Estimated Instructional Performance', 'Confidence', 'First Attempt Correct', 'Eventual Correct', 'Recommended Band', 'Modified Evidence Items', ...SERVER_RECORD_EXPORT_HEADERS]];
    students.forEach((student) => {
      const profile = profileMap[student.id];
      const assignmentCodes = new Set(Object.keys(profile?.teks || {}));
      Object.values(profile?.teks || {}).forEach((summary) => rows.push([
        student.id,
        student.classPeriod || 'Unassigned',
        summary.course || getTexasCourse(summary.courseId)?.label || '',
        summary.code,
        summary.classification,
        summary.reportingCategory ?? '',
        summary.itemCount,
        summary.score,
        summary.performance?.label || 'Insufficient Evidence',
        summary.confidence,
        summary.firstAttemptCorrectRate,
        summary.eventualCorrectRate,
        summary.recommendedGeneratorBand,
        summary.modifiedEvidence?.itemCount || 0,
        ...serverRecordExportCells(serverRecordFor(serverRecords, student.id, summary.code)),
      ]));
      // A standard only the server's record holds: its own row, the assignment columns blank.
      Object.entries(serverRecords[student.id] || {}).filter(([code]) => !assignmentCodes.has(code)).forEach(([code, record]) => rows.push([
        student.id, student.classPeriod || 'Unassigned', getTexasCourse(getTexasStandard(code)?.courseId)?.label || '', code,
        getTexasStandard(code)?.classification || '', '', '', '', '', '', '', '', '', '',
        ...serverRecordExportCells(record),
      ]));
    });
    download('mathmaster_student_texas_math_teks_report.csv', csv(rows), 'text/csv;charset=utf-8');
  };

  const exportMatrix = () => {
    const codes = [...new Set(profiles.flatMap((profile) => Object.keys(getCourseProfile(profile, selectedCourseId)?.teks || {})))].sort();
    const recordCodes = serverRecordCodes(serverRecords, students.map((student) => student.id), (code) => getTexasStandard(code)?.courseId === selectedCourseId);
    const rows = [['Student ID', 'Class', 'Course', 'Course Estimate', 'Confidence', 'Recommended Band', ...codes, ...recordCodes.map((code) => `${code} (${SERVER_RECORD_LABEL})`)]];
    students.forEach((student) => {
      const profile = profileMap[student.id];
      const courseProfile = getCourseProfile(profile, selectedCourseId);
      rows.push([
        student.id,
        student.classPeriod || 'Unassigned',
        selectedCourse?.label || selectedCourseId,
        courseProfile?.overall?.performance?.label || 'Insufficient Evidence',
        courseProfile?.overall?.confidence || 'Low',
        courseProfile?.overall?.recommendedGeneratorBand || 3,
        ...codes.map((code) => courseProfile?.teks?.[code]?.performance?.shortLabel || '—'),
        ...recordCodes.map((code) => serverRecordCellText(serverRecordFor(serverRecords, student.id, code)) || '—'),
      ]);
    });
    download(`mathmaster_${selectedCourseId}_teks_matrix.csv`, csv(rows), 'text/csv;charset=utf-8');
  };

  const exportItems = () => {
    const rows = [['Course', 'Assignment', 'Question', 'Type', 'Primary TEKS', 'DOK', 'Intended Difficulty', 'Generator Band', 'Purpose', 'Responses', 'First Attempt Correct', 'Eventual Correct', 'Average Attempts', 'Average Credit', 'Observed Difficulty', 'Modified Responses']];
    courseItemAnalytics.forEach((row) => rows.push([
      row.primaryCourse || selectedCourse?.label || '',
      row.assignmentTitle,
      row.questionNumber,
      row.type,
      row.primaryTeks.join(' '),
      row.dok || '',
      row.intendedDifficulty,
      row.generatorBand,
      row.purpose,
      row.responseCount,
      row.firstAttemptCorrectRate,
      row.eventualCorrectRate,
      row.averageAttempts,
      row.averageCredit,
      row.observedDifficultyLabel,
      row.modifiedResponses,
    ]));
    download(`mathmaster_${selectedCourseId}_item_analysis.csv`, csv(rows), 'text/csv;charset=utf-8');
  };

  const exportFull = () => {
    const payload = {
      ...buildStandardsExportPayload({ students, assignments: masteryAssignments }),
      itemAnalytics: itemsForClass(itemAnalytics, masteryAssignments, chosenClassId),
      // Its own section, never merged into the assignment evidence above (F4).
      mathMasterRecord: {
        label: SERVER_RECORD_LABEL,
        sources: SERVER_RECORD_SOURCES,
        byStudentId: Object.fromEntries(students.map((student) => [student.id, serverRecords[student.id] || {}]).filter(([, codes]) => Object.keys(codes).length)),
      },
    };
    download('mathmaster_texas_math_mastery_export.json', JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
  };

  // Is the matrix wider than its box just now? Then the words above it say that it slides.
  const [matrixSlides, setMatrixSlides] = useState(false);
  const matrixBox = useCallback((box) => {
    if (!box) return undefined;
    const watch = new ResizeObserver(() => setMatrixSlides(box.scrollWidth - box.clientWidth > 1));
    watch.observe(box);
    watch.observe(box.firstElementChild);
    return () => watch.disconnect();
  }, []);

  const viewButtons = [
    ['matrix', 'Student Matrix'],
    // The class-level question the standards matrix cannot answer: is this
    // class failing because the numbers are hard, or because they cannot say
    // what the question is asking?
    ['demand', 'Demand & Complexity'],
    // Course knowledge versus transfer. The gap a gradebook cannot show.
    ['ccmr', 'CCMR Readiness'],
    ['items', 'Item Analysis'],
    ['registry', 'TEKS Registry'],
    ['pathway', 'TEKS Pathway'],
  ];

  // Its own classes among the ones this screen was given, whoever is signed in: root is offered its own classes' goals
  // and nobody else's (the server refuses the rest).
  if (globalThis.__STUDENT_GOALS__ && view === 'goals') {
    return <GoalEvidencePage classes={classesOfTeacher(classOptions, signedInEmail())} startAt={classId} onClose={() => setView('matrix')} />;
  }

  return (
    <div data-screen="mastery" style={{ padding: '18px', border: '1px solid var(--mm-border-soft)', borderRadius: '12px', background: 'var(--mm-surface)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '14px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ margin: 0 }}><span className="mm-classic-only">Texas Math TEKS & </span>Mastery</h2>
          <p style={{ margin: '5px 0 0', color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', maxWidth: '720px' }}>
            Course-aware TEKS evidence, DOK, instructional difficulty, vertical prerequisite support, and estimated instructional performance. Estimates are not official STAAR scores.
          </p>
          <p style={{ margin: '5px 0 0', color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', maxWidth: '720px' }}>
            Only questions a student answered count here. A grade also counts a question left blank as 0.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap' }}>
          <button type="button" className="tw-btn tw-btn--sm" onClick={exportStudentTeks}>Export TEKS CSV</button>
          <button type="button" className="tw-btn tw-btn--sm" onClick={exportMatrix}>Export Matrix</button>
          <button type="button" className="tw-btn tw-btn--sm" onClick={exportItems}>Export Items</button>
          <button type="button" className="tw-btn tw-btn--sm" onClick={exportFull}>Full JSON</button>
        </div>
      </div>

      <div style={{ marginTop: '15px', padding: '12px', borderRadius: '10px', background: 'var(--mm-surface-sunken)', border: '1px solid var(--mm-border-soft)' }}>
        <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(10 * var(--mm-px))', fontWeight: 900, textTransform: 'uppercase', marginBottom: '7px' }}>{typeof document !== 'undefined' && document.documentElement.dataset.teacherView === 'new' ? 'Course' : 'Active Texas course registry'}</div>
        <CourseTabs selectedCourseId={selectedCourseId} onSelect={handleCourseSelect} />
        <div style={{ marginTop: '7px', color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>
          {selectedCourse?.label}: {selectedRegistry.length} TEKS{typeof document !== 'undefined' && document.documentElement.dataset.teacherView === 'new' ? '' : ' expectations loaded'}
          {typeof document !== 'undefined' && document.documentElement.dataset.teacherView === 'new' ? '' : selectedCourseId === 'algebra1' ? ' · current STAAR readiness/supporting metadata available' : ' · course TEKS tracked without inventing Algebra I STAAR readiness/supporting labels'}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap', margin: '14px 0 10px' }}>
        {/* A little smaller than other chips: all six stay on one line on a school laptop (1366 wide). */}
        {(globalThis.__STUDENT_GOALS__ && classesOfTeacher(classOptions, signedInEmail()).length ? [...viewButtons, ['goals', 'Goals']] : viewButtons).map(([key, label]) => (
          <button key={key} type="button" className="tw-chip" aria-pressed={view === key} onClick={() => setView(key)} style={{ padding: '0 9px', fontSize: 'calc(12 * var(--mm-px))' }}>{label}</button>
        ))}
        {/* The class bar above already names the one class shown: a list of one choice, under "All classes", said otherwise. */}
        {classOptions.length > 1 && (
          <select value={classId} onChange={(event) => setClassId(event.target.value)} aria-label="Class" className="tw-select" style={{ marginLeft: 'auto' }}>
            <option value="All">All classes</option>
            {classOptions.map((entry) => <option key={entry.classId} value={entry.classId}>{entry.name || entry.period || entry.classId}{entry.period ? ` · ${entry.period}` : ''}</option>)}
          </select>
        )}
      </div>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '12px', color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>
        <span><strong style={{ color: 'var(--mm-text-strong)' }}>{students.length}</strong> students</span>
        <span><strong style={{ color: 'var(--mm-text-strong)' }}>{courseItemAnalytics.length}</strong> {selectedCourse?.label} question records</span>
        <span><strong style={{ color: 'var(--mm-text-strong)' }}>{coverage}%</strong> TEKS + DOK metadata coverage</span>
        {selectedCourseId === 'algebra1' && (
          <label style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
            <input type="checkbox" checked={readinessOnly} onChange={(event) => setReadinessOnly(event.target.checked)} /> Readiness only
          </label>
        )}
        {(view === 'registry' || view === 'pathway') && (
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search TEKS…" aria-label="Search TEKS" style={{ minWidth: '220px', padding: '7px 9px', borderRadius: '7px', border: '1px solid var(--mm-border)' }} />
        )}
      </div>

      {view === 'matrix' && (
        // The matrix and the selected student's card side by side, and on a screen too narrow for both, the card under
        // the matrix: as a grid, the card kept its 280px and the matrix was left about 2px wide on a phone, out of sight
        // with every name in it still a Tab stop (owner review 2026-12-10, item 6). Wide screens are as they were.
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'flex-start' }}>
          <p data-mathmaster-record-note style={{ flex: '1 1 100%', margin: 0, color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>
            {SERVER_RECORD_NOTE}{serverRecordState === 'loading' ? ' Loading…' : ''}{serverRecordState === 'unavailable' ? ' It could not be loaded just now; the assignment evidence is shown alone.' : ''}
          </p>
          <p style={{ flex: '1 1 100%', margin: 0, color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>Questions a student has not answered are left out.</p>
          {matrixSlides && <p style={{ flex: '1 1 100%', margin: 0, fontSize: 'calc(12 * var(--mm-px))' }}>Slide the table sideways to see every standard.</p>}
          <div ref={matrixBox} role="region" aria-label="Student mastery matrix" tabIndex={0} style={{ flex: '1 1 200px', minWidth: 0, overflowX: 'auto', border: '1px solid var(--mm-border-soft)', borderRadius: '10px' }}>
            <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: `${300 + visibleCodes.length * 75}px`, fontSize: 'calc(12 * var(--mm-px))' }}>
              <thead>
                <tr style={{ background: 'var(--mm-surface-sunken)' }}>
                  <th style={{ textAlign: 'left', padding: '10px' }}>Student</th>
                  <th style={{ padding: '10px' }}>{selectedCourse?.label} estimate</th>
                  <th style={{ padding: '10px' }}>Confidence</th>
                  <th style={{ padding: '10px' }}>Band</th>
                  {visibleCodes.map((code) => <th key={code} title={getTexasStandard(code)?.description} style={{ padding: '10px' }}>{code}</th>)}
                </tr>
              </thead>
              <tbody>
                {students.map((student) => {
                  const profile = profileMap[student.id];
                  const courseProfile = getCourseProfile(profile, selectedCourseId);
                  return (
                    <tr key={student.id} onClick={() => setSelectedStudentId(student.id)} style={{ cursor: 'pointer', background: selectedStudent?.id === student.id ? 'var(--mm-primary-subtle)' : 'var(--mm-surface)', borderTop: '1px solid var(--mm-border-soft)' }}>
                      {/* The row answers a click; the name is the keyboard's way to the same (TT27). A press on it
                          is the row's press, so it stops here and the row does not choose twice. A button does not
                          inherit the page's letter spacing or text rendering, so they are named: the name reads
                          exactly as it did before it was a button. */}
                      <td style={{ padding: '10px', fontWeight: 800 }}><button type="button" aria-current={selectedStudent?.id === student.id ? 'true' : undefined} onClick={(event) => { event.stopPropagation(); setSelectedStudentId(student.id); }} style={{ minHeight: 24, padding: 0, border: 0, background: 'transparent', color: 'inherit', font: 'inherit', letterSpacing: 'inherit', textRendering: 'inherit', textAlign: 'left', cursor: 'pointer' }}>{formatStudentName(student)}</button><div style={{ color: 'var(--mm-text-muted)', fontWeight: 400 }}>{studentIdLabel(student)} · {student.classPeriod || 'Unassigned'}</div>{(() => {
                        // In this course only, as the matrix's columns are.
                        const recordCount = serverRecordCodes(serverRecords, [student.id], (code) => getTexasStandard(code)?.courseId === selectedCourseId).length;
                        return !Object.keys(courseProfile?.teks || {}).length && recordCount > 0
                          ? <div data-record-only style={{ marginTop: 3, color: 'var(--mm-primary-text)', fontWeight: 700, fontSize: 'calc(11 * var(--mm-px))' }}>No assignment evidence · {SERVER_RECORD_NAME} on {recordCount} {recordCount === 1 ? 'standard' : 'standards'}</div>
                          : null;
                      })()}</td>
                      <td style={{ padding: '10px', textAlign: 'center' }}><PerformanceBadge performance={courseProfile?.overall?.performance} /></td>
                      <td style={{ padding: '10px', textAlign: 'center' }}>{courseProfile?.overall?.confidence || 'Low'}</td>
                      <td style={{ padding: '10px', textAlign: 'center', fontWeight: 900 }}>{courseProfile?.overall?.recommendedGeneratorBand || 3}</td>
                      {visibleCodes.map((code) => (
                        <td key={code} style={{ padding: '10px', textAlign: 'center' }}>
                          {courseProfile?.teks?.[code] ? courseProfile.teks[code].performance?.key === 'insufficient'
                            // Too few questions to judge: the reason leads and the percent is quiet, or "100%, Insufficient" reads as a mistake.
                            ? <><div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>{courseProfile.teks[code].performance.label}</div><div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>{pct(courseProfile.teks[code].score)}</div></>
                            : <><div style={{ fontWeight: 900 }}>{pct(courseProfile.teks[code].score)}</div><div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(10 * var(--mm-px))' }}>{courseProfile.teks[code].performance?.shortLabel}</div></> : '—'}
                          {/* The server's record (F4), its own line, never combined with the assignment number above. */}
                          {serverRecordFor(serverRecords, student.id, code) && (
                            <div data-mathmaster-record title={`${SERVER_RECORD_LABEL}: ${serverRecordCellText(serverRecordFor(serverRecords, student.id, code))}, ${serverRecordFor(serverRecords, student.id, code).items} items`} style={{ marginTop: 4, paddingTop: 3, borderTop: '1px dashed var(--mm-border-soft)', color: 'var(--mm-primary-text)', fontSize: 'calc(10 * var(--mm-px))', fontWeight: 700 }}>
                              {SERVER_RECORD_CELL_NAME}: {serverRecordCellText(serverRecordFor(serverRecords, student.id, code))}
                            </div>
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* The card stays on the screen beside whichever name is pressed: in a long class it sat beside the top
              of the list, screens above the name, and pressing a name seemed to do nothing. Taller than the
              screen, it scrolls inside itself. Under the matrix on a narrow screen it is where it was. */}
          <aside data-selected-student-card style={{ position: 'sticky', top: '12px', maxHeight: 'calc(100vh - 24px)', overflowY: 'auto', flex: '0 1 280px', minWidth: 'min(100%, 280px)', boxSizing: 'border-box', padding: '14px', border: '1px solid var(--mm-tint-border)', borderRadius: '10px', background: 'var(--mm-surface)' }}>
            {selectedStudent ? (
              <>
                <h3 style={{ margin: 0 }}>{formatStudentName(selectedStudent)}</h3>
                <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', margin: '4px 0 10px' }}>{studentIdLabel(selectedStudent)} · {selectedStudent.classPeriod || 'Unassigned'} · {selectedCourse?.label}</div>
                <PerformanceBadge performance={selectedCourseProfile?.overall?.performance} />
                <div style={{ marginTop: '11px', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', overflowWrap: 'anywhere', gap: '7px', fontSize: 'calc(12 * var(--mm-px))' }}>
                  <div><strong>{pct(selectedCourseProfile?.overall?.score)}</strong><br />weighted score</div>
                  <div><strong>{selectedCourseProfile?.overall?.confidence || 'Low'}</strong><br />confidence</div>
                  <div><strong>Band {selectedCourseProfile?.overall?.recommendedGeneratorBand || 3}</strong><br />next recommendation</div>
                  <div><strong>{selectedCourseProfile?.overall?.itemCount || 0}</strong><br />grade-level items</div>
                </div>
                <h4 style={{ marginBottom: '7px' }}>{selectedCourse?.label} TEKS evidence</h4>
                <div style={{ display: 'grid', gap: '7px', maxHeight: '335px', overflowY: 'auto' }}>
                  {Object.values(selectedCourseProfile?.teks || {}).sort((a, b) => a.code.localeCompare(b.code)).map((summary) => (
                    <div key={summary.code} style={{ padding: '8px', borderRadius: '7px', background: 'var(--mm-surface)', border: '1px solid var(--mm-border-soft)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}><strong>{summary.code} · {pct(summary.score)}</strong><span style={{ textTransform: 'capitalize', color: 'var(--mm-text-muted)' }}>{summary.classification}</span></div>
                      <div style={{ fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-muted)', marginTop: '3px' }}>{summary.itemCount} grade-level · DOK max {summary.maxDok || '—'} · {summary.confidence} confidence</div>
                      {summary.modifiedEvidence?.itemCount > 0 && <div style={{ fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-accent-text)', marginTop: '3px' }}>{summary.modifiedEvidence.itemCount} modified evidence item(s) tracked separately</div>}
                    </div>
                  ))}
                  {!Object.keys(selectedCourseProfile?.teks || {}).length && <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>No {selectedCourse?.label} evidence yet. Insufficient evidence never triggers automatic below-grade-level placement.</div>}
                </div>
                {/* The server's record for this student, in this course (F4): its own list, under the assignment evidence. */}
                {(() => {
                  const codes = serverRecordCodes(serverRecords, [selectedStudent.id], (code) => getTexasStandard(code)?.courseId === selectedCourseId);
                  return codes.length ? (
                    <div data-mathmaster-record-card>
                      <h4 style={{ margin: '12px 0 4px' }}>{SERVER_RECORD_LABEL}</h4>
                      <p style={{ margin: '0 0 6px', color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>It can differ from the evidence above because it counts more kinds of work.</p>
                      <div style={{ display: 'grid', gap: '6px' }}>
                        {codes.map((code) => {
                          const entry = serverRecordFor(serverRecords, selectedStudent.id, code);
                          return <div key={code} style={{ padding: '7px 8px', borderRadius: '7px', border: '1px dashed var(--mm-border-soft)' }}><strong>{code} · {serverRecordCellText(entry)}</strong><div style={{ fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{entry.items} items</div></div>;
                        })}
                      </div>
                    </div>
                  ) : null;
                })()}
              </>
            ) : <p style={{ color: 'var(--mm-text-muted)' }}>No student evidence yet.</p>}
          </aside>
        </div>
      )}

      {view === 'demand' && (
        <CognitiveDemandView
          students={students}
          profilesByStudentId={learningProfilesByStudentId}
          className={classes.find((entry) => entry.classId === activeClassId)?.name || 'this class'}
        />
      )}

      {view === 'ccmr' && (
        <CcmrDashboard
          students={students}
          profilesByStudentId={learningProfilesByStudentId}
          courseLevelByStudentId={courseLevelByStudentId}
          onOpenStudent={onOpenStudent}
        />
      )}

      {view === 'items' && (
        <div role="region" aria-label="Question item analysis" tabIndex={0} style={{ overflowX: 'auto', border: '1px solid var(--mm-border-soft)', borderRadius: '10px' }}>
          <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: '1080px', fontSize: 'calc(12 * var(--mm-px))' }}>
            <thead><tr style={{ background: 'var(--mm-surface-sunken)' }}>{['Course', 'Assignment / question', 'TEKS', 'DOK', 'Intended', 'Purpose', 'Responses', '1st attempt', 'Eventual', 'Avg attempts', 'Observed'].map((header) => <th key={header} style={{ padding: '10px', textAlign: 'left' }}>{header}</th>)}</tr></thead>
            <tbody>
              {courseItemAnalytics.map((row) => (
                <tr key={`${row.assignmentId}-${row.questionIndex}`} style={{ borderTop: '1px solid var(--mm-border-soft)' }}>
                  <td style={{ padding: '10px' }}>{row.primaryCourse || selectedCourse?.label}</td>
                  <td style={{ padding: '10px' }}><strong>{row.assignmentTitle}</strong><br />Q{row.questionNumber} · {row.type}</td>
                  <td style={{ padding: '10px' }}>{row.primaryTeks.join(', ') || 'Unassigned'}</td>
                  <td style={{ padding: '10px' }}>{row.dok ? `DOK ${row.dok}` : '—'}</td>
                  <td style={{ padding: '10px' }}>{row.intendedDifficulty} · B{row.generatorBand}</td>
                  <td style={{ padding: '10px' }}>{row.purpose}</td>
                  <td style={{ padding: '10px' }}>{row.responseCount}</td>
                  {/* Nobody has answered: no rate to show. A 0% there read as everyone wrong. */}
                  <td style={{ padding: '10px' }}>{row.responseCount ? pct(row.firstAttemptCorrectRate) : '—'}</td>
                  <td style={{ padding: '10px' }}>{row.responseCount ? pct(row.eventualCorrectRate) : '—'}</td>
                  <td style={{ padding: '10px' }}>{row.responseCount ? row.averageAttempts : '—'}</td>
                  <td style={{ padding: '10px' }}>{row.observedDifficultyLabel}</td>
                </tr>
              ))}
              {!courseItemAnalytics.length && <tr><td colSpan={11} style={{ padding: '18px', color: 'var(--mm-text-muted)' }}>No {selectedCourse?.label} item evidence yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {view === 'registry' && (
        <div style={{ display: 'grid', gap: '8px' }}>
          {filteredRegistry.map((standard) => (
            <article key={standard.code} style={{ padding: '11px 13px', borderRadius: '9px', border: '1px solid var(--mm-border-soft)', background: 'var(--mm-surface)' }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <strong style={{ color: 'var(--mm-primary-text)' }}>{standard.code}</strong>
                <StandardBadge standard={standard} />
                <span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>{standard.course}</span>
                {standard.reportingCategory && <span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>RC {standard.reportingCategory}: {ALGEBRA_I_REPORTING_CATEGORIES[standard.reportingCategory]}</span>}
              </div>
              <p style={{ margin: '6px 0 0', color: 'var(--mm-text)', fontSize: 'calc(12 * var(--mm-px))' }}>{standard.description}</p>
            </article>
          ))}
        </div>
      )}

      {view === 'pathway' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '14px' }}>
          <section style={{ padding: '13px', border: '1px solid var(--mm-border-soft)', borderRadius: '10px', background: 'var(--mm-surface-sunken)' }}>
            <div style={{ fontWeight: 900, marginBottom: '3px' }}>Texas mathematics course / grade navigator</div><div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))', marginBottom: '9px' }}>Navigation order is not a prerequisite chain. Course prerequisites are shown on each card.</div>
            <div style={{ display: 'flex', gap: '7px', alignItems: 'stretch', overflowX: 'auto', paddingBottom: '4px' }}>
              {[...TEXAS_MATH_COURSES].sort((a, b) => a.order - b.order).map((course, index, ordered) => (
                <div key={course.id} style={{ display: 'flex', alignItems: 'center', flex: '0 0 auto' }}>
                  <button
                    type="button"
                    disabled={!getTexasStandardsForCourse(course.id).length}
                    onClick={() => handleCourseSelect(course.id)}
                    style={{ minWidth: '112px', padding: '10px', borderRadius: '9px', border: selectedCourseId === course.id ? '2px solid #1a73e8' : '1px solid var(--mm-border)', background: selectedCourseId === course.id ? 'var(--mm-primary-soft)' : 'var(--mm-surface)', color: course.registryStatus === 'active' ? 'var(--mm-text-strong)' : 'var(--mm-text-subtle)', cursor: course.registryStatus === 'active' ? 'pointer' : 'default' }}
                  >
                    <strong>{course.label}</strong>
                    <div style={{ fontSize: 'calc(10 * var(--mm-px))', marginTop: '4px', color: course.registryStatus === 'active' ? 'var(--mm-success-text)' : 'var(--mm-text-subtle)' }}>{course.registryStatus === 'active' ? 'TEKS loaded' : 'planned registry'}</div>
                    {getTexasCoursePrerequisites(course.id).length > 0 && <div style={{ fontSize: 'calc(9 * var(--mm-px))', marginTop: '4px', color: 'var(--mm-text-muted)' }}>Prereq: {getTexasCoursePrerequisites(course.id).map((item) => item.shortLabel).join(', ')}</div>}
                  </button>
                  {index < ordered.length - 1 && <span style={{ padding: '0 5px', color: 'var(--mm-text-subtle)', fontWeight: 900 }}>→</span>}
                </div>
              ))}
            </div>
          </section>

          <section style={{ padding: '13px', border: '1px solid var(--mm-tint-border)', borderRadius: '10px', background: 'var(--mm-surface)' }}>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'end' }}>
              <div>
                <div style={{ fontWeight: 900 }}>Trace a TEKS vertically</div>
                <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))', marginTop: '3px' }}>Prior TEKS are support targets. They never replace the current-course TEKS being taught.</div>
              </div>
              <select value={pathwayStandard?.code || ''} onChange={(event) => setSelectedPathwayCode(event.target.value)} aria-label="TEKS to trace" style={{ minWidth: '320px', maxWidth: '100%' }}>
                {selectedRegistry.filter((standard) => !search.trim() || `${standard.code} ${standard.description}`.toLowerCase().includes(search.trim().toLowerCase())).map((standard) => <option key={standard.code} value={standard.code}>{standard.code} — {standard.description}</option>)}
              </select>
            </div>
          </section>

          {/* Prior, current, next: side by side where each column has room, stacked
              on a phone. Three fixed columns left about 100px each at 390px, and the
              bold headings ran over the next column's card border (contrast review,
              teacher-teks/pathway, phone). */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '11px' }}>
            <section>
              <div style={{ fontWeight: 900, marginBottom: '7px', color: 'var(--mm-text-muted)' }}>PRIOR-COURSE SUPPORT</div>
              <div style={{ display: 'grid', gap: '8px' }}>
                {pathway.prior.length ? pathway.prior.map((standard) => <PathwayCard key={standard.code} standard={standard} label="Prerequisite support" onSelect={handlePathwayStandardSelect} />) : <PathwayCard label="Prerequisite support" />}
              </div>
            </section>

            <section>
              <div style={{ fontWeight: 900, marginBottom: '7px', color: 'var(--mm-primary-text)' }}>CURRENT INSTRUCTIONAL TARGET</div>
              <PathwayCard standard={pathway.current || pathwayStandard} label="Keep this TEKS as the grade-level/course target" emphasis />
              <div style={{ marginTop: '9px', padding: '10px', borderRadius: '8px', background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', fontSize: 'calc(11 * var(--mm-px))' }}>
                Auto-differentiation may change generator band or recommend prerequisite practice, but MathMaster preserves this current TEKS as the evidence target unless the teacher explicitly changes it.
              </div>
            </section>

            <section>
              <div style={{ fontWeight: 900, marginBottom: '7px', color: 'var(--mm-text-muted)' }}>NEXT CONNECTED TEKS</div>
              <div style={{ display: 'grid', gap: '8px' }}>
                {pathway.next.length ? pathway.next.map((standard) => <PathwayCard key={standard.code} standard={standard} label="Next connection" onSelect={handlePathwayStandardSelect} />) : <PathwayCard label="Next connection" />}
              </div>
            </section>
          </div>

          {priorPath.length > 1 && (
            <section style={{ padding: '12px', border: '1px solid var(--mm-tint-border)', borderRadius: '10px', background: 'var(--mm-surface)' }}>
              <div style={{ fontWeight: 900, marginBottom: '5px' }}>Multi-level prerequisite support ladder</div>
              <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))', marginBottom: '10px' }}>
                Level 1 is the first support recommendation. Lower levels are a diagnostic roadmap only; MathMaster does not automatically skip a student down multiple grades without evidence from the intervening prerequisite level.
              </div>
              <div role="region" aria-label="Prerequisite support levels" tabIndex={0} style={{ display: 'flex', gap: '8px', alignItems: 'stretch', overflowX: 'auto', paddingBottom: '4px' }}>
                {priorPath.map((level, index) => (
                  <div key={`${level.depth}-${level.courseId}`} style={{ display: 'flex', alignItems: 'center', flex: '0 0 auto' }}>
                    <div style={{ minWidth: '205px', maxWidth: '280px', padding: '10px', borderRadius: '9px', border: index === 0 ? '2px solid #1a73e8' : '1px solid var(--mm-border)', background: index === 0 ? 'var(--mm-primary-subtle)' : 'var(--mm-surface-sunken)' }}>
                      <div style={{ fontSize: 'calc(10 * var(--mm-px))', fontWeight: 900, color: index === 0 ? 'var(--mm-primary-text)' : 'var(--mm-text-muted)' }}>
                        {index === 0 ? 'CURRENT TARGET' : `SUPPORT DEPTH ${level.depth}`} · {getTexasCourse(level.courseId)?.label || level.courseId}
                      </div>
                      <div style={{ marginTop: '6px', fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text)', lineHeight: 1.45 }}>
                        {level.standards.map((standard) => standard.code).join(', ')}
                      </div>
                    </div>
                    {index < priorPath.length - 1 && <span style={{ padding: '0 5px', color: 'var(--mm-text-subtle)', fontWeight: 900 }}>→</span>}
                  </div>
                ))}
              </div>
            </section>
          )}

          <section style={{ padding: '12px', border: '1px solid var(--mm-border-soft)', borderRadius: '10px', background: 'var(--mm-surface)', fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text)' }}>
            <strong>How MathMaster moves between levels:</strong> insufficient evidence stays at the current course and Band 3; Did Not Meet/Approaches evidence can trigger the immediate prior-course TEKS recommendation; MathMaster only moves deeper when evidence shows that prerequisite level is also weak; successful prerequisite work is stored as support evidence and never masquerades as mastery of the current-course TEKS.
          </section>
        </div>
      )}
    </div>
  );
}
