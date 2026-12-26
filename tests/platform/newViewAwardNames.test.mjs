// "+ Points" in the new teacher view names the student (first-hour review,
// finding 56). The award window reads `name`; a roster record has none under
// that word, so both places that open it hand one over. The window still
// refuses "Name unavailable" as a name, and then shows the student's ID.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STUDENT_NAME_UNAVAILABLE, acceptStudentName, formatStudentName } from '../../src/platform/studentName.js';

const home = readFileSync('src/components/teacher/next/NewTeacherHome.jsx', 'utf8');
const page = readFileSync('src/components/teacher/next/StudentPageParts.jsx', 'utf8');
const dialog = readFileSync('src/components/teacher/ClassPointsAwardDialog.jsx', 'utf8');

test('both places hand the window the student\'s name', () => {
  assert.match(home, /onClick=\{\(\) => setAwardStudent\(\{ \.\.\.student, name \}\)\} aria-label=\{`Give Class Points to \$\{name\}`\}/, 'the name the button itself says');
  assert.match(home, /<ClassPointsAwardDialog\s+student=\{awardStudent\}/);
  assert.match(page, /<ClassPointsAwardDialog student=\{\{ \.\.\.student, name: formatStudentName\(student, \{ lastFirst: false \}\) \}\}/);
});

test('a roster record names the student in the window, and one with no name on file does not', () => {
  assert.match(dialog, /acceptStudentName\(student\?\.name, \{ studentId: student\?\.id \}\)/);
  const shown = (student) => acceptStudentName(formatStudentName(student, { lastFirst: false }), { studentId: student.id });
  assert.equal(shown({ id: '910008', firstName: 'Gray', lastName: 'Ellis' }), 'Gray Ellis');
  assert.equal(shown({ id: '910008' }), '');
  assert.equal(formatStudentName({ id: '910008' }), STUDENT_NAME_UNAVAILABLE);
});
