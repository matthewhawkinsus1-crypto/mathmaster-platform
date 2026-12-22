// WARMUP-CLOSED-WORDS: what a student reads on a Warm-Up whose time ran out. RIG_ORIGIN picks the build.
//   node warmupClosed.mjs <name for the picture>   [student]   (seeds its own school)
// Two pictures: as the student gets the page (nothing scrolled, focused or resized), then scrolled to the words.
import { device, tab, enter, at, shot, log, browser, text } from '../work.mjs';
import { seed } from '../seed.mjs';
const ID = process.argv[3] || '910007';
await seed('questions=real&p3StartMin=8');
const c = await device(); const p = await tab(c, ID); await enter(p, ID, at('warmup', 1));
for (let i = 0; i < 170 && !/no new submission is allowed/i.test(await text(p)); i += 1) await p.waitForTimeout(1000);
await p.waitForTimeout(1500);
const line = p.getByText(/no new submission is allowed/).first();
log(await line.innerText().catch(() => 'the words never came'), '| in view as the student gets it:', JSON.stringify(await line.boundingBox().catch(() => null)));
await shot(p, `warmup-closed-${process.argv[2]}`);
await line.evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(600); await shot(p, `warmup-closed-${process.argv[2]}-scrolled-to-the-words`);
await browser.close(); process.exit(0);
