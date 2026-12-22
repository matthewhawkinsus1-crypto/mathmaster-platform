import { device, tab, enter, at, stage, boxes, field, type, said, short, truth, net, shot, log, browser, text, layout, signIn, home } from '../work.mjs'; // two tabs; double Enter; back; refresh
const id='910003'; const c=await device(); const p=await tab(c,'A'); await enter(p,id,at('classwork',2));
const q=await tab(c,'B'); await q.goto(at('classwork',2)); await q.waitForTimeout(2500); log('B', q.url(), (await text(q)).slice(0,160));
if (await q.locator('input[name=studentId]').count()) { log('B must sign in'); await q.locator('input[name=studentId]').fill(id); await q.locator('input[name=passcode]').fill('2580'); await q.keyboard.press('Enter'); await home(q); await q.waitForTimeout(3000); }
log('A', await said(p)); await shot(p,'a4-tabA'); log('B', q.url(), await said(q));
await type(q,'-1/2'); await q.waitForTimeout(400); await p.bringToFront(); log('A boxes', await boxes(p)); await shot(p,'a4-tabA-front');
log(await p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.innerText).join(' / ')));
await field(p).click({timeout:3000}).catch(e=>log('A field not clickable')); await p.keyboard.type('9'); await p.waitForTimeout(500); log('A after key', await boxes(p), 'B', await boxes(q));
const cont=p.getByRole('button',{name:/Continue here/}); if (await cont.count()) { await cont.first().click(); await p.waitForTimeout(1500); log('A continued', await boxes(p), await said(p)); log('B', await said(q)); }
await browser.close(); process.exit(0);
