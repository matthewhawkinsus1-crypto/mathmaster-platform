// My Math Path looks at every question a skill has. The real callables are
// driven in tests/integration/myPathJourney/wholeSkillIsRead.test.mjs.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { executableSource } from './helpers/sourceContract.mjs';

const { PRACTICE_BANK_WINDOW } = createRequire(import.meta.url)('../../functions/lib/testOnlyQuestions.js');
const at = (file) => new URL(`../../${file}`, import.meta.url);

test('the window holds every question of every skill in the bundled bank, with room to grow', () => {
  const perSkill = new Map();
  for (const name of readdirSync(at('functions/seeds/pathQuestionBank')).filter((file) => file.endsWith('_seed.json'))) {
    const parsed = JSON.parse(readFileSync(at(`functions/seeds/pathQuestionBank/${name}`), 'utf8'));
    for (const item of Array.isArray(parsed) ? parsed : parsed.documents) {
      for (const key of new Set(item.alignmentKeys)) perSkill.set(key, (perSkill.get(key) || 0) + 1);
    }
  }
  assert.ok(perSkill.size > 200, `${perSkill.size} skills were read`);
  const [skill, most] = [...perSkill].sort((a, b) => b[1] - a[1])[0];
  // Red well before a question is lost: raise the window when it is.
  assert.ok(most <= PRACTICE_BANK_WINDOW * 0.75, `${skill} holds ${most} questions; the window is ${PRACTICE_BANK_WINDOW}`);
});

test('starting, the release check and the next question all use that window', () => {
  const path = executableSource(readFileSync(at('functions/mathPathFunctions.js'), 'utf8'));
  const uses = path.match(/practiceBankWindow\(db\.collection\("pathQuestionBank"\)\s*\.where\("alignmentKeys", "array-contains", [\w.]+\), (\w+)\)/g);
  assert.equal(uses.length, 3);
  for (const use of uses) assert.match(use, /, PRACTICE_BANK_WINDOW\)$/);
});
