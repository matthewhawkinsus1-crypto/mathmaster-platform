// My Math Path when the week cannot be frozen (resolveWeeklyPathGoalSnapshot rejects), in a real browser.
//
// The REAL MyMathPathExperience, as the live student sees it: its week is the REAL page-wide
// createStudentWeeklyPath (studentWeeklyPath.js), bound to one student and class as App.jsx binds it. Only
// that object's client is made up: `?resolve=fails` rejects every freeze, `?resolve=ok` freezes with the
// server's own rule. The completions answer "none yet", the week has no frozen goal yet, the history is
// empty. A React Profiler counts the page's commits and the client counts its calls, so the runner can
// tell a page that renders and settles from one that renders over and over.
//
// HOW TO RUN: see tests/browser/myPathFreezeFailure.mjs. No network is used.
import React, { Profiler, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import '../../src/App.css';
import { createStudentWeeklyPath } from '../../src/platform/path/studentWeeklyPath.js';
import { buildStudentPathOptions } from '../../src/platform/path/studentPathOptions.js';
import { freezeWeeklyPathGoalProposal } from '../../functions/shared/weeklyPathSlotAuthority.mjs';

const STUDENT = { id: 'harness-student', classId: 'harness-class', profile: { course: 'algebra1', courseLevel: 'standard' } };
const params = new URLSearchParams(window.location.search);
const mode = params.get('resolve') || 'fails';
// `container=1`: App's own default export (it reads its data itself; with no network those reads fail).
const container = params.get('container') === '1';
// `churn=1`: the parent renders again every 300ms with new prop objects, as App does when a subscription answers.
const churn = params.get('churn') === '1';

// `ticks`: how many times the churning parent has asked to render again. `commitsAtTick`: the commits counted when
// the tick numbered SNAPSHOT_TICK began, so two pages are compared at the same tick, not at the same wall-clock time.
const SNAPSHOT_TICK = 15;
const counts = { commits: 0, resolve: 0, completions: 0, goal: 0, history: 0, ticks: 0, snapshotTick: SNAPSHOT_TICK, commitsAtTick: null };
window.__mmFreeze = counts;

const client = {
  goal: async () => { counts.goal += 1; return null; },
  completions: async () => { counts.completions += 1; return { completions: [], inProgress: [] }; },
  history: async () => { counts.history += 1; return { weeks: [], streak: 0 }; },
  resolve: async (proposed) => {
    counts.resolve += 1;
    if (mode === 'fails') throw new Error('synthetic: resolveWeeklyPathGoalSnapshot failed');
    return { ...freezeWeeklyPathGoalProposal(proposed, { studentId: STUDENT.id, classId: STUDENT.classId, courseId: 'algebra1' }), assignmentState: 'assigned' };
  },
};
const weeklyPathFacts = createStudentWeeklyPath({ client }).forStudent({ studentId: STUDENT.id, classId: STUDENT.classId });
// Built once, as App.jsx's memo hands it over: the page's own work is what is measured.
const pathOptions = buildStudentPathOptions({ student: STUDENT, courseId: 'algebra1' });
const masteryData = { masteryProfilesByTEKS: {}, retentionSchedulesByTEKS: {} };
const studentProfile = STUDENT.profile;
const coverage = { skills: {} };
const evidenceEvents = [];
const onExit = () => {};

function Page() {
  const [Experience, setExperience] = useState(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    import('../../src/components/student/MyMathPathApp.jsx').then((module) => setExperience(() => (container ? module.default : module.MyMathPathExperience)));
  }, []);
  useEffect(() => {
    // Ticks start once the page under test is mounted, so tick N is the same moment of its life on every run.
    if (!churn || !Experience) return undefined;
    const timer = setInterval(() => {
      counts.ticks += 1;
      if (counts.ticks === SNAPSHOT_TICK) counts.commitsAtTick = counts.commits;
      setTick((value) => value + 1);
    }, 300);
    return () => clearInterval(timer);
  }, [Experience]);
  const fresh = (value) => (churn ? (Array.isArray(value) ? [...value] : { ...value }) : value);
  if (!Experience) return <div>Loading…</div>;
  return (
    <Profiler id="my-path" onRender={() => { counts.commits += 1; }}>
      <div data-mm-ready>
        <Experience
          studentId={STUDENT.id}
          studentName="Harness Student"
          studentProfile={fresh(studentProfile)}
          studentRecord={fresh(STUDENT)}
          weeklyGoalConfig={churn ? { sessions: 4, tick } : null}
          initialTab="path"
          courseId="algebra1"
          pathOptions={pathOptions}
          masteryData={fresh(masteryData)}
          evidenceEvents={fresh(evidenceEvents)}
          assignments={container ? fresh([]) : undefined}
          coverageOverride={coverage}
          weeklyPathFacts={weeklyPathFacts}
          loading={false}
          onExit={onExit}
        />
      </div>
    </Profiler>
  );
}

createRoot(document.getElementById('root')).render(<Page />);
