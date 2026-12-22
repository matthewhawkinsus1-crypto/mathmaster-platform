// THE NEW TEACHER VIEW, PHASE 6: PLAN → ASSIGNMENTS AND LIBRARY
// (docs/plans/2026-12-07-teacher-view-redesign.md, section 2 "Planning and
// setup", 3.4 "Internal labels").
//
//   one filter      a folder or a kind chosen on either screen is on the other
//   Repair Center   a button, and the lesson it names opens in one press
//   plain words     no "Content V2" or "SECTION VERSIONS" badge; the classic
//                   view keeps its own
import test from 'node:test';
import assert from 'node:assert/strict';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM, findElement } from './helpers/rerenderingComponent.mjs';

const text = (node) => (node === null || node === undefined || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node));
const button = (output, name) => findElement(output, (node) => node.type === 'button' && text(node).trim().startsWith(name));
const LESSON = { id: 'a1', title: 'Lesson 4.2', schemaVersion: 5, folder: 'Unit 4', assignedClassIds: ['c3'], contentLineage: { version: 2 }, sections: {} };

const open = async (t) => {
  const loader = await startAppModuleLoader({ components: true });
  t.after(() => loader.close());
  return { load: (file) => loader.ssrLoadModule(file), mount: (await loader.ssrLoadModule(RERENDERING_SHIM)).mount };
};

test('the filter: one part changes, the other stays, and nothing left is no filter', async (t) => {
  const { load } = await open(t);
  const { filterWith } = await load('/src/components/teacher/next/AssignmentFilters.jsx');
  assert.deepEqual(filterWith(null, { folder: 'Unit 4' }), { folder: 'Unit 4', smartView: '' });
  assert.deepEqual(filterWith({ folder: 'Unit 4', smartView: 'active' }, { folder: '' }), { folder: '', smartView: 'active' });
  assert.equal(filterWith({ folder: 'Unit 4' }, { folder: '' }), null);
});

test('Assignments shows the filter and changes it; the Repair Center\'s lesson opens in one press', async (t) => {
  const { load, mount } = await open(t);
  const Filters = (await load('/src/components/teacher/next/AssignmentFilters.jsx')).default;
  const set = [];
  const repaired = [];
  const props = { filter: { folder: 'Unit 4', smartView: '' }, onFilter: (next) => set.push(next), folderPaths: ['Unit 4', 'Unit 5'], assignments: [LESSON], onRepair: (assignment) => repaired.push(assignment.id) };
  const view = mount(Filters, props);
  const select = (label) => findElement(view.output, (node) => node.type === 'select' && node === findElement(findElement(view.output, (outer) => outer.type === 'label' && text(outer).startsWith(label)), (inner) => inner.type === 'select'));
  assert.equal(select('Folder').props.value, 'Unit 4');
  select('Show').props.onChange({ target: { value: 'active' } });
  assert.deepEqual(set.pop(), { folder: 'Unit 4', smartView: 'active' });
  button(view.output, 'Clear filter').props.onClick();
  assert.equal(set.pop(), null);
  assert.equal(button(view.output, 'Open the questions'), null, 'no lesson named, no line');

  view.update({ ...props, filter: { ...props.filter, requestedAction: 'repairCenter', assignmentId: 'a1' } });
  button(view.output, 'Open the questions').props.onClick();
  assert.deepEqual(repaired, ['a1']);
  button(view.output, 'Not now').props.onClick();
  assert.deepEqual(set.pop(), { folder: 'Unit 4', smartView: '' }, 'the line goes, the folder stays');
});

test('the Library: its choice is the Assignments filter, both ways; the classic Library keeps its own', async (t) => {
  const { load, mount } = await open(t);
  const Base = (await load('/src/AssignmentLibraryBase.jsx')).default;
  const set = [];
  const given = { assignments: [LESSON], folderPaths: ['Unit 4'], onNavigateToAssignments: () => {}, nowValue: 0, classes: [] };
  const view = mount(Base, { ...given, nv: { libraryNavigation: { folder: 'Unit 4', smartView: '' }, setLibraryNavigation: (next) => set.push(next) } });
  assert.deepEqual(set.at(-1), { folder: 'Unit 4', smartView: '' }, 'opens on the folder Assignments was showing');
  button(view.output, 'All (').props.onClick();
  assert.equal(set.at(-1), null);
  assert.match(text(view.output), /Library1 lessonShow/);
  assert.doesNotMatch(text(view.output), /Content V|CURRENT|View \d/);

  const classic = mount(Base, given);
  assert.match(text(classic.output), /View 1 in Assignments/);
  assert.match(text(classic.output), /Content V/);
});

test('the Repair Center is a button in the new view, and the first panel in the classic one', async (t) => {
  const { load, mount } = await open(t);
  const Library = (await load('/src/AssignmentLibrary.jsx')).default;
  const panel = (view) => findElement(view.output, (node) => node.props?.['aria-label'] === 'Library Repair Center launcher');
  const extra = (view) => findElement(view.output, (node) => node.props && 'extraAction' in node.props).props.extraAction;
  const view = mount(Library, { assignments: [], nv: {} });
  assert.equal(panel(view), null);
  extra(view).props.onClick();
  assert.ok(panel(view), 'one press opens it');
  extra(view).props.onClick();
  assert.equal(panel(view), null);
  const classic = mount(Library, { assignments: [] });
  assert.ok(panel(classic));
  assert.equal(extra(classic), null);
});

test('an assignment\'s card: internal labels are words in the new view, and the classic card is unchanged', async (t) => {
  const { load } = await open(t);
  const { renderAssignmentsTab } = await load('/src/app/teacher/assignmentsTabView.jsx');
  const draw = (nv) => {
    const scope = {
      nv, assignments: [LESSON], visibleAssignments: [LESSON], visibleAssignmentIds: ['a1'], assignmentFolderPaths: [], assignmentGroupOpen: {}, assignmentSearch: '',
      assignmentListIsFiltered: true, libraryNavigation: { folder: 'Unit 4', smartView: '' }, selectedAssignmentIds: new Set(), allStudents: [], classes: [], classesById: { c3: { name: 'Algebra II' } },
      activeClass: {}, now: 0, teacherStudentDataMode: 'live', AssignmentIntake: () => null,
      assignmentListKit: { inspectLibraryContentRepair: () => ({ source: null, questionIds: [] }), recoveryPreparationAvailable: () => false },
    };
    return renderAssignmentsTab(scope);
  };
  const next = draw({ view: null });
  assert.doesNotMatch(text(next), /Content V|SHARED VERSION|SECTION VERSIONS|Filtered from Library/);
  assert.match(text(next), /· version 2/);
  const given = (tree) => findElement(tree, (node) => node.props?.part === 'assignmentFilters').props.nv;
  assert.ok(given(next));
  const classic = draw(null);
  assert.match(text(classic), /Content V2/);
  assert.match(text(classic), /Filtered from Library · Unit 4/);
  assert.doesNotMatch(text(classic), /· version/);
  assert.equal(given(classic), null, 'nothing is drawn there');
});
