/*
 * The new student view's Grades in its real frame, on the synthetic week of tests/platform/fixtures/newStudentGrades.mjs:
 * a held grade, a Recovery, missing work, a closed lesson and a TEAMS answer, which no harness student has together.
 * Served by the new view's harness (tests/browser/teacherWorkflow/newStudentView.vite.config.mjs), for
 * tests/browser/newStudentViewGrades.mjs. `?support=1`: large text and high contrast. Presses are kept in window.__went.
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import { StudentFrameSlot } from '../../src/app/student/next/studentFrameSlot.js';
import StudentGradesNext from '../../src/components/student/next/StudentGradesNext.jsx';
import { observeThenPublish } from '../../src/platform/layout/publishAfterResize.js';
import { buildNewStudentGrades } from '../platform/fixtures/newStudentGrades.mjs';

// index.html's rule for the theme.
const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
document.documentElement.dataset.theme = dark ? 'dark' : 'light';
document.documentElement.style.colorScheme = dark ? 'dark' : 'light';

window.__went = [];
const say = (name) => (...args) => window.__went.push([name, ...args.map((arg) => arg?.key || arg?.kind || arg)]);
const support = new URLSearchParams(window.location.search).get('support') ? { largeText: true, highContrast: true } : {};
const props = buildNewStudentGrades();
const frame = {
  routes: { studentDashboardMode: 'grades', navigateStudent: say('navigate'), openStudentOriginLevel: say('origin'), studentWaysToRaiseNow: () => props.waysToRaise },
  activeView: 'dashboard', secureExam: false, support, saveStatus: { tone: 'saved', text: 'All work saved' }, lateOrMissing: 1, observeThenPublish,
  account: { studentId: props.studentId, student: { firstName: 'Riley', lastName: 'Moreno' }, period: 'Period 1', course: 'algebra1', classPoints: { account: { balance: 240 }, grants: [] }, onLogout: say('logout') },
};
createRoot(document.getElementById('root')).render(
  <StudentFrameSlot frame={frame}>
    <div data-authenticated-student-shell="">
      <main>
        <StudentGradesNext
          {...props} supportPresentation={support} onNavigate={say('navigate')}
          onOpenResult={say('result')} onStart={say('start')} onPractice={say('practice')} onOpenRecovery={say('recovery')} onWayAction={say('way')}
        />
      </main>
    </div>
  </StudentFrameSlot>,
);
