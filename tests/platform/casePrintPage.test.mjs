// Every printed page of a case review says whose it is (row 668).
import test from 'node:test';
import assert from 'node:assert/strict';
import { casePrintPageCss } from '../../src/platform/caseReview/casePrintPage.js';

const css = (studentName) => casePrintPageCss({ title: 'Student Case Review — Academic Evidence', studentName, studentId: '910002' });

test('the margins carry the title, the student and the page number', () => {
  const text = css('Garza, Oakley');
  assert.match(text, /@top-left \{ content: "Student Case Review \\2014 {2}Academic Evidence";/);
  assert.match(text, /@top-right \{ content: "Garza, Oakley \(ID 910002\)";/);
  assert.match(text, /@bottom-right \{ content: "Page " counter\(page\) " of " counter\(pages\);/);
  assert.match(text, /@page :first \{\s+@top-left \{ content: none; \}\s+@top-right \{ content: none; \}/, 'page 1 has them at its head');
});

test('a name cannot end the text it is in, and letters of any alphabet are kept', () => {
  assert.match(css('Núñez-O\'Hara, Zoë'), /content: "Núñez-O'Hara, Zoë \(ID/);
  const text = css('A"; } body { display: none } \\ </style>\n');
  assert.match(text, /content: "A\\22 \\3b  \\7d  body \\7b  display\\3a  none \\7d  \\5c  \\3c \\2f style\\3e \\a  \(ID 910002\)";/);
});
