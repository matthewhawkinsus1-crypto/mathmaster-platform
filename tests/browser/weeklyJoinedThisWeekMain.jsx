// Decision 65's two sentences as a student and a teacher see them, with made-up students. The student's history
// is built by the server's own builder (buildWeeklyPathHistory) for a student who joined their class last week; the
// teacher's table by the real component, for a class where one student joined this week and one has not opened
// My Path. Rendered by weeklyJoinedThisWeek.mjs at laptop and phone width.
import React from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import MyMathPathProgress from '../../src/components/student/MyMathPathProgress.jsx';
import WeeklyPathControls from '../../src/components/teacher/WeeklyPathControls.jsx';
import { buildWeeklyPathHistory, recentWeeklyPathWeekKeys } from '../../functions/shared/weeklyPathHistory.mjs';
// The teacher's goals as getTeacherWeeklyPathCompletions sends them: folded on the server, by the one rule.
import { weekGoalsAsGraded } from '../../functions/shared/weeklyPathClassGoal.mjs';
import { dueAtFor } from '../../src/platform/path/weeklyPathGoal.js';

const now = Date.now();
const [thisWeek, lastWeek] = recentWeeklyPathWeekKeys(now);
const slot = (n, teks) => ({ slot: n, weeklySlotKey: `${n}|skill-${teks}|${teks}|current|course|2|3`, teksCode: teks, purpose: 'current', context: 'course', dok: 2, difficultyBand: 3, status: 'notStarted' });
const goalFor = (weekKey) => ({
  schemaVersion: 1, studentId: 'stu-nadia', classId: 'class-3', courseId: 'algebra1', weekKey,
  dueAt: dueAtFor(Date.parse(`${weekKey}T12:00:00Z`)), goalSessions: 3,
  sessions: [slot(1, 'A.5A'), slot(2, 'A.2C'), slot(3, 'A.3B')], assignmentState: 'assigned',
});
const lastGoal = goalFor(lastWeek);
const session = (goal, n, at) => ({ id: `p${n}-${goal.weekKey}`, data: {
  studentId: 'stu-nadia', status: 'completed', completedAt: at, createdAt: at - 600000, weekKey: goal.weekKey,
  weeklySlotKey: goal.sessions[n - 1].weeklySlotKey, targetAlignmentKey: `texas:${goal.sessions[n - 1].teksCode}`,
  summary: { questionsAnswered: 5, correct: 4 },
} });
// Nadia joined Period 3 on the Wednesday of last week and did one session; this week she has done one of three.
const history = buildWeeklyPathHistory({
  goalsByWeekKey: { [lastWeek]: lastGoal, [thisWeek]: goalFor(thisWeek) },
  sessions: [session(lastGoal, 1, Date.parse(`${lastWeek}T18:00:00Z`) + 2 * 86400000)],
  now,
  joinedWeekKeys: [lastWeek],
});

const students = [
  { id: 'stu-leo', firstName: 'Leo', lastName: 'Varga', classId: 'class-3' },
  { id: 'stu-maya', firstName: 'Maya', lastName: 'Osei', classId: 'class-3' },
  { id: 'stu-nadia', firstName: 'Nadia', lastName: 'Brandt', classId: 'class-3' },
];
const classWeekGoal = { goalSessions: 3, requestedSessions: 3, sessions: [], fromClassGoal: true };
const teacherGoals = weekGoalsAsGraded({
  studentIds: ['stu-leo', 'stu-maya', 'stu-nadia'],
  goalsByStudentId: { 'stu-leo': { ...goalFor(thisWeek), studentId: 'stu-leo' } },
  classGoal: classWeekGoal,
  joinedThisWeekIds: ['stu-nadia'],
});

createRoot(document.getElementById('root')).render(
  <div style={{ background: 'var(--mm-surface-sunken, #f5f6f8)', minHeight: '100vh' }}>
    <div data-student-view>
      <MyMathPathProgress loadMasteryHistory={async () => ({ weeks: {} })} loadWeeklyHistory={async () => history} now={now} />
    </div>
    <div data-teacher-view style={{ padding: 16 }}>
      <WeeklyPathControls
        classes={[{ classId: 'class-3', name: 'Algebra I · Period 3', period: '3' }]}
        selectedClassId="class-3"
        goalsByClass={{ 'class-3': { sessions: 3 } }}
        studentsInClass={students}
        goalsByStudentId={teacherGoals}
        completionsByStudentId={{}}
        now={now}
      />
    </div>
  </div>,
);
