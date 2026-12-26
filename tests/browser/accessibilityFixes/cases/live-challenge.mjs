/* A Live Challenge on a student's screen: its clock and its end are said, the keyboard has a place, nothing pulses on. */
/* eslint-disable no-undef */
const ROOM = 'liveChallengeRooms/a11y-room';

export default [
  {
    id: 'F10', wcag: '4.1.3', says: 'the last ten seconds and the end of the time are said, and the keyboard goes to the words',
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, 'live-challenge', 'round');
      await kit.listen(page);
      await page.locator('[role="radio"]').first().focus();
      await page.evaluate((room) => {
        const startsAt = Date.now() - 2000;
        window.__mmHarnessStore.update(room, { startsAt, roundStartedAt: startsAt, endsAt: startsAt + 15_000, roundEndsAt: startsAt + 15_000 });
      }, ROOM);
      await page.getByText(/^Time is up/).first().waitFor({ timeout: 30_000 });
      await page.waitForTimeout(700);
      const [heard, focus] = [await kit.heard(page), await kit.focused(page)];
      return [heard.filter((words) => words === '10 seconds left').length === 1 && heard.some((words) => words.startsWith('Time is up')) && focus.includes('Time is up'), `heard ${heard.length ? `"${heard.join('", "')}"` : 'nothing'}; focus on ${focus}`];
    }),
  },
  {
    id: 'F10-more', wcag: '4.1.3', says: 'a comeback and a second chance are said with the result, as its card shows them',
    run: async (kit) => {
      const said = async (extra) => kit.withPage({}, async (page) => {
        await kit.openScene(page, 'live-challenge', 'round');
        await kit.listen(page);
        await page.evaluate(([room, harnessGrading]) => window.__mmHarnessStore.update(room, { harnessGrading }), [ROOM, { isCorrect: true, scorePercent: 100, pointsAwarded: 900, totalScore: 1900, ...extra }]);
        await page.locator('[role="radio"]').first().click();
        await page.getByRole('button', { name: 'Lock In Answer' }).click();
        await page.locator('section', { hasText: extra.comebackBonus ? 'Comeback!' : 'Second chance' }).first().waitFor({ timeout: 30_000 });
        await page.waitForTimeout(500);
        return (await kit.heard(page)).filter((words) => words.startsWith('Correct!'));
      });
      const heard = [...await said({ comebackBonus: 150 }), ...await said({ secondChance: true, recoveryPoints: 450 })];
      return [heard.length === 2 && /Comeback! You missed the last one and got this one\. \+150 .*\+900/.test(heard[0]) && /Second chance — you got points back on this one\. \+450 .*\+900/.test(heard[1]), `heard "${heard.join('", "')}"`];
    },
  },
  {
    id: 'F11', wcag: '2.2.2', says: 'the dot beside "players in" is still within five seconds',
    run: (kit) => kit.withPage({ motion: 'no-preference' }, async (page) => {
      await kit.openScene(page, 'live-challenge', 'lobby');
      const beats = await page.locator('.mm-shell-pulse').first().evaluate((dot) => { const style = getComputedStyle(dot); return parseFloat(style.animationDuration) * (style.animationIterationCount === 'infinite' ? Infinity : Number(style.animationIterationCount)); });
      await page.waitForTimeout(5000);
      const moving = await page.locator('.mm-shell-pulse').first().evaluate((dot) => dot.getAnimations().some((animation) => animation.playState === 'running'));
      return [beats > 0 && beats <= 5 && !moving, `it beats for ${beats} s and is ${moving ? 'still moving' : 'still'} after 5`];
    }),
  },
  {
    id: 'F12', wcag: '1.4.11', says: '"Read aloud" on the round\'s banner has a keyboard ring of 3:1 or more',
    run: async (kit) => {
      const read = async (theme) => kit.withPage({ theme }, async (page) => {
        await kit.openScene(page, 'live-challenge', 'round'); // a student whose plan grants text-to-speech
        const button = page.locator('[data-mm-read-aloud]');
        await button.waitFor({ timeout: 30_000 });
        await page.keyboard.press('Tab');
        await button.focus();
        // The banner is a gradient: its three stops, and the ring against the lightest and the darkest of them.
        return button.evaluate((element) => {
          const ring = getComputedStyle(element).outlineColor;
          const banner = getComputedStyle(element.closest('section')).backgroundImage.match(/rgba?\([^)]*\)/g);
          return Math.min(...banner.map((colour) => window.a11y.ratio(ring, colour)));
        });
      });
      const [light, dark] = [await read('light'), await read('dark')];
      return [light >= 3 && dark >= 3, `${light}:1 light, ${dark}:1 dark, at the banner's nearest colour`];
    },
  },
  {
    id: 'F24', wcag: '4.1.3', says: 'the end of the game is read: the keyboard goes to "Challenge complete"',
    run: (kit) => kit.withPage({}, async (page) => {
      await kit.openScene(page, 'live-challenge', 'round');
      await page.locator('[role="radio"]').first().focus();
      await page.evaluate((room) => window.__mmHarnessStore.update(room, { status: 'finished', phase: 'finished', finishedAt: Date.now() }), ROOM);
      await page.locator('[data-mm-student-final]').waitFor({ timeout: 30_000 });
      await page.waitForTimeout(700);
      const focus = await kit.focused(page);
      return [/^h2 "Challenge complete/i.test(focus), `focus on ${focus}`];
    }),
  },
];
