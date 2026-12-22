// WARMUP-CLOSED-WORDS: what a student reads on a Warm-Up whose time ran out. RIG_ORIGIN picks the build.
//   node warmupClosed.mjs <name for the picture>   (seeds its own school; nothing is scrolled, focused or resized)
import { device, tab, enter, at, shot, log, browser, text } from '../work.mjs';
import { seed } from '../seed.mjs';
await seed('questions=real&p3StartMin=8');
const c = await device(); const p = await tab(c, '910005'); await enter(p, '910005', at('warmup', 1));
for (let i = 0; i < 170 && !/no new submission is allowed/i.test(await text(p)); i += 1) await p.waitForTimeout(1000);
await p.waitForTimeout(1500);
const line = p.getByText(/no new submission is allowed/).first();
log(await line.innerText().catch(() => 'the words never came'), '| in view as the student gets it:', JSON.stringify(await line.boundingBox().catch(() => null)));
await shot(p, `warmup-closed-${process.argv[2]}`);
await browser.close(); process.exit(0);
