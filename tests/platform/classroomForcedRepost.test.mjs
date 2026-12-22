import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { functionsBackendSource } from './helpers/functionsBackendSource.mjs';
import { teacherWorkspaceSource } from './helpers/appScreens.mjs';

const read = (path) => fs.readFileSync(path, 'utf8');

test('teacher may intentionally create a new Classroom post in selected mapped courses', () => {
  const server = functionsBackendSource();
  const start = server.indexOf('exports.forceRepublishAssignmentToClassrooms = onCall');
  const end = server.indexOf('// Read the live Google Classroom roster', start);
  assert.ok(start >= 0 && end > start, 'force-repost callable must exist');
  const force = server.slice(start, end);

  assert.match(force, /courseIds/);
  assert.match(force, /getTeacherClassroomMapping/);
  assert.match(force, /audience\.classIds\.includes\(mappedClassId\)/);
  assert.match(force, /classroomLib\(\)\.createCourseWork/);
  assert.match(force, /publicationInstanceMarker/);
  assert.match(force, /lastForceRequestId/);
  assert.match(force, /supersededCourseworkIds/);
  assert.match(force, /queueRepostedAssignmentGrades/);
  assert.match(force, /status: "forced-reposted"/);
});

test('forced repost is idempotent for one teacher click but bypasses ordinary duplicate protection', () => {
  const server = functionsBackendSource();
  const classroom = read('functions/lib/classroom.js');
  const start = server.indexOf('exports.forceRepublishAssignmentToClassrooms = onCall');
  const end = server.indexOf('// Read the live Google Classroom roster', start);
  const force = server.slice(start, end);

  assert.match(force, /forceRequestId/);
  assert.match(force, /prior\.lastForceRequestId === forceRequestId/);
  assert.match(force, /status: "already-forced"/);
  assert.match(force, /findCourseWorkByPublicationMarker\([\s\S]*\[instanceMarker\]/);
  assert.match(classroom, /requiredMarkers = \[\]/);
  assert.match(classroom, /markers\.every/);
});

test('browser exposes exact destination selection and an explicit duplicate warning', () => {
  const api = read('src/classroomApi.js');
  const manager = read('src/ClassroomManagerV2.jsx');
  // The menu and the manager mount are the teacher's screen, its own module since G2.
  const app = teacherWorkspaceSource();

  assert.match(api, /forceRepublishAssignmentToClassrooms = call\("forceRepublishAssignmentToClassrooms"\)/);
  assert.match(manager, /selectedCourseIds/);
  // The heading pluralises now that one force can create several section
  // posts, so this matches the capability rather than the exact wording. What
  // must not disappear is the confirmation itself.
  assert.match(manager, /FORCE NEW GOOGLE CLASSROOM POST|FORCE A NEW GOOGLE CLASSROOM POST/,
    'forcing a new post must be confirmed explicitly, since it deliberately bypasses duplicate protection');
  assert.match(manager, /brand-new graded post/,
    'the teacher must be told these are new graded posts, not edits to existing ones');
  assert.match(manager, /\$\{totalPosts\}/,
    'the confirmation must state HOW MANY posts will be created; a section selection can now create four per course, and "a new post" would understate it');
  assert.match(manager, /students may see both/);
  assert.match(manager, /Force NEW post to selected Classroom/);
  assert.match(manager, /From now on, each new post is where its section\\'s grades go/);
  assert.match(app, /Force New Classroom Post…/);
  assert.match(app, /initialAssignmentId=\{classroomManagerAssignmentId\}/);
});
