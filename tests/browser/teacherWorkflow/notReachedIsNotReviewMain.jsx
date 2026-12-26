// The real My Math Path for a new Grade 8 student, on the Path Simulator's own runtime with made-up questions:
// Grade 8 has no calendar, so every skill but the current ones is one the class has not reached.
// HOW TO RUN: see notReachedIsNotReviewJourneys.mjs.
import React from 'react';
import { createRoot } from 'react-dom/client';
import '../../../src/index.css';
import { MyMathPathExperience } from '../../../src/components/student/MyMathPathApp.jsx';
import { getSkillGraph, teksCodeFromSkillId } from '../../../src/platform/path/skillGraph.js';
import { buildStudentPathOptions } from '../../../src/platform/path/studentPathOptions.js';
import { createTeacherPathRuntime } from '../../../src/platform/simulation/teacherPathRuntime.js';

const courseId = 'grade8';
const learner = { id: 'new-student', displayName: 'New Student', gradesByAssignment: {} };
const pathBankQuestions = getSkillGraph(courseId).flatMap((skill) => Array.from({ length: 8 }, (_, index) => ({
  id: `${skill.skillId}-${index}`, active: true, courseId, questionType: 'response', teks: teksCodeFromSkillId(skill.skillId),
  prompt: `What is ${index + 2} + 3?`, choices: ['a', 'b', 'c'].map((id, step) => ({ id, label: String(index + 5 + step) })), responseFields: [{ id: 'answer', label: 'Choose the correct answer', inputProfile: 'choice', expected: 'a' }], dok: 2, difficultyBand: 3,
})));
const coverage = { courseId, skills: Object.fromEntries(getSkillGraph(courseId).map((skill) => [teksCodeFromSkillId(skill.skillId), { studentReady: true }])) };
const runtime = createTeacherPathRuntime({ assignments: [], pathBankQuestions, courseId, learner });
const pathOptions = buildStudentPathOptions({ student: learner, assignments: [], courseId });

createRoot(document.getElementById('root')).render(
  <MyMathPathExperience
    studentId={learner.id}
    studentName={learner.displayName}
    assignments={[]}
    pathOptions={pathOptions}
    courseId={courseId}
    studentRecord={learner}
    masteryData={{ masteryProfilesByTEKS: {}, retentionSchedulesByTEKS: {} }}
    sessionProvider={runtime}
    coverageOverride={coverage}
    evidenceEvents={[]}
    loading={false}
  />,
);
