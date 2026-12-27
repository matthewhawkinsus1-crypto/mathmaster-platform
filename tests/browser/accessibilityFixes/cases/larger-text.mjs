/*
 * "Larger text", the accommodation: every word a student reads grows by the
 * same fifth, once. Each screen is read, the support is turned on for the
 * student who is signed in, and the same words are read again. Labels drawn
 * inside a graph (SVG) keep the drawing's size, by an earlier decision.
 */
const STUDENT = '910002';
const STAAR = 'as=student&studentId=910004&questions=staar&server=1';
const GROWN = 1.2;

/* eslint-disable no-undef */
const mark = () => {
  const own = (node) => [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim());
  window.mmWords = [...document.querySelectorAll('body *')].filter((node) => (own(node) || node.matches('math-field, input:not([type=radio]):not([type=checkbox]), select'))
    && !node.closest('svg, [data-mm-text-scale-probe]') && (!window.mmWithin || node.closest(window.mmWithin)) && node.getClientRects().length && getComputedStyle(node).visibility === 'visible')
    .map((node) => [node, parseFloat(getComputedStyle(node).fontSize)]);
};
const compare = () => {
  const words = window.mmWords.filter(([node]) => node.isConnected && node.getClientRects().length);
  const read = words.map(([node, before]) => [Math.round((parseFloat(getComputedStyle(node).fontSize) / before) * 100) / 100, (node.getAttribute('aria-label') || node.innerText || node.tagName).trim().replace(/\s+/g, ' ').slice(0, 28)]);
  const cut = [...document.querySelectorAll('math-span, .katex')].filter((node) => {
    const box = node.getBoundingClientRect();
    return box.width && (box.right > innerWidth + 1 || box.left < -1);
  }).length;
  return { read, cut, sideways: document.documentElement.scrollWidth - innerWidth };
};
/* eslint-enable no-undef */

const turnOn = (page, student) => page.evaluate((id) => {
  window.__mmHarnessStore.update(`grades/${id}`, { profile: { inclusionStatus: false, accommodations: ['large-text'], modifications: [], translationLanguage: null } });
}, student);

const judge = async (page, name, student, on = turnOn) => {
  await page.evaluate(mark);
  await on(page, student);
  await page.waitForTimeout(900);
  const { read, cut, sideways } = await page.evaluate(compare);
  const wrong = read.filter(([grown]) => Math.abs(grown - GROWN) > 0.03);
  return { ok: read.length > 5 && !wrong.length && !cut && sideways <= 0, text: `${name}: ${read.length - wrong.length} of ${read.length} grew by a fifth${wrong.length ? ` (${wrong.slice(0, 6).map(([grown, words]) => `"${words}" ×${grown}`).join(', ')})` : ''}${cut ? `, ${cut} pieces of mathematics cut` : ''}${sideways > 0 ? `, ${sideways}px sideways` : ''}` };
};
const sum = (parts) => [parts.every((part) => part.ok), parts.map((part) => part.text).join('; ')];

const SCREENS = [['student-home', null], ['student-assignments', null], ['student-assignments', 'completed-section'], ['student-grades', null], ['my-math-path', null]];

export default [
  ...[[1366, 768], [390, 844]].map(([width, height]) => ({
    id: `F37-${width}`, wcag: 'n/a', says: `"Larger text" makes every word larger, once, at ${width} by ${height}`,
    run: async (kit) => {
      const parts = [];
      for (const [screen, scene] of SCREENS) {
        parts.push(await kit.withPage({ width, height }, async (page) => {
          await kit.openScene(page, screen, scene);
          return judge(page, scene || screen, STUDENT);
        }));
      }
      return sum(parts);
    },
  })),
  {
    id: 'F37-path', wcag: 'n/a', says: '"Larger text" makes every word of a My Math Path question larger, once',
    run: async (kit) => {
      const parts = [];
      for (const [width, height] of [[1366, 768], [390, 844]]) {
        parts.push(await kit.withPage({ width, height }, async (page) => {
          const open = async (query) => { await page.goto(`${kit.origins.audit}/tests/browser/accessibilityFixesPath.html${query}`); await page.getByRole('radio').first().waitFor({ timeout: 120_000 }); await page.waitForTimeout(600); };
          const sizes = () => page.evaluate(() => [...document.querySelectorAll('#root *')].filter((node) => !node.closest('svg') && node.getClientRects().length && [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim())).map((node) => [node.textContent.trim().slice(0, 28), parseFloat(getComputedStyle(node).fontSize)]));
          await open(''); const before = await sizes();
          await open('?support=largeText'); const after = await sizes();
          const grown = before.map(([words, size], at) => [Math.round((after[at]?.[1] / size) * 100) / 100, words]);
          const wrong = grown.filter(([ratio]) => !(Math.abs(ratio - GROWN) <= 0.03));
          return { ok: before.length > 5 && before.length === after.length && !wrong.length, text: `${width}: ${grown.length - wrong.length} of ${grown.length}${wrong.length ? ` (${wrong.slice(0, 5).map(([ratio, words]) => `"${words}" ×${ratio}`).join(', ')})` : ''}` };
        }));
      }
      return sum(parts);
    },
  },
  {
    id: 'F37-tools', wcag: 'n/a', says: 'the root size reaches a secure test, the big tools, the calculator, a hint and a Live Challenge',
    run: async (kit) => {
      // The secure test and the tools are read on pages of their own, without the app that turns the setting on: there it is set by hand.
      const byHand = (page) => page.evaluate(() => document.documentElement.setAttribute('data-mm-larger-text', 'true'));
      const parts = [];
      for (const [screen, scene] of [['secure-exam', 'question'], ['assignment-tools', 'step-algebra'], ['assignment-tools', 'graphing'], ['assignment-tools', 'table-workbench']]) {
        parts.push(await kit.withPage({}, async (page) => { await kit.openScene(page, screen, scene); if (screen === 'assignment-tools') await page.evaluate(() => { window.mmWithin = '.mathmaster-question-stage'; }); return judge(page, scene === 'question' ? 'secure test' : scene, null, byHand); }));
      }
      for (const [tool, part] of [['Calculator', '7'], ['Hint', 'Show a hint']]) {
        parts.push(await kit.withPage({}, async (page) => {
          await kit.openScene(page, 'student-assignments', 'completed-section');
          await page.locator('.mathmaster-work-bar-tool:visible').filter({ hasText: tool }).first().click();
          await page.getByRole('button', { name: part, exact: true }).and(page.locator(':visible')).first().waitFor({ timeout: 15_000 });
          await page.waitForTimeout(600);
          return judge(page, tool, STUDENT);
        }));
      }
      parts.push(await kit.withPage({}, async (page) => { await kit.openScene(page, 'live-challenge', 'round'); return judge(page, 'Live Challenge', STUDENT); }));
      return sum(parts);
    },
  },
  {
    id: 'F37-125', wcag: '1.4.10', says: 'with "Larger text" at 125% zoom on a laptop, the toolbar stays one row and an answer box that is pressed is clear of it',
    run: (kit) => kit.withPage({ width: 1093, height: 506 }, async (page) => {
      await kit.openScene(page, 'student-assignments', 'completed-section');
      await turnOn(page, STUDENT);
      await page.waitForTimeout(900);
      const box = page.locator('math-field:visible').first();
      await box.click();
      await page.waitForTimeout(900);
      const answer = await box.boundingBox();
      const bar = await page.locator('.mathmaster-work-bar-tool:visible').first().evaluate((tool) => {
        let at = tool;
        while (at && !['fixed', 'sticky'].includes(getComputedStyle(at).position)) at = at.parentElement;
        const { top, height } = (at || tool).getBoundingClientRect();
        return { top, height };
      });
      const hidden = Math.max(0, answer.y + answer.height - bar.top);
      return [hidden <= 1 && answer.y >= 0 && bar.height < 90, `the box is ${Math.round(answer.y)} to ${Math.round(answer.y + answer.height)}, the toolbar starts at ${Math.round(bar.top)} and is ${Math.round(bar.height)}px high`];
    }),
  },
  {
    id: 'F37-staar', wcag: 'n/a', says: '"Larger text" and the STAAR view\'s own zoom both apply, at every zoom',
    run: (kit) => kit.withPage({}, async (page) => {
      await page.goto(`${kit.origins.app}/tests/browser/teacherWorkflow/index.html?${STAAR}&reset=1`);
      await page.waitForTimeout(2000);
      await page.goto(`${kit.origins.app}/assignments/a-today/practice/1?${STAAR}`);
      const zoomIn = page.locator('[data-staar-shell] [data-staar-tool="zoomIn"]');
      await zoomIn.waitFor({ timeout: 120_000 });
      const size = () => page.evaluate(() => {
        const words = document.querySelector('[data-staar-shell] .mathmaster-question-engine');
        const at = [...words.querySelectorAll('*')].find((node) => [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim().length > 12) && node.getClientRects().length);
        return parseFloat(getComputedStyle(at).fontSize);
      });
      const sizes = [];
      do {
        sizes.push(await size());
        if (await zoomIn.isDisabled()) break;
        await zoomIn.click();
        await page.waitForTimeout(250);
      } while (sizes.length < 12);
      const zoomOut = page.locator('[data-staar-shell] [data-staar-tool="zoomOut"]');
      await turnOn(page, '910004');
      await page.waitForTimeout(900);
      const larger = [];
      for (let left = sizes.length; left > 0; left -= 1) {
        larger.unshift(await size());
        if (left > 1) { await zoomOut.click(); await page.waitForTimeout(250); }
      }
      const grown = larger.map((value, at) => Math.round((value / sizes[at]) * 100) / 100);
      return [sizes.length > 1 && sizes.at(-1) > sizes[0] && grown.every((value) => Math.abs(value - GROWN) <= 0.03), `${sizes.length} zooms, ${sizes.join('/')} px, became ${larger.join('/')} px`];
    }),
  },
];
