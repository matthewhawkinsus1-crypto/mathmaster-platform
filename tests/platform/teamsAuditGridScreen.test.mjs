// The TEAMS audit grid's screen (TeamsAuditGrid.jsx): where it sits, that it
// loads only when a teacher opens it, that it reads only the answer Grade
// Export's gradebook already gets, and what it draws (Vite SSR). Synthetic data.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

import { executableSource, region } from './helpers/sourceContract.mjs';
import { functionsBackendSource, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';
import { chainTo, firstLoadGraph, repo, teacherFirstLoadGraph } from './helpers/firstLoadGraph.mjs';

const read = (file) => readFileSync(path.join(repo, file), 'utf8');
const screen = executableSource(read('src/components/teacher/TeamsAuditGrid.jsx'));
const card = executableSource(read('src/components/teacher/TeamsSyncClassCard.jsx'));

test('the grid is its own chunk, drawn only once its disclosure is open, in a class linked to TEAMS', () => {
  assert.match(card, /const TeamsAuditGrid = lazy\(\(\) => import\('\.\/TeamsAuditGrid\.jsx'\)\);/);
  assert.doesNotMatch(card, /import TeamsAuditGrid from/);
  const disclosure = region(card, '<details data-teams-sync-audit', '</details>', 'the audit grid\'s disclosure');
  assert.match(disclosure, /\{auditOpen && \(\s*<Suspense/);
  assert.match(disclosure, /<TeamsAuditGrid classId=\{classId\}/);
  const linkedBlock = region(card, '{linked && showsTool(\'audit\') && (\n        <details data-teams-sync-audit', '</details>', 'linked only');
  assert.ok(linkedBlock.length > 0);
});

test('neither a student\'s nor a teacher\'s first load reaches the grid or the routing screen', () => {
  const files = ['src/components/teacher/TeamsAuditGrid.jsx', 'src/platform/gradeTransfer/teamsAuditGrid.js', 'src/components/teacher/teamsAudit.css',
    'src/components/teacher/TeamsRoutingScreen.jsx', 'src/platform/gradeTransfer/teamsRoutingModel.js'].map((file) => path.join(repo, file));
  const student = firstLoadGraph();
  const teacher = teacherFirstLoadGraph();
  for (const file of files) {
    assert.equal(student.has(file), false, `student first load: ${student.has(file) ? chainTo(student, file) : ''}`);
    assert.equal(teacher.has(file), false, `teacher first load: ${teacher.has(file) ? chainTo(teacher, file) : ''}`);
  }
});

test('it reads one thing, the gradebook answer the teacher-of-record callable gives, and writes nothing', () => {
  // The only server call: getTeamsSyncMirror (gradeTransferClassAuthority: teacher of record).
  assert.match(screen, /import \{ getTeamsSyncMirror \} from '\.\.\/\.\.\/platform\/gradeTransfer\/teamsSyncStore\.js';/);
  assert.doesNotMatch(screen, /firebase\/firestore|onSnapshot|getDoc|setTeamsSync|publishTeamsSyncTargets/, 'no Firestore read and no setter');
  assert.match(screen, /await api\.getTeamsSyncMirror\(\{ classId \}\)/);
  // Once per opening (and Refresh): the call is in `load`, which runs from one effect.
  assert.equal((screen.match(/api\.getTeamsSyncMirror\(/g) || []).length, 1);
  const model = executableSource(read('src/platform/gradeTransfer/teamsAuditGrid.js'));
  // The model imports only pure modules (the make-up list's own words for a
  // rule, review of #731): no store, no Firestore, no callable.
  const imports = [...model.matchAll(/^import [^;]* from '([^']+)';/gm)].map((match) => match[1]);
  assert.deepEqual(imports, ['./teamsGradebookCopyView.js'], 'the model imports only the pure make-up words');
  assert.doesNotMatch(executableSource(read('src/platform/gradeTransfer/teamsGradebookCopyView.js')), /firebase|teamsSyncStore|onSnapshot|httpsCallable/, 'and that module reads nothing either');
  const callable = topLevelDeclaration(functionsBackendSource(), 'exports.getTeamsSyncMirror');
  assert.match(callable, /gradeTransferClassAuthority\(db, request, request\.data\?\.classId\)/, 'the teacher of record, or the root administrator');
});

let vite = null;
after(async () => { await vite?.close(); });
const draw = async (props) => {
  vite ||= await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  const module = await vite.ssrLoadModule('/src/components/teacher/TeamsAuditGrid.jsx');
  return renderToStaticMarkup(React.createElement(module.default, { classId: 'c1', className: 'Period 1', ...props }));
};

test('before the answer it says it is loading, and asks for nothing during render', async () => {
  let calls = 0;
  const markup = await draw({ api: { getTeamsSyncMirror: async () => { calls += 1; return {}; } } });
  assert.match(markup, /Loading the audit grid…/);
  assert.equal(calls, 0, 'the read is in an effect, after the first paint');
});

test('the routing screen loads only when opened, from the gradebook\'s own lazy chunk, with the card\'s sync state', () => {
  assert.match(card, /const TeamsRoutingScreen = lazy\(\(\) => import\('\.\/TeamsGradebookMirror\.jsx'\)\.then\(\(module\) => \(\{ default: module\.TeamsRoutingScreen \}\)\)\);/);
  assert.doesNotMatch(card, /import TeamsRoutingScreen from|import\('\.\/TeamsRoutingScreen\.jsx'\)/);
  const mirror = executableSource(read('src/components/teacher/TeamsGradebookMirror.jsx'));
  assert.match(mirror, /export \{ default as TeamsRoutingScreen \} from '\.\/TeamsRoutingScreen\.jsx';/);
  const disclosure = region(card, '<details data-teams-sync-routing', '</details>', 'the routing screen\'s disclosure');
  assert.match(disclosure, /\{routingOpen && \(\s*<Suspense/);
  assert.match(disclosure, /<TeamsRoutingScreen classId=\{classId\}[^>]*state=\{state\} onSaved=\{load\} \/>/);
});
