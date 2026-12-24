import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// The question editor's own words to a teacher: no "Safe Live Repair Pack
// contract", no "JSON". (What is copied for the AI keeps its exact terms.)
const base = readFileSync('src/AssignmentQuestionEditorBase.jsx', 'utf8');
const editor = readFileSync('src/AssignmentQuestionEditor.jsx', 'utf8');

test('nothing the editor shows names a repair pack', () => {
  assert.doesNotMatch(base, /Repair Pack (prompt|contract)|Copy Safe Repair|Import Safe Repair|Checking Repair Pack/i);
  assert.doesNotMatch(editor, /Paste JSON instead/);
});

test('the words that send a teacher to a button give that button\'s name', () => {
  const upload = base.match(/\{repairBusy \? '[^']+' : '([^']+)'\}/)[1];
  assert.ok(base.includes(`then choose ${upload}.'`), upload);
  const copy = 'Copy repair request for AI';
  assert.match(base, new RegExp(`>\\s*${copy}\\s*</button>`));
  assert.ok(readFileSync('src/platform/contract/authoringContract.js', 'utf8').includes(`Assignment Question Editor → ${copy}.`));
});
