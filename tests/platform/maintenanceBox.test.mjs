// THE FOUR REPAIR BOXES ARE IN ONE CLOSED BOX, "MAINTENANCE", AND WHAT NEEDS A PERSON IS SAID OUTSIDE IT (Q608).
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { RETIREMENT_GATE } from '../../functions/shared/overrideRetirementGate.mjs';
import { controlsAttention, maintenanceAttention } from '../../src/platform/admin/maintenanceAttention.js';

let vite = null;
after(async () => { await vite?.close(); });
const load = async (path) => {
  vite ||= await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  return (await vite.ssrLoadModule(path)).default;
};

test('Classes & rosters opens with Maintenance closed: a named button, and all four boxes in what it hides', async () => {
  const html = renderToStaticMarkup(React.createElement(await load('/src/components/admin/ClassesAdmin.jsx')));
  const [, controls] = html.match(/<h3[^>]*><button type="button" aria-expanded="false" aria-controls="([^"]+)"[^>]*><span aria-hidden="true"[^>]*>▸<\/span>Maintenance<\/button><\/h3>/);
  const body = html.indexOf(`<div id="${controls}" hidden="">`);
  assert.ok(body > 0, 'the button names the part it opens, and that part is hidden');
  for (const box of ['Run migration', 'Backfill record access', 'Move extension details', 'data-student-controls-migration']) assert.ok(html.indexOf(box) > body, box);
  for (const work of ['Create a class', 'What each removal means']) assert.ok(html.indexOf(work) < body && html.includes(work), work);
});

test('what needs attention is drawn outside the closed part', async () => {
  const Box = await load('/src/components/admin/MaintenanceBox.jsx');
  const draw = (attention) => renderToStaticMarkup(React.createElement(Box, { attention }, 'THE BOXES'));
  const html = draw(['No classes exist yet.']);
  assert.ok(html.indexOf('No classes exist yet.') > 0 && html.indexOf('No classes exist yet.') < html.indexOf('hidden=""'));
  assert.match(html, /<strong>Needs attention<\/strong>/);
  assert.doesNotMatch(draw([]), /Needs attention/);
});

test('each thing found has its line, and a check nobody ran has none', () => {
  assert.deepEqual(maintenanceAttention(), [], 'still loading: nothing is claimed');
  assert.deepEqual(maintenanceAttention({ classesLoaded: true, classCount: 3 }), []);
  assert.deepEqual(maintenanceAttention({ classesLoaded: true, classCount: 0 }), ['No classes exist yet.']);
  const found = {
    classesLoaded: true, classCount: 3,
    migration: { readyForScopedRule: false, activeStudentsMissingTeacherAfterMigration: ['1', '2'] },
    backfill: { readyForScopedChildRules: false, dryRun: true, recordsUpdated: 5 },
    privacy: { sharedDocumentsClean: false, dryRun: true, extensionsMinimized: 1, failures: [{}] },
    controls: 'ready to retire the shared copy.',
  };
  assert.deepEqual(maintenanceAttention(found), [
    'Roster migration check: 2 active students have no teacher.',
    'Evidence & mastery access: Not ready yet: 5 records need updating. Press “Backfill record access”.',
    'Student privacy on assignments: 1 extension to move, 1 assignment could not finish.',
    'Students’ own assignment controls: ready to retire the shared copy.',
  ]);
  assert.deepEqual(maintenanceAttention({
    classesLoaded: true, classCount: 3, migration: { readyForScopedRule: true }, backfill: { readyForScopedChildRules: true }, privacy: { sharedDocumentsClean: true },
  }), []);
});

test('the students\'-controls move: a line for each step that waits for a person, none while it only waits for time', () => {
  const at = (stage, migration = {}, gates = []) => controlsAttention({ status: { readiness: { stage, gates }, migration } });
  assert.equal(controlsAttention(), '', 'not read yet');
  assert.match(controlsAttention({ unread: 'No connection.' }), /could not be read\. No connection\./);
  assert.match(at('backfillIncomplete'), /not finished/);
  const release = (ok) => [{ id: RETIREMENT_GATE.CLIENT_CUTOVER_DEPLOYED, ok, detail: 'Record the client release as live.' }];
  assert.equal(at('waitingSafetyPeriod', {}, release(false)), 'Record the client release as live.');
  assert.equal(at('waitingSafetyPeriod', {}, release(true)), '');
  assert.match(at('readyToRetire'), /ready to retire/);
  assert.match(at('retired'), /not stripped/);
  assert.match(at('retired', { strip: { lastCompletedPass: { failureCount: 2 } } }), /not stripped/);
  assert.equal(at('retired', { strip: { lastCompletedPass: { failureCount: 0 } } }), '');
});

test('the page hands the box everything it knows, and the last card says its own', () => {
  const read = (file) => readFileSync(new URL(`../../src/components/admin/${file}`, import.meta.url), 'utf8');
  assert.match(read('ClassesAdmin.jsx'), /<MaintenanceBox attention=\{maintenanceAttention\(\{ classesLoaded, classCount: classes\.length, migration, backfill, privacy, controls: controlsNeed \}\)\}>/);
  assert.match(read('StudentControlsMigrationCard.jsx'), /useEffect\(\(\) => \{ onAttention\?\.\(attention\); \}, \[onAttention, attention\]\);/);
});
