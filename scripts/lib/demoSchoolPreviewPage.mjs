/*
 * THE NEW STUDENT VIEW PREVIEW'S FRONT PAGE: what `npm run demo:school --
 * --new-student-view` shows at `/`, so nobody has to type an address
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
export const studentQuery = (id, view) => `?${SAME_SCHOOL}&as=student&studentId=${id}&${view === 'new' ? 'studentView=new' : 'classic=1'}`;
export const teacherQuery = ({ fresh = false } = {}) => `?${fresh ? 'reset=1&' : ''}${SAME_SCHOOL}`;

const TEACHER_VIEW_KEY = 'mathmaster:newTeacherView:harness-teacher-uid';
export const previewPageHtml = (harnessPage) => {
  const link = (query, text, kind = '', more = '') => `<a class="${kind}" ${more}target="_blank" href="${(harnessPage + query).replace(/&/g, '&amp;')}">${text}</a>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>MathMaster demo school</title><link rel="icon" href="data:,">
<style>
body{font:17px/1.5 system-ui,sans-serif;margin:0;background:#f5f6fa;color:#1c2333}
main{max-width:760px;margin:0 auto;padding:32px 16px}
h1{font-size:26px;margin:0 0 8px}h2{font-size:19px;margin:0}
section{background:#fff;border:1px solid #d5d9e4;border-radius:12px;padding:18px;margin:16px 0}
p{margin:6px 0 14px}
a{display:inline-block;margin:0 8px 8px 0;padding:10px 16px;border-radius:8px;border:1px solid #2a4fa8;color:#2a4fa8;text-decoration:none;font-weight:600}
a.main{background:#2a4fa8;color:#fff}
</style></head><body><main>
<h1>MathMaster demo school</h1>
<p>A made-up school with made-up people. Nothing here reaches the real MathMaster. Each button opens in a new tab.</p>
${PREVIEW_STUDENTS.map((student) => `<section><h2>${student.name}</h2><p>${student.about}</p>
${link(studentQuery(student.id, 'new'), 'New student view', 'main')}
${link(studentQuery(student.id, 'classic'), 'Today\'s view')}</section>`).join('\n')}
<section><h2>The teacher, Elena Navarro</h2><p>The same school. What a student turns in shows here when you open it again.</p>
${link(teacherQuery(), 'Teacher: new view', 'main', 'data-teacher-view="on" ')}
${link(teacherQuery(), 'Teacher: today\'s view', '', 'data-teacher-view="off" ')}</section>
<section><h2>Start the school fresh</h2><p>Undoes everything done so far. Use it once each day, and after every update: class times and due dates are set from the moment the school is started.</p>
${link(teacherQuery({ fresh: true }), 'Start fresh')}</section>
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
