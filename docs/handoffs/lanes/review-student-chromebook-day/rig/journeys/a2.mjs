import { device, tab, enter, at, stage, boxes, field, type, said, short, truth, net, shot, log, browser, text, layout, signIn, home } from '../work.mjs'; // tab closed mid-question / reopen (session persistence: sign in again)
const id='910006'; const c=await device(); let p=await tab(c); await enter(p,id,at('classwork',2));
await type(p,'-2/3'); await p.keyboard.press('Enter'); await p.waitForTimeout(400); await p.keyboard.type('7'); await p.waitForTimeout(100); log(await boxes(p)); await p.close({runBeforeUnload:true}); log('CLOSED at once');
await new Promise(r=>setTimeout(r,1000));
p=await tab(c); await p.goto(at('classwork',2)); await p.waitForTimeout(3000); log('reopen', p.url(), (await text(p)).slice(0,300)); await shot(p,'a2-reopen');
if (await p.locator('input[name=studentId]').count()) { await p.locator('input[name=studentId]').fill(id); await p.locator('input[name=passcode]').fill('2580'); await p.keyboard.press('Enter'); await home(p); await p.waitForTimeout(4000); }
log('after sign in', p.url(), await boxes(p), (await stage(p)).slice(0,500)); await shot(p,'a2-after');
await browser.close(); process.exit(0);
