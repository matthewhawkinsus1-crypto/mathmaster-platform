// WHAT AN EMPTY SCHOOL IS TOLD: a list with nothing in it is not a filter that matched nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';

let loader;
let Library;
let Bar;
test.before(async () => {
  loader = await startAppModuleLoader();
  Library = (await loader.ssrLoadModule('/src/AssignmentLibraryBase.jsx')).default;
  Bar = (await loader.ssrLoadModule('/src/components/teacher/GradebookAssignmentBar.jsx')).default;
});
test.after(() => loader.close());

const lesson = { id: 'a1', title: 'Lines', dueAt: '2026-12-17T23:59:00', classPeriods: ['Period 3'], questions: [] };
const drawn = (Screen, props) => renderToStaticMarkup(React.createElement(Screen, props));

test('Library: with no assignments it says there are none; the filter is named only when one hides some', () => {
  const empty = drawn(Library, { assignments: [] });
  assert.match(empty, /No assignments yet\. Create one under Assignments and it shows here\./);
  assert.doesNotMatch(empty, /match this filter/);
  assert.doesNotMatch(drawn(Library, { assignments: [lesson] }), /No assignments yet/);
});

test('Gradebook: no assignment to choose, and a class with no students, are said', () => {
  const progress = { total: 0, complete: [], inProgress: [], notStarted: [], belowThreshold: [], average: null, averageOf: 0 };
  const none = drawn(Bar, { assignments: [] });
  assert.match(none, /No assignments yet/);
  assert.doesNotMatch(none, /Choose an assignment/);
  const empty = drawn(Bar, { assignments: [lesson], selectedAssignmentId: 'a1', progress });
  assert.match(empty, /This class has no students yet\./);
  assert.doesNotMatch(empty, /Nobody has finished yet/);
  assert.match(drawn(Bar, { assignments: [lesson], selectedAssignmentId: 'a1', progress: { ...progress, total: 2 } }), /Nobody has finished yet/);
});
