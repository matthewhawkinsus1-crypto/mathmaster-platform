// THE WEEK'S PLANNER COMES WITH THE TEACHER KIT, NOT WITH A STUDENT'S HOME.
//
// App.jsx runs the teacher hooks for everyone, so what they import is in every first load. The planner is large and a
// student's Home has no use for it: the hooks take it from the teacher kit, and wait for the kit.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const folder = new URL('../../src/app/teacher/', import.meta.url);
const source = (name) => executableSource(readFileSync(new URL(name, folder), 'utf8'));

test('of the teacher\'s own code in src/app, only the kit imports the planner, and App.jsx does not', () => {
  const files = readdirSync(folder, { recursive: true }).filter((name) => /\.jsx?$/.test(name));
  assert.ok(files.length > 20);
  assert.deepEqual(files.filter((name) => /weeklyPathPlan\.js/.test(source(name))), ['teacherKit.js']);
  assert.doesNotMatch(executableSource(readFileSync(new URL('../../src/App.jsx', import.meta.url), 'utf8')), /weeklyPathPlan\.js/);
});

test('both hooks plan nothing until the kit is here, and plan again when it comes', () => {
  for (const [name, start, guard] of [
    ['useTeacherLearningPaths.js', 'const teacherWeeklyGoalsByStudent = useMemo(() => {', 'if (!classRecord || !teacherKit) return {};'],
    ['useTeacherAnalytics.js', 'const profileDrawerPlan = useMemo(() => {', 'if (!profileDrawerStudent || !teacherKit) return null;'],
  ]) {
    const hook = source(name);
    const planned = region(hook, start, '\n  }, [', name);
    assert.ok(planned.includes(guard), name);
    assert.ok(planned.indexOf(guard) < planned.indexOf('const { buildWeeklyPathPlan } = teacherKit;'), name);
    const after = hook.slice(hook.indexOf('\n  }, [', hook.indexOf(start)));
    assert.match(after.slice(0, after.indexOf(']);')), /\bteacherKit\b/, `${name}: the list of what it follows`);
  }
});
