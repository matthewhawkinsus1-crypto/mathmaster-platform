// TEKS & MASTERY OPENS ON THE COURSE OF THE CLASS IT IS SHOWING.
//
// It opened on Algebra I whatever class was chosen: an Algebra II teacher met another course's standards. The screen
// is kept from render to render here (helpers/rerenderingComponent.mjs) with made-up classes: another class chosen in
// the class bar arrives as new props. The rule behind it is held on its own.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';
import { getTexasStandard } from '../../src/texasStandards.js';
import { teksCourseForClasses, teksPathwayStart } from '../../src/platform/mastery/teksScreenCourse.js';

let loader;
let Dashboard;
let mount;
before(async () => {
  loader = await startRerenderingLoader();
  Dashboard = (await loader.ssrLoadModule('/src/TexasStandardsDashboard.jsx')).default;
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
});
after(async () => { await loader?.close(); });

const classOf = (classId, course) => ({ classId, course, name: classId, period: 'Period 1' });
const loadServerMastery = async () => [];
const propsFor = (...classes) => ({ classes, loadServerMastery, allStudents: classes.map((entry) => ({ id: `s-${entry.classId}`, classId: entry.classId })) });
const open = (props) => {
  const mounted = mount(Dashboard, props);
  const find = (match) => findElement(mounted.output, match)?.props;
  const courses = () => find((element) => typeof element.props.selectedCourseId === 'string');
  return { update: mounted.update, find, course: () => courses().selectedCourseId, pick: (courseId) => courses().onSelect(courseId) };
};

test('the screen opens on the chosen class\'s own course', () => {
  for (const course of ['algebra2', 'grade7', 'algebra1']) assert.equal(open(propsFor(classOf('a', course))).course(), course);
});

test('another class chosen brings that class\'s course; the teacher\'s own pick stays until then', () => {
  const algebra2 = propsFor(classOf('a', 'algebra2'));
  const screen = open(algebra2);
  screen.pick('algebra1');
  assert.equal(screen.course(), 'algebra1');
  screen.update({ ...algebra2, allStudents: [...algebra2.allStudents] });
  assert.equal(screen.course(), 'algebra1', 'new work arriving for the same class does not undo the pick');
  screen.update(propsFor(classOf('b', 'grade6')));
  assert.equal(screen.course(), 'grade6');
  screen.update(algebra2);
  assert.equal(screen.course(), 'algebra2', 'back at the first class, its own course: the old pick ended when the class did');
});

test('a class picked in the screen\'s own list brings its course too', () => {
  const screen = open(propsFor(classOf('a', 'algebra1'), classOf('b', 'algebra2')));
  assert.equal(screen.course(), 'algebra1');
  screen.find((element) => element.type === 'select' && element.props['aria-label'] === 'Class').onChange({ target: { value: 'b' } });
  assert.equal(screen.course(), 'algebra2');
});

test('several classes: Algebra I if one of them teaches it, otherwise the first one\'s course', () => {
  assert.equal(teksCourseForClasses([classOf('a', 'algebra2'), classOf('b', 'algebra1')]), 'algebra1');
  assert.equal(teksCourseForClasses([classOf('a', 'algebra2'), classOf('b', 'grade8')]), 'algebra2');
});

test('no class, no course on file, or a course with no standards loaded: Algebra I, as before', () => {
  for (const classes of [undefined, [], [classOf('a', undefined)], [classOf('a', 'geometry')]]) {
    assert.equal(teksCourseForClasses(classes), 'algebra1');
  }
  assert.equal(teksCourseForClasses([classOf('a', 'geometry'), classOf('b', 'algebra2')]), 'algebra2', 'a class that says nothing is passed over');
});

test('the pathway starts at a standard of the same course', () => {
  for (const course of ['grade6', 'grade7', 'grade8', 'algebra1', 'algebra2']) {
    assert.equal(getTexasStandard(teksPathwayStart(course))?.courseId, course);
  }
});
