/*
 * FAMILIES → POINTS & PASSES (docs/plans/2026-12-07-teacher-view-redesign.md,
 * sections 2 and 6; audit finding 12).
 *
 * One page per class for what was five screens down the class page, on the
 * gradebook and inside Assignment Review: reward requests waiting, the
 * rewards list, the Practice Pass limit, and Late Passes: the class's
 * settings, how many were used, and the assignments where a Late Pass is NOT
 * allowed, grouped by the rule that refuses it (the owner's deferred idea).
 *
 * Every part but that list is the existing component, given what the class
 * page gives it, so nothing about rewards or passes behaves differently.
 * The list reads what is already loaded, plus two reads the classic screens
 * already make for the class: its Late Pass settings (one document) and its
 * TEAMS make-up rules (getTeamsSyncMirror, the TEAMS gradebook's read). It
 * writes nothing: "Change" opens the assignment's setup, where the switch is.
 *
 * The list is drawn only when its two reads are in (latePassNotAllowedView):
 * a read that failed shows an error with Try again, never "allowed", and a
 * class with no assignments here is never "allowed on every assignment". It
 * follows a save: the settings form below hands it what it saved, and the
 * assignments are the workspace's live list.
 */
import { useEffect, useMemo, useState } from 'react';
import { db } from '../../../firebase.js';
import { loadLatePassClassPolicy } from '../../../platform/rewards/rewardsClient.js';
import { getTeamsSyncMirror } from '../../../platform/gradeTransfer/teamsSyncStore.js';
import { READ, latePassNotAllowedView, teamsMakeupAssignmentIds } from '../../../platform/rewards/latePassNotAllowed.js';
import { assignmentIsForStudent } from '../../../assignmentLifecycle.js';
import { resolveAssignmentGradingPeriod } from '../../../platform/student/gradingPeriods.js';
import { isTestCycleAssignment } from '../../../platform/assessment/testCycle.js';
import { studentsInClass } from '../../../../functions/shared/classModel.mjs';
import { formatStudentName } from '../../../platform/studentName.js';
import { orderClassesForChooser } from '../../../platform/teacher/nextView/teacherPlaces.js';
import '../teacherWorkspace.css';
import './teacherNext.css';

function LatePassNotAllowedList({ classId, assignments, savedPolicy, gradingPeriodSettings, onChangeAssignment, onOpenAssignment }) {
  // The class's saved settings and its make-up rules: each read is loading,
  // ready or failed, and a failed read is never taken for "nothing saved".
  const [policyRead, setPolicyRead] = useState({ status: READ.LOADING });
  const [makeupsRead, setMakeupsRead] = useState({ status: READ.LOADING });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setPolicyRead({ status: READ.LOADING });
    setMakeupsRead({ status: READ.LOADING });
    loadLatePassClassPolicy({ db, classId })
      .then((stored) => { if (live) setPolicyRead({ status: READ.READY, value: stored || null }); })
      .catch(() => { if (live) setPolicyRead({ status: READ.FAILED }); });
    // A class not linked to TEAMS answers with no make-up rules; a read that fails is a failure.
    getTeamsSyncMirror({ classId })
      .then((mirror) => { if (live) setMakeupsRead({ status: READ.READY, value: teamsMakeupAssignmentIds(mirror) }); })
      .catch(() => { if (live) setMakeupsRead({ status: READ.FAILED }); });
    return () => { live = false; };
  }, [classId, attempt]);
  // Settings saved on this page (the form below) are what the list shows next, with no second read.
  useEffect(() => {
    if (savedPolicy?.classId === classId) setPolicyRead({ status: READ.READY, value: savedPolicy.policy });
  }, [savedPolicy, classId]);

  const currentPeriodId = gradingPeriodSettings?.currentPeriodId || null;
  const view = useMemo(() => {
    const inClass = assignments
      .filter((assignment) => assignmentIsForStudent(assignment, { classId }))
      .filter((assignment) => !currentPeriodId || resolveAssignmentGradingPeriod(assignment, gradingPeriodSettings)?.id === currentPeriodId);
    return latePassNotAllowedView({
      // The assignments are the workspace's live list, which has no "arrived" signal a screen can read without
      // adding to every student's first load. So it is taken as it is, and an empty list is never "allowed":
      // the view says "No assignments in this class" (latePassNotAllowedView), whether none exist or none came yet.
      reads: { policy: policyRead, makeups: makeupsRead, assignments: { status: READ.READY } },
      assignments: inClass,
      secureModeOf: (assignment) => isTestCycleAssignment(assignment),
    });
  }, [assignments, classId, currentPeriodId, gradingPeriodSettings, policyRead, makeupsRead]);

  const ready = view.status === READ.READY;
  return (
    <section aria-labelledby="tn-lp-not-allowed" className="tw-card">
      <h3 id="tn-lp-not-allowed" className="tw-card__title">
        Where a Late Pass is not allowed {ready && <span className="tw-muted">({view.total})</span>}
      </h3>
      <p className="tw-small tw-muted" style={{ margin: '2px 0 10px' }}>This marking period&apos;s assignments in this class.</p>
      {view.status === READ.LOADING && <p role="status" className="tn-empty">Checking this class…</p>}
      {view.status === READ.FAILED && (
        <div role="alert" className="tw-notice" data-tone="danger">
          <span>Could not read {view.failed.join(' and ')}, so this list is not shown. </span>
          <button type="button" className="tw-btn tw-btn--sm" onClick={() => setAttempt((value) => value + 1)}>Try again</button>
        </div>
      )}
      {ready && view.classOff && (
        <p className="tw-notice" data-tone="warning">Late Passes are off for this whole class. Turn them on in Late Pass settings.</p>
      )}
      {ready && view.assignmentCount === 0 && <p className="tn-empty">No assignments in this class this marking period.</p>}
      {view.allAllowed && <p className="tn-empty">A Late Pass can be used on every assignment.</p>}
      {view.groups.map((group) => (
        <details key={group.id} className="tn-fold" open={group.id !== 'test'}>
          <summary>
            {group.title} <span className="tw-muted">({group.items.length})</span>
            <span className="tw-small tw-muted tn-fold__rule">{group.rule}</span>
          </summary>
          <ul className="tn-needs__list">
            {group.items.map((item) => {
              const assignment = assignments.find((entry) => entry.id === item.assignmentId) || null;
              return (
                <li key={item.assignmentId} className="tn-needs__row">
                  <button type="button" className="tw-link" onClick={() => onOpenAssignment(item.assignmentId, classId)}>{item.title}</button>
                  {group.change && assignment && (
                    <button type="button" className="tw-btn tw-btn--sm" onClick={() => onChangeAssignment(assignment)}>
                      {group.change === 'allow' ? 'Allow in setup' : 'Change in setup'}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </section>
  );
}

export default function PointsAndPasses({
  classes = [], students = [], assignments = [], activeClassId = null, onSelectClass, user, nowMs,
  gradingPeriodSettings = null, onOpenAssignment, onChangeAssignment, parts,
}) {
  // The class settings last saved on this page: the list below shows them at once.
  const [savedPolicy, setSavedPolicy] = useState(null);
  const { ClassRewardRequestsPanel, ClassRewardCatalogEditor, PracticePassLimitSetting, LatePassClassSettings, LatePassClassLine } = parts;
  const classRecord = classes.find((entry) => entry.classId === activeClassId) || null;
  const studentNames = useMemo(() => (classRecord ? Object.fromEntries(
    studentsInClass({ students, classes, classId: classRecord.classId }).map((student) => [student.id, formatStudentName(student)]),
  ) : {}), [classRecord, students, classes]);

  if (!classRecord) {
    const ordered = orderClassesForChooser(classes);
    return (
      <div className="tn-home">
        <h2 className="tn-home__title">Points &amp; passes</h2>
        <p className="tw-muted" style={{ margin: 0 }}>Rewards and passes are set for one class. Choose a class.</p>
        <div className="tw-row">
          {[...ordered.classes, ...ordered.testClasses].map((entry) => (
            <button key={entry.classId} type="button" className="tw-chip" onClick={() => onSelectClass({ classId: entry.classId, classPeriod: entry.period || null })}>
              {entry.name || entry.period}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const className = classRecord.name;
  return (
    <div className="tn-home">
      <div className="tn-home__head">
        <h2 className="tn-home__title">Points &amp; passes</h2>
        <span className="tw-muted tw-small">{className}</span>
      </div>
      <ClassRewardRequestsPanel classId={classRecord.classId} teacherEmail={user.email} studentNames={studentNames} nowMs={nowMs} />
      <div className="tn-two">
        <div className="tn-two__col">
          <LatePassClassLine classId={classRecord.classId} />
          <LatePassNotAllowedList
            classId={classRecord.classId}
            assignments={assignments}
            savedPolicy={savedPolicy}
            gradingPeriodSettings={gradingPeriodSettings}
            onOpenAssignment={onOpenAssignment}
            onChangeAssignment={onChangeAssignment}
          />
          <details className="tn-fold">
            <summary>Late Pass settings</summary>
            <LatePassClassSettings classId={classRecord.classId} className={className} onSaved={(policy) => setSavedPolicy({ classId: classRecord.classId, policy })} />
          </details>
          <details className="tn-fold">
            <summary>Practice Pass limit</summary>
            <PracticePassLimitSetting classId={classRecord.classId} className={className} />
          </details>
        </div>
        <div className="tn-two__col">
          <ClassRewardCatalogEditor classId={classRecord.classId} ownerUid={user.uid} className={className} />
        </div>
      </div>
    </div>
  );
}
