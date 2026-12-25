import React, { useEffect, useMemo, useRef, useState } from 'react';
import StudentDashboardView from '../student/StudentDashboardView.jsx';
import { MyMathPathExperience } from '../student/MyMathPathApp.jsx';
import { STUDENT_DESTINATION } from '../../platform/student/navigationModel.js';
import { buildStudentDashboardModel } from '../../studentDashboardModel.js';
import { buildStudentPathOptions } from '../../platform/path/studentPathOptions.js';
import { buildUnifiedMasteryProfiles } from '../../platform/mastery/unifiedMastery.js';
import {
  assignmentIsForStudent, getAssignmentLifecycle, getDOLState, getIncludedQuestionIndices,
  getSectionAccessState, getWarmupState, prerequisiteAccess, questionIsIncluded,
} from '../../assignmentLifecycle';
import { normalizeQuestionRecord } from '../../attemptPolicy';
import { getStoredAssignmentQuestions } from '../../platform/contract/storedAssignmentV5.js';
import { splitGrade } from '../../platform/teacher/gradeEvidence.js';
import { matchesSmartView } from '../../assignmentSmartViews.js';
import { createTeacherPathRuntime } from '../../platform/simulation/teacherPathRuntime.js';
import { fetchTeacherPathBankSnapshot } from '../../platform/path/pathBankSimulationService.js';
import { buildSimulatorCoverageIndex } from '../../platform/simulation/simulatorCoverageIndex.js';
import { ccmrPlanFrameworks, normalizeStoredCcmrPlan, validateCcmrPlanInput } from '../../platform/ccmr/ccmrPlan.js';
import { teacherErrorSentence } from '../../platform/teacher/teacherErrorWords.js';

// The same grade App.jsx gives a real student: its calculateGrade lives on
// App's closure, so these two lines repeat it. Both read splitGrade, the one
// weighted grade every gradebook and export uses, so a simulated student is
// never graded by different arithmetic (a private copy here once ignored
// question weights, and read V5 assignments as having no questions).
const calculateGrade = (assignmentTracker, assignmentData, { practicePassRedeemed = false, supportProfile = null } = {}) => {
  if (!assignmentTracker || !getStoredAssignmentQuestions(assignmentData).length) return 0;
  return splitGrade({ tracker: assignmentTracker, assignment: assignmentData, practicePassRedeemed, supportProfile }).score ?? 0;
};

// What the simulated student is actually looking at.
//
// These are the student's own components — the same dashboard, the same Path,
// the same CCMR wheels — rendered from a synthetic learner document instead of
// a real one. Nothing is copied: if it renders here, a student is seeing the
// same thing, and if it changes for a student it changes here.
//
// Everything is driven by `nowValue`. A simulated date reaches the calendar
// provider, the assignment lifecycle and the path engine together, so moving
// the date really does move the class through the course rather than relabelling
// a heading.

const VIEWS = [
  ['assignments', 'Assignments'],
  ['path', 'My Math Path'],
];

export default function SimulatedStudentExperience({
  learner,
  assignments = [],
  evidenceAssignments = null,
  // Kept for backward compatibility with older callers. My Math Path no
  // longer uses classroom assignments as its question source; Student
  // Experience reads the secure pathQuestionBank just like production.
  pathQuestionAssignments = null, // eslint-disable-line no-unused-vars
  courseId = 'algebra1',
  classPeriod = 'Period 1',
  pacing = null,
  teacherOverrides = [],
  nowValue = Date.now(),
  assessmentEvidence = {},
  directIndex = null,
  // Retention schedules the teacher has forced on. These used to be hardcoded
  // empty, which pinned `retentionSignal` to 'stable' forever: no retention
  // state was reachable in the simulator at all, so a teacher could not verify
  // the one behaviour they most need to trust — that previously mastered work
  // gets re-checked rather than assumed.
  retentionSchedulesByTEKS = {},
  onStartAssignment = null,
  onChooseSkill = null,
  // Evidence the simulated student produces by actually answering questions,
  // handed back so the slot's learner — and therefore the Path, the wheel and
  // the recommendation panel — moves with it.
  onSimulatedEvidence = null,
  onPathBankLoaded = null,
  onSimulationController = null,
  onSimulationEvent = null,
}) {
  const [view, setView] = useState(() => (assignments.length ? 'assignments' : 'path'));
  const availableViews = assignments.length ? VIEWS : VIEWS.filter(([id]) => id === 'path');
  // Work done inside a path session lives here until the parent takes it,
  // which is what makes the Path visibly react to a real answer.
  const [sessionAssignments, setSessionAssignments] = useState([]);

  const evidenceRef = useRef(onSimulatedEvidence);
  evidenceRef.current = onSimulatedEvidence;
  const bankLoadedRef = useRef(onPathBankLoaded);
  bankLoadedRef.current = onPathBankLoaded;

  // Student Experience uses the ACTUAL secure Path bank, not whatever classroom
  // assignments happen to exist. This is the critical distinction: a student
  // with zero assignments still has My Math Path work, while an empty Path bank
  // is honestly shown as an empty Path bank.
  const [pathBankQuestions, setPathBankQuestions] = useState(null);
  const [pathBankError, setPathBankError] = useState(null);
  useEffect(() => {
    let cancelled = false;
    setPathBankQuestions(null);
    setPathBankError(null);
    fetchTeacherPathBankSnapshot().then((records) => {
      if (!cancelled) {
        setPathBankQuestions(records);
        bankLoadedRef.current?.(records);
      }
    }).catch((error) => {
      if (!cancelled) setPathBankError(teacherErrorSentence(error, 'Could not read the secure Path bank.'));
    });
    return () => { cancelled = true; };
  }, [courseId]);

  // One runtime per learner/bank snapshot. The student's own container calls it
  // exactly as it calls the live service, so the renderer below does not know
  // whether the learner is synthetic or real.
  // The learner is read through a ref at construction time and SYNCED
  // afterwards, deliberately. It used to sit in the dependency array — but the
  // runtime mutates the learner on every recorded attempt and publishes it back
  // up, so the learner prop changed after every answer, the memo re-ran, and a
  // brand-new runtime with an empty session map replaced the one the student
  // container was still holding a session id for. The second question of every
  // simulated session died on "That simulated session no longer exists."
  const learnerRef = useRef(learner);
  learnerRef.current = learner;
  // Retention schedules follow the same read-through-a-ref, sync-afterwards
  // pattern: a finished retention check moves them inside the runtime, which
  // publishes them back up exactly as production's submitPathResponse does.
  const retentionSchedulesRef = useRef(retentionSchedulesByTEKS);
  retentionSchedulesRef.current = retentionSchedulesByTEKS;
  const runtime = useMemo(() => (pathBankQuestions ? createTeacherPathRuntime({
    assignments,
    pathBankQuestions,
    courseId,
    learner: learnerRef.current,
    retentionSchedulesByTEKS: retentionSchedulesRef.current,
    onChange: ({ learner: nextLearner, sessionAssignment, retentionSchedulesByTEKS: nextSchedules }) => {
      setSessionAssignments((current) => [
        ...current.filter((entry) => entry.id !== sessionAssignment.id),
        sessionAssignment,
      ]);
      evidenceRef.current?.({
        learner: nextLearner,
        sessionAssignment,
        ...(nextSchedules ? { retentionSchedulesByTEKS: nextSchedules } : {}),
      });
    },
    // A deliberate reset (new slot, or "Reset simulated student") DOES replace
    // the runtime, because the learner identity changed.
  }) : null), [assignments, pathBankQuestions, courseId, learner?.id]);

  // Teacher force-skill actions rewrite the learner without changing its id.
  // Hand those through rather than rebuilding.
  useEffect(() => { runtime?.syncLearner?.(learner); }, [runtime, learner]);
  // "Make Retention Due" rewrites the schedules the same way.
  useEffect(() => { runtime?.syncRetentionSchedules?.(retentionSchedulesByTEKS); }, [runtime, retentionSchedulesByTEKS]);

  // Flatten the synthetic learner's recorded attempts into the evidence-event
  // shape the practice-history timeline reads.
  const simulatedEvidenceEvents = useMemo(() => {
    const events = [];
    sessionAssignments.forEach((assignment) => {
      const grades = learner?.gradesByAssignment?.[assignment.id] || {};
      Object.entries(grades).forEach(([index, record]) => {
        const question = assignment.questions?.[Number(index)];
        if (!question) return;
        events.push({
          eventKey: `${assignment.id}:${index}`,
          occurredAt: record?.lastAttemptAt || record?.recordedAt || nowValue,
          alignmentKeys: question.alignmentKeys || [],
          questionSnapshot: {
            familyId: question.familyId || null,
            dok: question.dok || null,
            difficultyBand: question.difficultyBand || null,
          },
          source: { kind: 'myMathPath', activityRole: 'practice', activitySessionId: assignment.id },
          performance: {
            score: record?.status === 'correct' ? 1 : 0,
            isCorrect: record?.status === 'correct',
            attemptNumber: record?.totalAttempts || 1,
            status: 'finalized',
            isMathematicallyIndependent: record?.supportUsage?.isMathematicallyIndependent !== false,
          },
          supportUsage: record?.supportUsage || {},
        });
      });
    });
    return events;
  }, [sessionAssignments, learner, nowValue]);

  const simulatorCoverage = useMemo(
    () => (pathBankQuestions ? buildSimulatorCoverageIndex(pathBankQuestions, { courseId }) : null),
    [pathBankQuestions, courseId],
  );
  useEffect(() => { setSessionAssignments([]); }, [runtime]);
  useEffect(() => { if (!assignments.length) setView('path'); }, [assignments.length]);

  // Everything the engines read: the teacher's assignments plus whatever the
  // simulated student has done in a path session.
  const allAssignments = useMemo(
    () => [...(evidenceAssignments || assignments), ...sessionAssignments],
    [evidenceAssignments, assignments, sessionAssignments],
  );

  // The real engines, over the synthetic document. No mocks anywhere in here.
  const pathOptions = useMemo(() => (pacing ? buildStudentPathOptions({
    student: learner,
    assignments: allAssignments,
    courseId,
    pacing,
    teacherOverrides,
    nowValue,
  }) : null), [learner, allAssignments, courseId, pacing, teacherOverrides, nowValue]);

  const masteryData = useMemo(() => {
    // The same builder the live student's wheel and Path map read, with no
    // server document — a simulated learner has none — so the simulator applies
    // the identical Mastered rule.
    return {
      masteryProfilesByTEKS: buildUnifiedMasteryProfiles({ student: learner, assignments: allAssignments, serverProfiles: {}, retentionSchedulesByTEKS }),
      retentionSchedulesByTEKS,
    };
  }, [learner, allAssignments, retentionSchedulesByTEKS]);

  const dashboard = useMemo(() => buildStudentDashboardModel({
    assignments,
    classId: learner?.classId || null,
    classPeriod,
    nowValue,
    tracker: learner?.gradesByAssignment || {},
    assignmentActivity: {},
    classworkGradesByAssignment: {},
    classSchedule: null,
    resumeAction: null,
    providers: {
      assignmentIsForStudent,
      getAssignmentLifecycle,
      prerequisiteAccess,
      calculateGrade,
      // A simulation has no bell schedule, so a Warm-Up/DOL window cannot be
      // placed in a class period. Read without one, the real windows say
      // "locked" on their day and "closed" (Finished) afterwards. The
      // simulated student instead sees timed sections as untimed — open
      // whenever the lesson is, the same as a window switched off.
      getDOLState: (args) => ({ ...getDOLState(args), enabled: false, status: 'unavailable' }),
      getWarmupState: (args) => ({ ...getWarmupState(args), enabled: false, status: 'unavailable' }),
      getSectionAccessState,
      getIncludedQuestionIndices,
      normalizeQuestionRecord,
      questionIsIncluded,
      assignmentHasHeldTeacherFeedback: () => false,
      matchesSmartView,
    },
  }), [assignments, classPeriod, nowValue, learner]);

  // The simulated student's CCMR plan. A teacher sets goals and a test date in
  // the student's own CCMR hub below, exactly as a student would; the saves
  // stay here in memory and never reach the setMyCcmrPlan callable or a real
  // student's document. The same plan feeds the CCMR screens (through the
  // context override) and reaches the weekly planner (through `ccmrPlan`),
  // where a plan only ever chooses the format of a test-practice slot. This
  // simulator hands the planner no class weekly settings and no course level,
  // so its week is planned like a standard class that expects no test
  // practice: a goal or a test date changes the CCMR screens here, not the
  // simulated week. (This comment used to say the week follows them; MP17.)
  //
  // One plan per simulated learner: each slot is a different synthetic
  // student (its id names the slot), and one student's test date must not
  // follow the teacher into another slot.
  const learnerKey = learner?.id || 'simulated';
  const [simulatedCcmrPlans, setSimulatedCcmrPlans] = useState({});
  const simulatedCcmrPlan = simulatedCcmrPlans[learnerKey] || null;
  const saveSimulatedCcmrPlan = (request) => {
    // The callable's own rule, so the simulator refuses what production refuses.
    const validated = validateCcmrPlanInput(request, { now: Date.now() });
    if (!validated.ok) {
      return Promise.reject(Object.assign(new Error(validated.message), { code: 'functions/invalid-argument' }));
    }
    const plan = normalizeStoredCcmrPlan({ ...validated.plan, updatedAt: Date.now() });
    setSimulatedCcmrPlans((current) => ({ ...current, [learnerKey]: plan }));
    return Promise.resolve(plan);
  };

  // The forced CCMR evidence, handed straight to the student's own CCMR
  // screens: a teacher who sets SAT proficiency to 45% should watch the real
  // wheel become a transfer gap, not read a number in an inspector.
  const assessmentContext = useMemo(() => ({
    assessmentEvidence,
    directIndex,
    goals: ccmrPlanFrameworks(simulatedCcmrPlan),
    teacherPriorities: [],
  }), [assessmentEvidence, directIndex, simulatedCcmrPlan]);

  return (
    <div>
      <div role="group" aria-label="Simulated student view" style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        {availableViews.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setView(id)}
            aria-pressed={view === id}
            style={{
              minHeight: 40, padding: '8px 14px', borderRadius: 999, cursor: 'pointer',
              border: `1px solid ${view === id ? '#1a73e8' : 'var(--mm-tint-border)'}`,
              background: view === id ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
              color: view === id ? 'var(--mm-primary-text)' : 'var(--mm-text)', fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {view === 'assignments' && (
        <StudentDashboardView
          dashboard={dashboard}
          student={{ id: learner?.displayName || 'Simulated student', classPeriod, inclusionStatus: false }}
          supportPresentation={{}}
          onStartAssignment={(assignmentId, questionIndex) => onStartAssignment?.(assignmentId, questionIndex)}
          onOpenMathPath={() => setView('path')}
          // The simulator has its own view switcher above this dashboard and is
          // showing a synthetic learner. Wiring the student's global nav here
          // would send a teacher into a REAL student surface from inside a
          // simulation, so Path is the only destination it answers.
          onNavigate={(destination) => { if (destination === STUDENT_DESTINATION.MATH_PATH) setView('path'); }}
          onLogout={null}
          recommended={{
            student: learner,
            assignments,
            courseId,
            pacing,
            pathOptions,
            onChooseSkill: (card) => onChooseSkill?.(card),
          }}
        />
      )}

      {view === 'path' && pathBankError && (
        <div role="alert" style={{ padding: 18, border: '1px solid var(--mm-error-border-soft)', borderRadius: 10, background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)', lineHeight: 1.55 }}>
          <strong>Could not load the secure Path bank.</strong><br />{pathBankError}
        </div>
      )}

      {view === 'path' && !pathBankError && !runtime && (
        <div style={{ padding: 32, textAlign: 'center', color: 'var(--mm-primary-text)', fontWeight: 800 }}>Loading the secure My Math Path question bank…</div>
      )}

      {view === 'path' && runtime && (
        <>
          <div style={{ marginBottom: 10, padding: '9px 11px', borderRadius: 8, background: pathBankQuestions.length ? 'var(--mm-success-bg)' : 'var(--mm-warning-bg)', color: pathBankQuestions.length ? 'var(--mm-success-text)' : 'var(--mm-warning-text)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.45 }}>
            <strong>Production Path-bank simulation.</strong> {pathBankQuestions.length
              ? `${pathBankQuestions.length} active secure bank questions loaded. Classroom assignments are evidence only; they are not the Path content source.`
              : 'The secure Path bank is empty. Initialize it in Administration → Path content coverage before expecting students to have Path practice.'}
          </div>
          <MyMathPathExperience
            studentId={learner?.id || 'simulated'}
            studentName={learner?.displayName || 'Simulated student'}
            assignments={assignments}
            pathOptions={pathOptions}
            courseId={courseId}
            studentRecord={learner}
            masteryData={masteryData}
            sessionProvider={runtime}
            coverageOverride={simulatorCoverage}
            onSimulationController={onSimulationController}
            onSimulationEvent={onSimulationEvent}
            // The simulated learner's OWN evidence, so the practice-history
            // timeline shows a teacher what each forced outcome actually
            // recorded. Hardcoding this empty meant "Force Hint Usage" could
            // not be checked against the evidence it produced.
            evidenceEvents={simulatedEvidenceEvents}
            loading={false}
            assessmentContextOverride={assessmentContext}
            ccmrPlan={simulatedCcmrPlan}
            onSaveCcmrPlan={saveSimulatedCcmrPlan}
            onExit={assignments.length ? () => setView('assignments') : null}
          />
        </>
      )}
    </div>
  );
}
