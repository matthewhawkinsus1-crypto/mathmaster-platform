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
 * The list reads the workspace's assignments, plus four reads: the class's
 * Late Pass settings (one document), the marking-period settings (one
 * document, read here so that a failed read is a failed read: the
 * workspace's own copy falls back to "no current period" without a word,
 * finding 7), and the class's TEAMS make-up rules and TEAMS marking-period
 * dates (the TEAMS screens' own callables, each kept for the visit:
 * platform/gradeTransfer/teamsVisitReads.js). It writes nothing: "Change"
 * opens the assignment's setup, where the switch is.
 *
 * The list is drawn only when every read is in (latePassNotAllowedView): a
 * read that failed shows an error with Try again, never "allowed", and a
 * class with no assignments here is never "allowed on every assignment". It
 * follows a save: the settings form below hands it what it saved, and the
 * assignments are the workspace's live list.
 *
 * The two settings forms are folded. A fold's form is mounted when it is
 * first opened, not before: closed, it read its documents on every visit
 * (finding 8).
 */
import { useEffect, useMemo, useState } from 'react';
import { db } from '../../../firebase.js';
import { loadLatePassClassPolicy } from '../../../platform/rewards/rewardsClient.js';
import { readTeamsMakeupRules, getTeamsSyncStateForVisit } from '../../../platform/gradeTransfer/teamsVisitReads.js';
import { READ, latePassNotAllowedView, teamsMakeupAssignmentIds } from '../../../platform/rewards/latePassNotAllowed.js';
import { assignmentIsForStudent } from '../../../assignmentLifecycle.js';
import { GRADING_PERIOD_SETTINGS_DOC, normalizeGradingPeriodSettings } from '../../../platform/student/gradingPeriods.js';
import { isTestCycleAssignment } from '../../../platform/assessment/testCycle.js';
import { studentsInClass } from '../../../../functions/shared/classModel.mjs';
import { formatStudentName } from '../../../platform/studentName.js';
import { orderClassesForChooser } from '../../../platform/teacher/nextView/teacherPlaces.js';
import '../teacherWorkspace.css';
import './teacherNext.css';
import { readSharedSetting } from '../../../platform/district/districtSettings.js';

// The marking-period settings, as saved: read here, so the list can tell "not read" and
// "could not be read" from "no marking periods set up". One document.
const loadMarkingPeriodSettings = async () => {
  const snapshot = await readSharedSetting(db, GRADING_PERIOD_SETTINGS_DOC);
  return normalizeGradingPeriodSettings(snapshot.exists() ? snapshot.data() : {});
};

// A folded form, mounted when the fold is first opened and kept from then on.
function Fold({ title, children }) {
  const [opened, setOpened] = useState(false);
  return (
    <details className="tn-fold" onToggle={(event) => { if (event.currentTarget.open) setOpened(true); }}>
      <summary>{title}</summary>
      {opened && children}
    </details>
  );
}

function LatePassNotAllowedList({ classId, assignments, savedPolicy, nowMs, onChangeAssignment, onOpenAssignment }) {
  // Each read is loading, ready or failed, and a failed read is never taken for "nothing saved".
  const [policyRead, setPolicyRead] = useState({ status: READ.LOADING });
  const [makeupsRead, setMakeupsRead] = useState({ status: READ.LOADING });
  const [teamsRead, setTeamsRead] = useState({ status: READ.LOADING });
  const [periodsRead, setPeriodsRead] = useState({ status: READ.LOADING });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    // Try again asks the server; a first look may use what this visit already read.
    const fresh = attempt > 0;
    setPolicyRead({ status: READ.LOADING });
    setMakeupsRead({ status: READ.LOADING });
    setTeamsRead({ status: READ.LOADING });
    loadLatePassClassPolicy({ db, classId })
      .then((stored) => { if (live) setPolicyRead({ status: READ.READY, value: stored || null }); })
      .catch(() => { if (live) setPolicyRead({ status: READ.FAILED }); });
    // A class not linked to TEAMS answers with no make-up rules and no dates; a read that fails is a failure.
    // The make-up rules are asked of the server each time this list is opened or refreshed, and kept only
    // while it stays open: an answer from an earlier look could miss a make-up named since.
    readTeamsMakeupRules({ classId })
      .then((rules) => { if (live) setMakeupsRead({ status: READ.READY, value: teamsMakeupAssignmentIds(rules), fresh: rules.fresh === true }); })
      .catch(() => { if (live) setMakeupsRead({ status: READ.FAILED }); });
    getTeamsSyncStateForVisit({ classId, fresh })
      .then((state) => { if (live) setTeamsRead({ status: READ.READY, value: state || null }); })
      .catch(() => { if (live) setTeamsRead({ status: READ.FAILED }); });
    return () => { live = false; };
  }, [classId, attempt]);
  // The marking periods are the school's, not the class's: read once, and again on Try again.
  useEffect(() => {
    let live = true;
    setPeriodsRead({ status: READ.LOADING });
    loadMarkingPeriodSettings()
      .then((settings) => { if (live) setPeriodsRead({ status: READ.READY, value: settings }); })
      .catch(() => { if (live) setPeriodsRead({ status: READ.FAILED }); });
    return () => { live = false; };
  }, [attempt]);
  // Settings saved on this page (the form below) are what the list shows next, with no second read.
  useEffect(() => {
    if (savedPolicy?.classId === classId) setPolicyRead({ status: READ.READY, value: savedPolicy.policy });
  }, [savedPolicy, classId]);

  // The clock to the minute is enough for "is it closed": the list is not rebuilt on every tick.
  const nowMinute = Math.floor((Number(nowMs) || Date.now()) / 60_000) * 60_000;
  const view = useMemo(() => latePassNotAllowedView({
    // The assignments are the workspace's live list, which has no "arrived" signal a screen can read without
    // adding to every student's first load. So it is taken as it is, and an empty list is never "allowed":
    // the view says "No assignments in this class" (latePassNotAllowedView), whether none exist or none came yet.
    reads: { policy: policyRead, makeups: makeupsRead, periods: periodsRead, teams: teamsRead, assignments: { status: READ.READY } },
    assignments: assignments.filter((assignment) => assignmentIsForStudent(assignment, { classId })),
    classId,
    secureModeOf: (assignment) => isTestCycleAssignment(assignment),
    nowMs: nowMinute,
  }), [assignments, classId, policyRead, makeupsRead, periodsRead, teamsRead, nowMinute]);

  const ready = view.status === READ.READY;
  return (
    <section aria-labelledby="tn-lp-not-allowed" className="tw-card">
      <h3 id="tn-lp-not-allowed" className="tw-card__title">
        Where a Late Pass is not allowed {ready && <span className="tw-muted">({view.total})</span>}
        {ready && <button type="button" className="tw-link tw-small" style={{ marginLeft: 8 }} onClick={() => setAttempt((value) => value + 1)}>Refresh</button>}
      </h3>
      <p className="tw-small tw-muted" style={{ margin: '2px 0 10px' }}>
        {ready && !view.currentPeriod ? 'Every assignment in this class (no marking period is set as current).' : 'This marking period\'s assignments in this class.'}
      </p>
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
      {ready && view.assignmentCount === 0 && <p className="tn-empty">{view.currentPeriod ? 'No assignments in this class this marking period.' : 'No assignments in this class.'}</p>}
      {view.allAllowed && <p className="tn-empty">A Late Pass can be used on every assignment.</p>}
      {ready && !view.makeupsFresh && view.total === 0 && view.assignmentCount > 0 && !view.classOff && <p className="tn-empty">Nothing is listed from the make-up rules read earlier. Refresh to check them again.</p>}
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
                  <span>
                    <button type="button" className="tw-link" onClick={() => onOpenAssignment(item.assignmentId, classId)}>{item.title}</button>
                    {item.exceptStudents > 0 && <span className="tw-small tw-muted"> · except {item.exceptStudents} student{item.exceptStudents === 1 ? '' : 's'} with an individual extension</span>}
                  </span>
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
  onOpenAssignment, onChangeAssignment, parts,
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
            nowMs={nowMs}
            onOpenAssignment={onOpenAssignment}
            onChangeAssignment={onChangeAssignment}
          />
          <Fold key={`late:${classRecord.classId}`} title="Late Pass settings">
            <LatePassClassSettings classId={classRecord.classId} className={className} onSaved={(policy) => setSavedPolicy({ classId: classRecord.classId, policy })} />
          </Fold>
          <Fold key={`practice:${classRecord.classId}`} title="Practice Pass limit">
            <PracticePassLimitSetting classId={classRecord.classId} className={className} />
          </Fold>
        </div>
        <div className="tn-two__col">
          <ClassRewardCatalogEditor classId={classRecord.classId} ownerUid={user.uid} className={className} />
        </div>
      </div>
    </div>
  );
}
