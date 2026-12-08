// THE PRE-PRODUCTION RESET IS NOT OFFERED ON THE LIVE SCHOOL
// (audit 2026-12-07: docs/plans/2026-12-07-teacher-ux-audit.md, finding 19).
//
// It deletes every student account, assignment and response. The audit found
// it one click from a live gradebook. On the live Firebase project it is no
// longer a tab of Administration, and at its own address the screen draws and
// runs nothing that deletes: only the server's production lock. Elsewhere
// (the harness, an emulator) the screen is whole, so its own tests still run.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { LIVE_FIREBASE_PROJECT_ID, adminSectionsFor, isLiveProject } from '../../src/platform/runtime/liveProject.js';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

test('the live school is the project the app is built for, and nothing else', () => {
  assert.match(read('src/firebaseApp.js'), new RegExp(`projectId: '${LIVE_FIREBASE_PROJECT_ID}'`), 'the id is the app\'s own project');
  assert.equal(isLiveProject(LIVE_FIREBASE_PROJECT_ID), true);
  assert.equal(isLiveProject(` ${LIVE_FIREBASE_PROJECT_ID} `), true);
  for (const other of ['mathmaster-teacher-harness', 'demo-callable-boundaries', '', null, undefined]) assert.equal(isLiveProject(other), false);
  assert.match(read('tests/browser/teacherWorkflow/fakeApp.js'), /projectId: 'mathmaster-teacher-harness'/, 'the harness is not the live school, so its reset scenes still draw');
});

test('on the live school the reset is not one of Administration\'s tabs', () => {
  const sections = [['classes', 'Classes & rosters'], ['accounts', 'Accounts & sign-in'], ['reset', 'Pre-production reset']];
  assert.deepEqual(adminSectionsFor(sections, { live: true }).map(([id]) => id), ['classes', 'accounts']);
  assert.deepEqual(adminSectionsFor(sections, { live: false }), sections);
  assert.deepEqual(adminSectionsFor(sections), sections);

  const view = executableSource(read('src/app/teacher/administrationView.jsx'));
  assert.match(view, /const LIVE_SCHOOL = isLiveProject\(app\?\.options\?\.projectId\);/);
  assert.match(view, /const ADMIN_TABS = adminSectionsFor\(ADMIN_SECTIONS, \{ live: LIVE_SCHOOL \}\);/);
  const tabList = region(view, '<div role="tablist"', '</div>', 'the tab list');
  assert.match(tabList, /\{ADMIN_TABS\.map\(/, 'the tabs drawn are the ones offered here');
  assert.doesNotMatch(tabList, /ADMIN_SECTIONS\.map\(/);
  assert.match(view, /<PreproductionReset\s+lockOnly=\{LIVE_SCHOOL\}/, 'at its own address, the live school gets the lock only');
});

test('lock-only draws and runs nothing that deletes', () => {
  const screen = executableSource(read('src/components/admin/PreproductionReset.jsx'));
  assert.match(screen, /export default function PreproductionReset\(\{ onResetComplete, lockOnly = false \}\)/);
  // The one call that deletes is refused before anything else.
  const execute = region(screen, 'const executeReset = async () => {', '};', 'the reset');
  assert.match(execute, /^const executeReset = async \(\) => \{\s*if \(lockOnly \|\| !canReset\) return;/);
  assert.equal(screen.split('teacherAdmin.resetPreproductionTestData(').length - 1, 1, 'and it is the only place that calls it');
  // What will be deleted, and the form that confirms it, are each drawn only when not lock-only.
  const guarded = (heading) => {
    const at = screen.indexOf(heading);
    assert.ok(at > 0, heading);
    const before = screen.slice(0, at);
    const opened = before.lastIndexOf('{!lockOnly && (');
    assert.ok(opened > 0, `${heading} is under the lock-only guard`);
    assert.ok(before.slice(opened).split('\n      )}\n').length === 1, `${heading}: the guard is still open where it is drawn`);
  };
  guarded('What will be permanently deleted');
  guarded("'Resetting test data…' : 'Permanently Reset Test Data'");
  // The lock itself stays reachable: it is how the reset is closed for good.
  const lock = screen.slice(screen.indexOf('{loading ? \'Checking…\' : \'Refresh Preview\'}'));
  assert.match(lock, /lockForProduction/);
  assert.doesNotMatch(lock.slice(lock.indexOf('</section>\n      )}') + 20), /\{!lockOnly && \(/, 'the lock section is not under the guard');
});
