// GOOGLE CLASSROOM IS A CONNECTOR (priorities item 18; decision log
// 2026-12-09, D3): the `lms` slot of a district's profile, and everything
// MathMaster does with it is behind the switch `lmsSync`, which a district
// with no LMS cannot have on.
//
//   - the server: every Classroom callable refuses and every Classroom job
//     does nothing when it is off (tests/platform/districtFeatureGate.test.mjs
//     runs each of them);
//   - the screens, here: a district with no LMS has no Setup tab for one in
//     either teacher view, no Classroom screen, no Classroom action on an
//     assignment, no publishing after a save, no post preview in Preflight
//     and no Classroom footer under the weekly Path grades.
//
// The current district has an LMS, so each of these is exactly as it was.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { buildDistrictProfile, districtConnectorId, districtFeatureOn, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { districtConnector, districtFeatureAvailable } from '../../functions/shared/districtConnectorCatalog.mjs';
import { DISTRICT_FEATURE_FUNCTIONS, NOT_BEHIND_A_FEATURE_SWITCH } from '../../functions/shared/districtFeatureGate.mjs';
import { listDeployableFunctions } from '../../scripts/lib/functionsInventory.mjs';
import { districtScreenOn, teacherTabOn } from '../../src/platform/district/districtProfile.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (path) => executableSource(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'));
const noLms = buildDistrictProfile('no-lms-district', {});
const text = (markup) => markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

test('the switch follows the connector: on for the current district, impossible without an LMS', () => {
  const current = resolveDistrictProfile();
  assert.notEqual(districtConnectorId('lms', current), 'none');
  assert.equal(districtFeatureOn('lmsSync', current), true);
  assert.equal(districtFeatureAvailable('lmsSync', current), true, 'on, and its connector can carry it');
  assert.ok(districtConnector('lms', current).supports.includes('lmsSync'));
  assert.equal(districtConnectorId('lms', noLms), 'none');
  assert.equal(districtFeatureOn('lmsSync', noLms), false);
  assert.equal(districtFeatureAvailable('lmsSync', noLms), false);
  assert.throws(() => buildDistrictProfile('wrong', { features: { lmsSync: true } }), /features\.lmsSync is on but lms\.adapter is "none"/);
  // The screens' gate answers the same.
  assert.deepEqual([districtScreenOn('teacher.classroom'), districtScreenOn('teacher.classroom', noLms)], [true, false]);
  assert.deepEqual([teacherTabOn('classroom'), teacherTabOn('classroom', noLms)], [true, false]);
});

test('every deployed function that is the LMS\'s is behind the switch or says why it is not', () => {
  const deployed = listDeployableFunctions().functions;
  const lms = deployed.filter((entry) => /classroom|google|launch|oauth/i.test(entry.name));
  assert.ok(lms.length >= 35, `the deployed functions were read (${lms.length})`);
  for (const { name, trigger } of lms) {
    const listed = DISTRICT_FEATURE_FUNCTIONS.lmsSync.includes(name);
    assert.ok(listed || NOT_BEHIND_A_FEATURE_SWITCH[name], `${name} (${trigger})`);
    // A callable or a scheduled job with "Classroom" in its name is never merely excused.
    if (/classroom/i.test(name) && ['callable', 'schedule'].includes(trigger)) assert.ok(listed, `${name} is a Classroom ${trigger}: it is behind lmsSync`);
  }
  const jobs = DISTRICT_FEATURE_FUNCTIONS.lmsSync.filter((name) => deployed.find((entry) => entry.name === name)?.trigger === 'schedule');
  assert.deepEqual(jobs.sort(), ['drainClassroomPushQueue', 'publishWeeklyPathGrades', 'queueClassroomGradeCheckpoints', 'queueClassroomSectionGradeCheckpoints']);
});

test('the workspace does not mount the Classroom screen, or tell Preflight there is an LMS, for a district without one', () => {
  const workspace = read('src/app/teacher/TeacherWorkspace.jsx');
  assert.match(workspace, /\{teacherTab === 'classroom' && teacherTabOn\('classroom'\) && \(\s*<ClassroomManagerV2\b/);
  assert.equal((workspace.match(/<ClassroomManagerV2\b/g) || []).length, 1, 'the screen is mounted in one place');
  assert.match(workspace, /<LessonPreflightModal\s+hasLms=\{teacherTabOn\('classroom'\)\}/);
  assert.equal((workspace.match(/<LessonPreflightModal\b/g) || []).length, 1);
  // Preflight previews the posts only when told there is an LMS (it is, unless told otherwise).
  const preflight = read('src/components/teacher/LessonPreflightModal.jsx');
  assert.match(preflight, /export const LessonPreflightModal = \(\{\s*assignmentV5,\s*hasLms = true,/);
  assert.match(preflight, /\{hasLms && \(\s*<fieldset style=\{fieldsetStyle\}>\s*<legend style=\{legendStyle\}>Google Classroom posts<\/legend>/);
  assert.equal((preflight.match(/<legend[^>]*>[^<]*Classroom[^<]*<\/legend>/g) || []).length, 1, 'the one Classroom section of Preflight');
});

test('an assignment\'s menu has no Classroom action, and a save publishes nowhere, in a district with no LMS', () => {
  const HAS_LMS = /const DISTRICT_HAS_LMS = districtScreenOn\('teacher\.classroom'\);/;
  const menu = read('src/app/teacher/assignmentsTabView.jsx');
  assert.match(menu, HAS_LMS);
  const actions = region(menu, "...(!isLibraryAssignment(assignment) && DISTRICT_HAS_LMS ? [{", '}] : []),', 'the Classroom actions');
  assert.match(actions, /key: 'repair-classroom-post'/);
  assert.match(actions, /key: 'force-classroom-post'/);
  assert.equal((menu.match(/key: '[a-z-]*classroom[a-z-]*'/g) || []).length, 2, 'both Classroom actions are the gated ones');

  const actionsModule = read('src/app/teacher/workspaceAssignmentActions.js');
  assert.match(actionsModule, HAS_LMS);
  // Publishing after a new assignment, and after its dates or classes change: each only with an LMS.
  assert.match(actionsModule, /if \(!DISTRICT_HAS_LMS \|\| !shouldAutoPublishClassroomPackage\(createdAssignment\)\) continue;/);
  const afterEdit = region(actionsModule, 'if (DISTRICT_HAS_LMS && shouldAutoPublishClassroomPackage(nextAssignment)) {', 'setEditingAssignmentId(null);', 'publishing after an edit');
  assert.match(afterEdit, /await autoPublishAssignmentPackageToClassroom\(nextAssignment\);\s*await updateAssignmentClassroomPublications\(\{ assignmentId \}\);/);
  assert.equal((actionsModule.match(/await autoPublishAssignmentPackageToClassroom\(/g) || []).length, 2, 'the two publishing calls are the gated ones');
  // …and the due date of an existing post after a setup edit.
  assert.match(actionsModule, /if \(DISTRICT_HAS_LMS && !isLibraryAssignment\(existing\) && shouldAutoPublishClassroomPackage\(\{ \.\.\.existing, \.\.\.patch \}\)\) \{\s*try \{\s*await updateAssignmentClassroomPublications\(\{ assignmentId: existing\.id \}\);/);
  assert.equal((actionsModule.match(/updateAssignmentClassroomPublications\(/g) || []).length, 2, 'the two updates of a post are the gated ones');
  // Every place this module asks whether an assignment publishes also asks whether there is an LMS.
  const asks = actionsModule.split('\n').filter((line) => /shouldAutoPublishClassroomPackage\(/.test(line));
  assert.equal(asks.length, 3);
  asks.forEach((line) => assert.match(line, /DISTRICT_HAS_LMS/, line.trim()));
});

test('the weekly Path grades: with no LMS the panel is the grades alone; with one it is as it was', async () => {
  const gradebook = read('src/app/teacher/gradebookTabView.jsx');
  assert.match(gradebook, /const DISTRICT_HAS_LMS = districtScreenOn\('teacher\.classroom'\);/);
  assert.match(region(gradebook, '<WeeklyPathGradePanel', '/>', 'the panel'), /hasLms=\{DISTRICT_HAS_LMS\}/);
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: Panel } = await server.ssrLoadModule('/src/components/teacher/WeeklyPathGradePanel.jsx');
    const props = { students: [{ id: 's1', name: 'Ada' }], weekKey: '2026-12-07', classId: 'c1' };
    const withLms = text(renderToStaticMarkup(React.createElement(Panel, props)));
    assert.match(withLms, /GOOGLE CLASSROOM/);
    assert.match(withLms, /Review before publishing/);
    assert.equal(text(renderToStaticMarkup(React.createElement(Panel, { ...props, hasLms: true }))), withLms, 'told nothing, the panel is the current district\'s');
    const without = text(renderToStaticMarkup(React.createElement(Panel, { ...props, hasLms: false })));
    assert.doesNotMatch(without, /classroom|publish/i);
    assert.match(without, /Weekly learning path/);
    assert.match(without, /Ada/, 'the grades themselves are still there');
    assert.ok(withLms.startsWith(without.slice(0, 200)), 'and nothing else about the panel changes');
  } finally {
    await server.close();
  }
});

test('the later-loaded Classroom screens take the answer from the workspace: they add no file to a student\'s first load', () => {
  // src/app/lazyScreens.js names every later-loaded screen, and it is in a
  // student's first load: a screen named there that starts importing another
  // file changes the list a student downloads (measured 2026-12-10: 2 to 6
  // bytes for each). So these three are told by the workspace, which is a
  // teacher's alone, instead of importing the gate.
  for (const path of ['src/ClassroomManagerV2.jsx', 'src/components/teacher/LessonPreflightModal.jsx', 'src/components/teacher/WeeklyPathGradePanel.jsx']) {
    assert.doesNotMatch(read(path), /districtProfile\.js|districtLaterScreens\.js/, path);
  }
  assert.doesNotMatch(read('src/platform/district/districtProfile.js'), /\bimport\b/, 'and the gate itself still imports nothing');
});
