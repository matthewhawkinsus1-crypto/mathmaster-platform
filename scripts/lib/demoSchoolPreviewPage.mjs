/*
 * THE NEW STUDENT VIEW PREVIEW'S FRONT PAGE: what `npm run demo:school --
 * --new-student-view` shows at `/`: a visitor's first hour in order
 * (teacher, student, teacher), so nobody has to type an address
 * (docs/preview/README.md). Plain links into the demo school, and nothing
 * loaded from anywhere else. The one script is the two teacher buttons': the
 * new teacher view is a choice saved in the browser
 * (src/platform/teacher/nextView/teacherViewPreference.js), so each button
 * saves its own choice before its link opens.
 *
 * The student links carry no `reset=1`: every tab of one browser shares one
 * made-up school, so what a student does shows on the teacher's screens. Only
 * "Start the school fresh" rebuilds it. `studentView=new` and `classic=1` are
 * the app's own words for the new view and today's
 * (src/platform/student/nextView/studentViewPreference.js).
 */
export const PREVIEW_STUDENTS = Object.freeze([
  Object.freeze({ id: '910029', name: 'Devon Hale', about: 'Algebra I, Period 1 (class is going on now)' }),
  Object.freeze({ id: '910002', name: 'Oakley Garza', about: 'Algebra II, Period 3 (class is going on now)' }),
]);

export const SAME_SCHOOL = 'fullClass=1&demo=1&questions=systems&states=1';
/** The second player for a Live Challenge, in Devon's class. */
export const PREVIEW_CLASSMATE = Object.freeze({ id: '910014', name: 'Yael Castillo' });
export const studentQuery = (id, view) => `?${SAME_SCHOOL}&as=student&studentId=${id}&${view === 'new' ? 'studentView=new' : 'classic=1'}`;
export const teacherQuery = ({ fresh = false } = {}) => `?${fresh ? 'reset=1&' : ''}${SAME_SCHOOL}`;

const TEACHER_VIEW_KEY = 'mathmaster:newTeacherView:harness-teacher-uid';
export const previewPageHtml = (harnessPage) => {
  const link = (query, text, kind = '', more = '') => `<a class="${kind}" ${more}target="_blank" href="${(harnessPage + query).replace(/&/g, '&amp;')}">${text}</a>`;
  const teacherButtons = `${link(teacherQuery(), 'Teacher: new view', 'main', 'data-teacher-view="on" ')}
${link(teacherQuery(), 'Teacher: today\'s view', '', 'data-teacher-view="off" ')}`;
  const studentButtons = ({ id, name }) => `${link(studentQuery(id, 'new'), `${name}: new view`, 'main')}
${link(studentQuery(id, 'classic'), `${name}: today's view`)}`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>MathMaster demo school</title><link rel="icon" href="data:,">
<style>
body{font:17px/1.5 system-ui,sans-serif;margin:0;background:#f5f6fa;color:#1c2333}
main{max-width:760px;margin:0 auto;padding:32px 16px}
h1{font-size:26px;margin:0 0 8px}h2{font-size:19px;margin:0}
section{background:#fff;border:1px solid #d5d9e4;border-radius:12px;padding:18px;margin:16px 0}
p{margin:6px 0 14px}ul,ol{margin:0 0 14px;padding-left:24px}li{margin:4px 0}
a{display:inline-block;margin:0 8px 8px 0;padding:10px 16px;border-radius:8px;border:1px solid #2a4fa8;color:#2a4fa8;text-decoration:none;font-weight:600}
a.main{background:#2a4fa8;color:#fff}
</style></head><body><main>
<h1>MathMaster demo school</h1>
<p>A made-up school with made-up people. Nothing here reaches the real MathMaster. Each button opens in a new tab.</p>
<section><h2>First: start the school fresh</h2><p>Do this once each day, and after every update. Class starts now: the Warm-Up is open for 15 minutes, and then the exit ticket. It undoes everything done so far.</p>
${link(teacherQuery({ fresh: true }), 'Start fresh', '', 'data-teacher-view="on" ')}</section>
<section><h2>1. The teacher plans the day</h2><p>Elena Navarro teaches Algebra I and II.</p>
<ol><li><b>Home</b>: the classes meeting now, and today's lesson.</li>
<li><b>Plan</b> → <b>Assignments</b> → <b>Create and Assign</b>: how a new lesson is built.</li>
<li><b>Plan</b> → <b>Library</b> → search <b>Practice</b> → <b>Assign to class</b>. Tick Algebra I, Period 1, press <b>Save Dates</b>, look over the review, then <b>Create &amp; Assign</b>.</li></ol>
${teacherButtons}</section>
<section><h2>2. A student does the work</h2><p>Devon Hale, Algebra I, Period 1.</p>
<ol><li><b>Home</b>, then <b>Start Warm-Up</b> in Everything in One Lesson.</li>
<li><b>Classwork</b>: the notes, an example that moves, then a question with its tools.</li>
<li><b>My Path</b> → <b>My Progress</b> → <b>Set a goal</b>.</li></ol>
${studentButtons(PREVIEW_STUDENTS[0])}</section>
<section><h2>3. The teacher watches, grades and reports</h2><p>What Devon turned in shows here.</p>
<ol><li><b>Home</b> → <b>Live room</b>: the class as it works.</li>
<li><b>Grading</b> → <b>Gradebook</b> → choose Everything in One Lesson.</li>
<li>Choose Algebra II, Period 3 at the top, then <b>Remainder &amp; Factor Theorems</b>: a whole class's grades for last week's lesson, with work finished, part done and late, and one Recovery (marked R).</li>
<li><b>Grading</b> → <b>Mastery</b>, and <b>Students</b> → Devon Hale.</li>
<li><b>Waiting for your yes, not in MathMaster:</b> <b>Students</b> → search Tran → <b>Open</b> → <b>My Math Path</b>. It counts the two sessions Quinn Tran has done this week, and no longer greets you as the student.</li>
<li><b>Grading</b> → <b>Mastery</b> → <b>Goals</b>: the goals a class set. That class is made up and the same whichever class you choose. It does not include Devon, Yael or Oakley, or a goal you set as one of them.</li>
</ol>
${teacherButtons}</section>
<section><h2>4. The class plays a Live Challenge</h2><p>You are the teacher and both players, each in a tab. Put the tabs side by side to watch.</p>
<ol><li>Teacher: <b>Class</b> → <b>Live Challenge</b>. Choose Algebra I, Period 1. For <b>Projector shows</b>, choose <b>Full standings</b> (the usual top 5 names nobody when only two play). Then <b>Create Lobby</b> and <b>Projector View</b>.</li>
<li>Devon and Yael: <b>Enter the lobby</b>, on Home.</li>
<li>Teacher: <b>Start Challenge</b>. Each player answers and presses <b>Lock In Answer</b>.</li>
<li>Teacher: <b>Next Round</b>, or <b>End Game</b> for the podium and the report.</li></ol>
${link(teacherQuery(), 'Teacher: new view', 'main', 'data-teacher-view="on" ')}
${link(studentQuery(PREVIEW_STUDENTS[0].id, 'new'), PREVIEW_STUDENTS[0].name)}
${link(studentQuery(PREVIEW_CLASSMATE.id, 'new'), PREVIEW_CLASSMATE.name)}</section>
<section><h2>Another student</h2><p>${PREVIEW_STUDENTS[1].name}, ${PREVIEW_STUDENTS[1].about}.</p>
${studentButtons(PREVIEW_STUDENTS[1])}</section>
<section><h2>Not right yet</h2>
<ul><li>The note “Warm-Up is active” covers part of a student's page until it is closed with its ×.</li></ul></section>
</main>
<script>
document.querySelectorAll('[data-teacher-view]').forEach(function (link) {
  link.addEventListener('click', function () {
    try {
      if (link.dataset.teacherView === 'on') localStorage.setItem('${TEACHER_VIEW_KEY}', 'on');
      else localStorage.removeItem('${TEACHER_VIEW_KEY}');
    } catch (error) { /* storage blocked: the teacher's own account menu still switches */ }
  });
});
</script></body></html>`;
};
