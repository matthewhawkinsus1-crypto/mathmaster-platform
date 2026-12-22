import { device, tab, enter, at, stage, boxes, field, type, said, short, truth, net, shot, log, browser, text, layout, signIn, home } from '../work.mjs'; // submit then close / refresh at once
const id='910007'; const c=await device(); let p=await tab(c); await enter(p,id,at('classwork',1));
await type(p,'3/5'); await p.keyboard.press('Enter'); await p.waitForTimeout(30); await p.reload(); await field(p).waitFor(); await p.waitForTimeout(5000);
log('refresh mid submit', await boxes(p), await said(p)); log(short(await truth(id)));
await type(p,'3/4'); await p.keyboard.press('Enter'); await p.waitForTimeout(20); await p.close(); log('closed mid submit'); await new Promise(r=>setTimeout(r,5000)); log(short(await truth(id)));
p=await tab(c); await p.goto(at('classwork',1)); await p.waitForTimeout(2500); if (await p.locator('input[name=studentId]').count()) { await p.locator('input[name=studentId]').fill(id); await p.locator('input[name=passcode]').fill('2580'); await p.keyboard.press('Enter'); await home(p); }
await p.waitForTimeout(7000); log('reopened', p.url(), await said(p)); log(await stage(p)); log(short(await truth(id))); await shot(p,'a3-after'); 
await browser.close(); process.exit(0);
