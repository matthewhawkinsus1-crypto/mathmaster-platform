import { device, tab, enter, at, stage, boxes, field, type, said, short, truth, net, shot, log, browser, text, layout, signIn, home, db } from '../work.mjs'; const act=(p)=>p.evaluate(()=>{const e=document.activeElement;return e.tagName+' '+(e.className||'')+' '+(e.innerText||e.getAttribute('aria-label')||'').slice(0,60)}); // offline submit of a one-part question: online after a wait, and one with a refresh of the page after
const id='910002'; const c=await device(); const p=await tab(c); await enter(p,id,at('classwork',1));
await c.setOffline(true); await type(p,'3/5'); await p.keyboard.press('Enter'); for (const t of [500,2500,7000,12000]) { await p.waitForTimeout(t); log('offline submit', t, await said(p), await boxes(p)); } await shot(p,'c1-offline-submit');
await type(p,'3/4'); await p.keyboard.press('Enter'); await p.waitForTimeout(1500); log('second try offline', await said(p)); log(await stage(p)); await shot(p,'c1-offline-second');
log('server', short(await truth(id)));
await p.locator('button[aria-label*="ack" i], button:has-text("←")').first().click().catch(()=>{}); await p.waitForTimeout(1500); log('home offline', p.url(), (await text(p)).slice(0,600)); await shot(p,'c1-offline-home');
await c.setOffline(false); for (const t of [2000,5000,10000]) { await p.waitForTimeout(t); log('online', t, await said(p)); }
log(short(await truth(id))); log(JSON.stringify((await db.collection('studentSubmissionReceipts').get()).docs.map(d=>d.data())).slice(0,2500)); await browser.close(); process.exit(0);
