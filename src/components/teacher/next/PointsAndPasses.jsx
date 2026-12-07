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
 * TEAMS make-up rules (getTeamsSyncMirror, the TEAMS gradebook's read). It writes nothing: "Change" opens
 * the assignment's setup, where the switch is.
 */
import { useEffect, useMemo, useState } from 'react';
import { db } from '../../../firebase.js';
import { loadLatePassClassPolicy } from '../../../platform/rewards/rewardsClient.js';
import { getTeamsSyncMirror } from '../../../platform/gradeTransfer/teamsSyncStore.js';
import { latePassNotAllowed, teamsMakeupAssignmentIds } from '../../../platform/rewards/latePassNotAllowed.js';
import { assignmentIsForStudent } from '../../../assignmentLifecycle.js';
import { resolveAssignmentGradingPeriod } from '../../../platform/student/gradingPeriods.js';
import { isTestCycleAssignment } from '../../../platform/assessment/testCycle.js';
import { studentsInClass } from '../../../../functions/shared/classModel.mjs';
import { formatStudentName } from '../../../platform/studentName.js';
import { orderClassesForChooser } from '../../../platform/teacher/nextView/teacherPlaces.js';
import '../teacherWorkspace.css';
import './teacherNext.css';

function LatePassNotAllowedList({ classId, assignments, gradingPeriodSettings, onChangeAssignment, onOpenAssignment }) {
  // null: not read yet. The class's saved settings, and its make-up rules.
  const [policy, setPolicy] = useState(undefined);
  const [makeupIds, setMakeupIds] = useState(undefined);
  useEffect(() => {
    let live = true;
    setPolicy(undefined);
    setMakeupIds(undefined);
    loadLatePassClassPolicy({ db, classId }).then((stored) => { if (live) setPolicy(stored || null); }).catch(() => { if (live) setPolicy(null); });
    // A class not linked to TEAMS has no make-up rules; a read that fails leaves make-ups unknown.
    getTeamsSyncMirror({ classId }).then((mirror) => { if (live) setMakeupIds(teamsMakeupAssignmentIds(mirror)); }).catch(() => { if (live) setMakeupIds(null); });
    return () => { live = false; };
  }, [classId]);

  const currentPeriodId = gradingPeriodSettings?.currentPeriodId || null;
  const view = useMemo(() => {
    const inClass = assignments
      .filter((assignment) => assignmentIsForStudent(assignment, { classId }))
      .filter((assignment) => !currentPeriodId || resolveAssignmentGradingPeriod(assignment, gradingPeriodSettings)?.id === currentPeriodId);
    return latePassNotAllowed({
      assignments: inClass,
      classPolicy: policy || null,
      makeupIds: makeupIds instanceof Set ? makeupIds : null,
      secureModeOf: (assignment) => isTestCycleAssignment(assignment),
    });
  }, [assignments, classId, currentPeriodId, gradingPeriodSettings, policy, makeupIds]);

  // Tests and switches show at once; the make-up rules are a slower read.
  const loading = policy === undefined;
  const checkingMakeups = makeupIds === undefined;
  return (
    <section aria-labelledby="tn-lp-not-allowed" className="tw-card">
      <h3 id="tn-lp-not-allowed" className="tw-card__title">
        Where a Late Pass is not allowed {!loading && <span className="tw-muted">({view.total})</span>}
      </h3>
      <p className="tw-small tw-muted" style={{ margin: '2px 0 10px' }}>This marking period&apos;s assignments in this class.</p>
      {loading && <p role="status" className="tn-empty">Checking this class…</p>}
      {!loading && view.classOff && (
        <p className="tw-notice" data-tone="warning">Late Passes are off for this whole class. Turn them on in Late Pass settings.</p>
      )}
      {!loading && checkingMakeups && <p role="status" className="tw-small tw-muted">Checking this class&apos;s TEAMS make-up rules…</p>}
      {!loading && !checkingMakeups && !view.makeupsKnown && (
        <p className="tw-small tw-muted">This class&apos;s TEAMS make-up rules could not be read, so make-ups are not listed.</p>
      )}
      {!loading && !checkingMakeups && view.total === 0 && !view.classOff && <p className="tn-empty">A Late Pass can be used on every assignment.</p>}
      {!loading && view.groups.map((group) => (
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
            gradingPeriodSettings={gradingPeriodSettings}
            onOpenAssignment={onOpenAssignment}
            onChangeAssignment={onChangeAssignment}
          />
          <details className="tn-fold">
            <summary>Late Pass settings</summary>
            <LatePassClassSettings classId={classRecord.classId} className={className} />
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
