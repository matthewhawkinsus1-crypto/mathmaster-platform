// Emptying a class's TEAMS section box and saving unlinks the class. It asks
// first, and with nothing linked it saves nothing (first-hour review, finding
// 58). Driven in tests/browser/teacherWorkflow/teamsRemovalJourneys.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const card = readFileSync('src/components/teacher/TeamsSyncClassCard.jsx', 'utf8');
const save = card.slice(card.indexOf('const saveSections = async () => {'), card.indexOf('const sendGrades'));

test('an emptied box is asked about before anything is sent', () => {
  const [empty, ask, no, send] = ['if (!parsed.sections.length) {', 'await confirm({', 'if (!unlink) {', 'setTeamsSyncSections('].map((words) => save.indexOf(words));
  assert.ok(empty > 0 && empty < ask && ask < no && no < send, JSON.stringify([empty, ask, no, send]));
  assert.match(save, /if \(!linkedNow\) \{\s*setNotice\(\{ tone: 'warning', text: 'Type a TEAMS section first\.' \}\);\s*return;/);
  assert.match(save, /if \(!unlink\) \{\s*setDraft\(linkedNow\);\s*setNotice\(null\);\s*return;/, 'a no puts the section back in the box');
});

test('the question names the class and what it is linked to', () => {
  assert.match(save, /title: `Unlink \$\{name\} from TEAMS\?`/);
  assert.match(save, /`It is linked to \$\{linkedNow\}\. MathMaster stops sending this class's grades to TEAMS until you type a section and save again\.`/);
});
