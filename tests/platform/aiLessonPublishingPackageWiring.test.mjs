import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { compileAuthoringIntentV5 } from '../../src/platform/contract/authoringIntentV5.js';
import { functionsBackendSource } from './helpers/functionsBackendSource.mjs';
import { teacherControlsSource } from './helpers/appScreens.mjs';

const read = (path) => fs.readFileSync(path, 'utf8');

test('V5 AI contract asks for Classroom integration and required two-page PDF notes', () => {
  const src = read('src/platform/contract/authoringContract.js');
  assert.match(src, /"classroomIntegration"/);
  assert.match(src, /"lessonNotesPdf"/);
  assert.match(src, /targetPages/);
  assert.doesNotMatch(src, /"lessonResources"\s*:/);
});

test('V5 compiler preserves canonical publishing intent without reviving legacy publishing fields', () => {
  const compiled = compileAuthoringIntentV5({
    schemaVersion: 5,
    assignment: { title: 'Publishing intent', courseId: 'algebra1' },
    classroomIntegration: { enabled: true },
    outputProfiles: {
      digital: { enabled: true },
      lessonNotesPdf: { enabled: true, targetPages: 2, sections: [] },
    },
    sections: [{
      role: 'classwork',
      questions: [{
        standard: 'A.5A',
        prompt: 'Solve 2x = 8.',
        studentActions: ['solveStepByStep'],
        equation: '2x = 8',
      }],
    }],
  }).package;

  assert.equal(compiled.classroomIntegration.enabled, true);
  assert.equal(compiled.outputProfiles.lessonNotesPdf.enabled, true);
  assert.equal(compiled.outputProfiles.lessonNotesPdf.targetPages, 2);
  assert.equal(compiled.classroom, undefined);
  assert.equal(compiled.lessonResources, undefined);
});

test('Assignment Review bridges canonical V5 publishing fields into the runtime Classroom package', () => {
  // Since the App split opening Preflight is createAssignmentPreflightControls',
  // which App calls through the teacher kit (the helper holds that seam).
  const app = teacherControlsSource('createAssignmentPreflightControls');
  assert.match(app, /assignmentV5\.classroomIntegration/);
  assert.match(app, /assignmentV5\.outputProfiles\?\.lessonNotesPdf/);
  assert.match(app, /normalizeLessonPublishingIntentV5/);
  assert.match(app, /classroomIntegration: assignmentV5\.classroomIntegration/);
  assert.match(app, /outputProfiles: assignmentV5\.outputProfiles/);
});

// The owner's Q490 (24 December 2026): MathMaster cannot tell who wrote a lesson, so no screen says.
test('Preflight previews the Classroom and PDF plan without owning classes or dates', () => {
  const src = read('src/components/teacher/LessonPreflightModal.jsx');
  assert.match(src, /<strong>Google Classroom post and student notes\.<\/strong> MathMaster saves the topic, post, grade settings and notes plan with this lesson\. You still choose the classes and dates before anything is published\./);
  assert.doesNotMatch(src, /AI-prepared|AI-written/);
  assert.match(src, /Student notes PDF/);
});

test('Classroom manager automatically generates, uploads and publishes the V5 notes PDF', () => {
  const src = read('src/ClassroomManagerV2.jsx');
  assert.match(src, /generateLessonNotesPdfBlob/);
  assert.match(src, /storeLessonNotesPdf/);
  assert.match(src, /Google Classroom post and notes</);
  assert.match(src, /' with its resources'/);
  assert.match(src, /`Ready: \$\{notes\.title [^`]+ page target\) and the Google Classroom post\.`/);
  assert.doesNotMatch(src, /AI[- ]prepared|AI-written/);
  assert.match(src, /classroomTitle:/);
  assert.match(src, /gradePassbackEnabled:/);
});

test('server stores generated PDF in Firebase Storage and saves its reusable link', () => {
  const src = functionsBackendSource();
  assert.match(src, /getStorage/);
  assert.match(src, /exports\.storeLessonNotesPdf = onCall/);
  assert.match(src, /classroomResources\/\$\{teacherUid\}/);
  assert.match(src, /firebaseStorageDownloadTokens/);
  assert.match(src, /lessonResources.*notesPdf.*asset/s);
});

test('frontend has the PDF rasterizer dependency and callable wiring', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.dependencies.html2canvas, '^1.4.1');
  const api = read('src/classroomApi.js');
  assert.match(api, /storeLessonNotesPdf/);
  const renderer = read('src/platform/resources/lessonNotesPdf.js');
  assert.match(renderer, /convertLatexToMarkup/);
  assert.match(renderer, /html2canvas/);
});


test('Preflight blocks empty enabled notes and offers embedded plus external publishing-only repair', () => {
  const modal = read('src/components/teacher/LessonPreflightModal.jsx');
  assert.match(modal, /validateLessonPublishingIntent/);
  assert.match(modal, /Build notes with MathMaster AI/);
  assert.match(modal, /Copy notes request/);
  assert.match(modal, /Paste AI notes result/);
  assert.match(modal, /Upload notes JSON/);
  assert.match(modal, /REQUIRED OUTPUT CONTRACT: lessonNotesPdf\.enabled=true; targetPages=2/);
  assert.match(modal, /Do not rewrite, reorder, add, remove, or reinterpret any assignment question/);
  assert.match(modal, /assignment questions were not changed/);
});


test('accepted notes repair updates both canonical working state and the review draft overlay', () => {
  const modal = read('src/components/teacher/LessonPreflightModal.jsx');
  assert.match(modal, /setWorkingAssignmentV5\(\(current\) =>/);
  assert.match(modal, /setDraft\(\(currentDraft\) =>/);
  assert.match(modal, /lessonNotesPdf: authoredNotes/);
  assert.match(modal, /stale draft immediately overwrite a valid/);
});

test('notes repair remains available for any incomplete two-page package, not only zero sections', () => {
  const modal = read('src/components/teacher/LessonPreflightModal.jsx');
  assert.match(modal, /Number\(reviewedNotesPdf\.targetPages\) !== 2/);
  assert.match(modal, /reviewedNotesPdf\.learningGoal/);
  assert.match(modal, /reviewedNotesPdf\.sections\.length < 2/);
});
