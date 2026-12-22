/*
 * Today's three-plane tool, mounted through the real QuestionEngine as
 * tests/browser/algebraicSystems3x3Main.jsx does. The question is Classwork
 * Q1 of docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json,
 * read from that file. The app's own bars (name bar, student navigation,
 * question header) are NOT here: in the app the tool starts lower still.
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import QuestionEngine from '../../../../src/QuestionEngine.jsx';
import lesson from '../../../assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json';
import '../../../../src/index.css';
import '../../../../src/App.css';

const find = (node) => {
  if (!node || typeof node !== 'object') return null;
  if (node.questionId === '3x3-d1-cw-1') return node;
  for (const value of Object.values(node)) { const hit = find(value); if (hit) return hit; }
  return null;
};
createRoot(document.getElementById('root')).render(
  <QuestionEngine question={find(lesson)} questionRecord={null} generationKey="research|0" onGrade={() => null} onStepGrade={() => {}}
    studentProfile={{}} activityRole="classwork" maximumAttempts={3} draftKey="research-real-tool" assignmentId="research" executionScope="student" />,
);
