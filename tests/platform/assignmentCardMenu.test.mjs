import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('desktop assignment menu stays in the three-dot button coordinate system', () => {
  const source = readFileSync('src/AssignmentCardMenu.jsx', 'utf8');
  assert.match(source, /position: 'absolute'/);
  assert.match(source, /right: 0/);
  assert.match(source, /open && layout\?\.mode === 'popover' \? menuItems : null/);
  assert.match(source, /open && layout\?\.mode === 'popover' \? menuItems : null/);
  assert.match(source, /open && layout\?\.mode === 'sheet'[\s\S]*createPortal\([\s\S]*document\.body/s);
});

test('an assignment menu says each action by the name its list gives it: "Edit Questions" is not called a repair', () => {
  const menu = readFileSync('src/AssignmentCardMenu.jsx', 'utf8');
  assert.match(menu.slice(menu.indexOf('{items.map(')), />\s*\{item\.label\}\s*<\/button>/, 'the button is named by its item, and by nothing else');
  assert.doesNotMatch(menu, /item\.key ===/, 'no action is renamed here');
  const list = readFileSync('src/app/teacher/assignmentsTabView.jsx', 'utf8');
  assert.match(list, /\{ key: 'edit-questions', label: 'Edit Questions', onClick: \(\) => openQuestionEditor\(assignment\) \}/);
});
