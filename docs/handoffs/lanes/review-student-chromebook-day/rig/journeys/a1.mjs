import { device, tab, enter, at, stage, boxes, field, type, said, short, truth, net, shot, log, browser, text, layout, signIn, home } from '../work.mjs'; // lost connection mid answer, submit offline, restore
const id='910005'; const c=await device(); const p=await tab(c); await enter(p,id,at('classwork',2));
await type(p,'-2/'); await c.setOffline(true); log('OFFLINE'); await p.keyboard.type('3'); await p.waitForTimeout(3500);
log('typed offline', await boxes(p), await said(p)); await shot(p,'a1-offline-typing');
await p.keyboard.press('Enter'); await p.waitForTimeout(1500); log('part1 enter', await boxes(p), await said(p));
await p.keyboard.type('4'); await p.keyboard.press('Enter'); await p.waitForTimeout(2500);
log('after submit offline', await said(p)); log(await stage(p)); await shot(p,'a1-offline-submitted');
log(short(await truth(id)));
await p.waitForTimeout(8000); log('8s later', await said(p));
await c.setOffline(false); log('ONLINE'); for (const t of [2000,5000,8000]) { await p.waitForTimeout(t); log(t, await said(p)); }
log(short(await truth(id))); await shot(p,'a1-restored'); await browser.close(); process.exit(0);
