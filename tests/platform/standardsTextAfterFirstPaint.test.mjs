// THE STANDARDS' WORDING COMES AFTER THE FIRST SCREEN, AND NO NAME WAITS FOR IT.
//
// The 272 Texas standards' official sentences were most of what the registry
// cost every sign-in. They now load once Home is up. What must stay true:
//
//   - the registry is word for word what it was, for the server and for every
//     screen that imports it;
//   - a skill's NAME is there from the first paint: never blank, never a code;
//   - "Recommended for you" draws once, complete: never one wording, then another;
//   - every other screen that shows the wording brings it along.

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ALL_TEXAS_MATH_STANDARDS, TEXAS_STANDARDS_BY_COURSE } from '../../functions/shared/texasStandardFacts.mjs';
import { deriveStudentLabel, hasCuratedStudentLabel, studentLabelForTeks } from '../../functions/shared/pathSkillLabels.mjs';
import { describeSkill, getSkill, teksSkillId } from '../../functions/shared/pathSkillGraph.mjs';
import { buildStudentPathOptions } from '../../src/platform/path/studentPathOptions.js';
import { buildStudentMasteryProfile } from '../../src/masteryEngine.js';
import { firstLoadGraph, repo, staticGraph, teacherFirstLoadGraph } from './helpers/firstLoadGraph.mjs';
import { studentWithAssignmentWork } from './helpers/assignmentWork.mjs';
import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

const NOW = Date.parse('2026-10-07T15:00:00Z');
const SLOPE = teksSkillId('A.3A');
// A.3A has adjusted answers, so its row is one buildStudentPathOptions copies.
const pathOptions = buildStudentPathOptions({
  student: { id: 'synthetic-student' }, assignments: [], courseId: 'algebra1', nowValue: NOW,
  serverMasteryProfiles: { 'A.3A': { accumulator: { modifiedEvents: 2 } } },
});
const rowFor = (skillId) => Object.values(pathOptions).filter(Array.isArray).flat().find((row) => row?.skillId === skillId);

// What the program has BEFORE the wording arrives, read before anything here loads it.
const before = {
  descriptions: ALL_TEXAS_MATH_STANDARDS.filter((standard) => standard.description).length,
  names: ALL_TEXAS_MATH_STANDARDS.map((standard) => [standard.code, studentLabelForTeks(standard.code), describeSkill(teksSkillId(standard.code)).studentLabel]),
  described: describeSkill(SLOPE),
  copiedRow: rowFor(SLOPE),
  copiedLabel: rowFor(SLOPE).label,
  row: rowFor(teksSkillId('A.5A')),
  mastery: buildStudentMasteryProfile(studentWithAssignmentWork({ 'A.5A': [1, 0] })),
  title: getSkill('algebra1', SLOPE).title,
};
const { getTexasStandard } = await import('../../src/texasStandards.js');

test('the first load has no wording, and every skill already has its name', () => {
  assert.equal(before.descriptions, 0);
  assert.equal(before.names.length, 272);
  before.names.forEach(([code, name, described]) => {
    assert.equal(name, described);
    assert.ok(name && name !== 'This skill', `${code} has a name`);
    assert.ok(!name.toUpperCase().includes(code), `${code} is not named by its code`);
  });
  assert.equal(before.described.label, 'A.3A', 'a teacher\'s label is the code alone, never "A.3A — undefined"');
  assert.equal(before.described.description, '');
});

test('a name does not change when the wording arrives, and each listed name is the one the wording gives', () => {
  before.names.forEach(([code, name]) => {
    assert.equal(studentLabelForTeks(code), name, code);
    if (!hasCuratedStudentLabel(code)) assert.equal(name, deriveStudentLabel(getTexasStandard(code).description), `${code}: pathSkillLabels.mjs DERIVED`);
  });
});

test('the registry is word for word what it was before its wording moved', () => {
  // The registry as one file held it (main 6cfea1a5890e). A deliberate change to a standard changes this.
  const digest = createHash('sha256').update(JSON.stringify(TEXAS_STANDARDS_BY_COURSE)).digest('hex');
  assert.equal(digest, 'e5edd7e3105dc74113441d2deaeffb9ef6ff3867f590b56235b90772524b8307');
});

test('what was built before the wording came reads it afterwards', () => {
  const slope = getTexasStandard('A.3A').description;
  assert.match(slope, /^Determine slope from a table/);
  assert.equal(before.title, undefined);
  assert.equal(getSkill('algebra1', SLOPE).title, slope);
  assert.equal(before.copiedRow.modifiedEvidenceCount, 2, 'this row is a copy');
  assert.equal(before.copiedLabel, 'A.3A');
  assert.equal(before.copiedRow.label, `A.3A — ${slope}`);
  assert.equal(before.mastery.teks['A.5A'].description, getTexasStandard('A.5A').description);
  assert.equal(before.row.label, `A.5A — ${getTexasStandard('A.5A').description}`);
});

const WORDING = path.join(repo, 'functions/shared/texasStandards.mjs');

test('nothing in a student\'s or a teacher\'s first load brings the wording', () => {
  for (const graph of [firstLoadGraph(), teacherFirstLoadGraph()]) {
    assert.ok(graph.has(path.join(repo, 'functions/shared/texasStandardFacts.mjs')), 'the walk reaches the registry');
    assert.ok(!graph.has(WORDING));
    assert.ok(!graph.has(path.join(repo, 'functions/shared/texasStandardDescriptions.mjs')));
  }
});

test('every module that reads a skill\'s wording outside the first load brings it, in the browser and on the server', () => {
  const firstLoad = teacherFirstLoadGraph();
  const reads = /import\s*\{[^}]*\b(?:describeSkill|resolveSkillAnywhere|getSkillGraph|getSkill|curateStudentPanel|searchTeacherWorkspace)\b[^}]*\}\s*from/;
  const files = ['src', 'functions/shared'].flatMap((root) => readdirSync(path.join(repo, root), { recursive: true })
    .filter((name) => /\.(?:m?js|jsx)$/.test(name)).map((name) => path.join(repo, root, name)));
  const readers = files.filter((file) => reads.test(readFileSync(file, 'utf8')) && !firstLoad.has(file));
  assert.ok(readers.length >= 8, `found ${readers.length} readers`);
  const without = readers.filter((file) => !staticGraph(file).has(WORDING)).map((file) => path.relative(repo, file));
  assert.deepEqual(without, [], "import '…/texasStandards.js' where the wording is shown");
});

const freshLoader = () => import(`../../src/platform/path/standardsText.js?fresh=${Math.random()}`);
const withoutWording = async (run) => {
  const kept = ALL_TEXAS_MATH_STANDARDS.map((standard) => standard.description);
  ALL_TEXAS_MATH_STANDARDS.forEach((standard) => { delete standard.description; });
  try { return await run(() => ALL_TEXAS_MATH_STANDARDS.forEach((standard, index) => { standard.description = kept[index]; })); }
  finally { ALL_TEXAS_MATH_STANDARDS.forEach((standard, index) => { standard.description = kept[index]; }); }
};

test('the wording is asked for once a page, and a failed request settles without an error', async (t) => {
  await withoutWording(async (arrive) => {
    const { loadStandardsText, standardsTextSettled } = await freshLoader();
    let requests = 0;
    const load = async () => { requests += 1; arrive(); };
    assert.equal(standardsTextSettled(), false);
    await Promise.all([loadStandardsText(load), loadStandardsText(load)]);
    assert.equal(requests, 1);
    assert.equal(standardsTextSettled(), true);
  });
  await withoutWording(async () => {
    const warned = t.mock.method(console, 'warn', () => {});
    const { loadStandardsText, standardsTextSettled } = await freshLoader();
    let requests = 0;
    const load = async () => { requests += 1; throw new Error('offline'); };
    await loadStandardsText(load);
    await loadStandardsText(load);
    assert.equal(requests, 1);
    assert.equal(standardsTextSettled(), true);
    assert.equal(warned.mock.callCount(), 1);
  });
});

test('"Recommended for you" draws nothing until the wording is settled, then every card complete', async (t) => {
  const loader = await startRerenderingLoader();
  t.after(() => loader.close());
  const Panel = (await loader.ssrLoadModule('/src/components/student/RecommendedSkills.jsx')).default;
  const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
  const facts = await loader.ssrLoadModule('/functions/shared/texasStandardFacts.mjs');
  const { buildStudentPathOptions: options } = await loader.ssrLoadModule('/src/platform/path/studentPathOptions.js');
  const { loadStandardsText } = await loader.ssrLoadModule('/src/platform/path/standardsText.js');
  const { coverageKey } = await loader.ssrLoadModule('/functions/shared/pathCoverage.mjs');
  const standards = facts.ALL_TEXAS_MATH_STANDARDS;
  const coverage = { skills: Object.fromEntries(standards.map((standard) => [coverageKey(standard.code), { studentReady: true }])) };
  // pathCoverage.mjs is the server's; if it ever brings the wording this test would prove nothing.
  assert.equal(standards.some((standard) => standard.description), false, 'the wording is not here yet');

  const view = mount(Panel, {
    coverage, courseId: 'algebra1', pathOptions: options({ student: { id: 'synthetic-student' }, assignments: [], courseId: 'algebra1', nowValue: NOW }),
  });
  assert.equal(view.output, null, 'the index is here and the wording is not: nothing is drawn yet');
  await loadStandardsText();
  await new Promise((resolve) => { setTimeout(resolve, 0); });
  const cards = [];
  findElement(view.output, (node) => { if (node.props?.card) cards.push(node.props.card); return false; });
  assert.ok(cards.length >= 2, `${cards.length} cards`);
  cards.forEach((card) => assert.equal(card.description, getTexasStandard(card.code).description));
});

test('the teacher\'s search finds a standard by its wording with nothing but its own code loaded', async (t) => {
  const loader = await startRerenderingLoader();
  t.after(() => loader.close());
  // The list a teacher's Home hands the search is the first load's, without wording.
  const { ALL_TEXAS_MATH_STANDARDS: standards } = await loader.ssrLoadModule('/functions/shared/texasStandardFacts.mjs');
  assert.equal(standards.some((standard) => standard.description), false, 'the wording is not here yet');
  await loader.ssrLoadModule('/src/components/teacher/TeacherQuickSearch.jsx');
  const { searchTeacherWorkspace } = await loader.ssrLoadModule('/src/platform/teacher/teacherSearch.js');
  const [found] = searchTeacherWorkspace({ query: 'trinomials', standards });
  assert.equal(found?.id, 'A.10E');
  assert.match(found.subtitle, /^Factor trinomials/);
});
