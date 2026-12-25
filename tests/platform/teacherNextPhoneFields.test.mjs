// AN IPHONE DOES NOT ZOOM THE NEW TEACHER VIEW WHEN A BOX IS TAPPED.
//
// Safari on an iPhone zooms in on a box whose text is under 16px, and stays zoomed. The owner's yes (O86) is for an
// iPhone: an iPad, whatever its window's width, keeps the sizes it has. The rail marks the page and the sheet reads the
// mark. In a browser: tests/browser/teacherWorkflow/newTeacherViewPhoneBoxes.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseCss } from './helpers/cssRules.mjs';

const read = (file) => fs.readFileSync(new URL(`../../src/components/teacher/next/${file}`, import.meta.url), 'utf8');

test('on an iPhone every box a teacher types or chooses in is 16px, and nowhere else', () => {
  const source = read('teacherNext.css');
  const sheet = source.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...sheet.matchAll(/([^{}]*\[data-iphone\][^{}]*)\{([^{}]*)\}/g)];
  assert.equal(rules.length, 1);
  const [selector, body] = [rules[0][1].trim(), rules[0][2].trim()];
  for (const one of selector.split(',')) assert.ok(one.trim().startsWith("html[data-teacher-view='new'][data-iphone] "), 'the new view, on an iPhone');
  assert.equal(body, 'font-size: calc(16 * var(--mm-px)) !important;', 'the boxes\' own sizes are inline or in a class');
  for (const box of ['select', 'textarea', 'input:not(']) assert.ok(selector.includes(box), box);
  for (const kind of ['date', 'time', 'search', 'number', 'text']) assert.ok(!selector.includes(`'${kind}'`), `${kind} is not left out`);
  const rule = parseCss(source).find((entry) => entry.selectors.some((name) => name.includes('[data-iphone]')));
  assert.deepEqual(rule.atRules, [], 'no width: an iPad window can be as narrow as a phone');
});

test('the mark is by the device\'s own name, and an iPad has another', () => {
  const [, pattern] = read('TeacherRail.jsx').match(/if \(!\/(.+?)\/\.test\(navigator\.userAgent\)\) return undefined;\s*const \{ dataset \} = document\.documentElement;\s*dataset\.iphone = '';/);
  const marked = (agent) => new RegExp(pattern).test(agent);
  assert.equal(marked('Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'), true);
  assert.equal(marked('Mozilla/5.0 (iPad; CPU OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'), false, 'an iPad asking for the phone site');
  assert.equal(marked('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15'), false, 'an iPad as it comes, and a Mac');
  assert.equal(marked('Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'), false);
});
