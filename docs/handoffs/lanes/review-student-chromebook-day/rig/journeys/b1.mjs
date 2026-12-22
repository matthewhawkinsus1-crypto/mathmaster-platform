import { device, tab, enter, at, stage, boxes, field, type, said, short, truth, net, shot, log, browser, text, layout, signIn, home } from '../work.mjs'; const act=(p)=>p.evaluate(()=>{const e=document.activeElement;return e.tagName+' '+(e.className||'')+' '+(e.innerText||e.getAttribute('aria-label')||'').slice(0,60)});
const id='910002'; const c=await device(); const p=await tab(c); await enter(p,id,at('classwork',2));
await field(p).click(); await p.keyboard.type('-2/3',{delay:60}); log(await boxes(p), await act(p));
await p.keyboard.press('Enter'); for (const t of [100,300,800,2000]) { await p.waitForTimeout(t); log(t, await boxes(p), await act(p)); }
await shot(p,'b1-after-enter'); await p.keyboard.type('4'); await p.waitForTimeout(500); log('typed 4', await boxes(p), await act(p));
await p.keyboard.press('Tab'); log(await act(p)); 
if ((await boxes(p))[0]==='') { await field(p).click(); await p.keyboard.type('4'); }
log(await boxes(p)); await c.setOffline(true); await p.waitForTimeout(1500); log('offline banner?', await said(p)); await p.keyboard.press('Enter'); for (const t of [500,2500,6000]) { await p.waitForTimeout(t); log('sub', t, await said(p), await act(p)); } log(await stage(p)); await shot(p,'b1-offline-submitted');
await p.getByRole('button',{name:/^Next/}).first().click().catch(()=>{}); await p.waitForTimeout(1200); log('next', p.url(), await said(p)); await shot(p,'b1-offline-next');
await c.setOffline(false); log('ONLINE'); for (const t of [2000,5000,8000]) { await p.waitForTimeout(t); log(t, await said(p)); }
log(short(await truth(id))); await browser.close(); process.exit(0);
