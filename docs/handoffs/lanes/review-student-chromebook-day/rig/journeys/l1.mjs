import { device, tab, enter, at, stage, boxes, field, type, said, short, truth, net, shot, log, browser, text, layout, signIn, home, db, TS, nav } from '../work.mjs'; const btns=(p)=>p.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.innerText.replace(/\n/g,' ')+(b.disabled?'(off)':'')).join(' / '));
const back=async(p,id)=>{ if (await p.locator('input[name=studentId]').count()) { await p.locator('input[name=studentId]').fill(id); await p.locator('input[name=passcode]').fill('2580'); await p.keyboard.press('Enter'); await home(p); return 'signed in again'; } return ''; };
const sess=async(id)=>{ const d=(await db.collection('secureExamSessions').where('studentId','==',id).get()).docs[0]; if(!d) return null; const x=d.data(); return {status:x.status, answers:x.responses||x.answers||null, keys:Object.keys(x).slice(0,60)}; };
const startTest=async(p)=>{ await p.goto('http://127.0.0.1:5300/test-cycle/lane-test'); await p.getByRole('button',{name:/^(Start Test|Continue|Resume)/}).first().click(); await p.waitForTimeout(2500); const b=p.getByRole('button',{name:/^Start Test/}); if (await b.count()) { await b.first().click(); await p.waitForTimeout(3500);} };
import { teacherToken, callAs } from '../teacher.mjs';
const call=callAs(await teacherToken()); const roomId=(await db.collection('liveChallengeRooms').get()).docs.map(d=>[d.id,d.data()]).filter(([,r])=>['lobby','invited','open'].includes(r.status)||!r.startedAt).map(([i])=>i).pop(); log('room', roomId);
const room=async()=>(await db.doc('liveChallengeRooms/'+roomId).get()).data();
const mk=async(id)=>{ const c=await device(); const p=await tab(c,id); await enter(p,id); await p.getByRole('button',{name:/Enter Challenge Lobby/}).click(); await p.waitForTimeout(2500); return {c,p,id}; };
const [a,b]=await Promise.all(['910003','910005'].map(mk)); 
await call('startLiveChallenge',{roomId}); const see=async(x)=>(await text(x.p,'main')||await text(x.p)).slice(0,650);
const waitRound=async(n)=>{ for(;;){ const r=await room(); if(r.currentRound===n && r.startsAt && Date.now()>r.startsAt.toMillis()+300) return r; await new Promise(z=>setTimeout(z,300)); } };
const pick=async(x,i=0)=>{ const o=x.p.locator('[role=radio],[data-choice-option],button[aria-pressed]'); log(x.id,'options',await o.count()); await o.nth(i).click(); };
const closeR=async()=>{ let r=await room(); const w=r.endsAt.toMillis()-Date.now()+2500; if(r.roundState!=='closed'){ if (w>0) await new Promise(z=>setTimeout(z,w)); await call('closeLiveChallengeRound',{roomId, roundIndex:r.currentRound, expectedRound:r.currentRound}).catch(e=>log('close',e.message)); } };
// Round 1: lost connection, answer offline, back inside the round
await waitRound(0); log('A r1', await see(a)); await shot(a.p,'l1-round'); log('LAYOUT', await layout(a.p)); log(await btns(a.p)); await a.c.setOffline(true); await pick(a).catch(e=>log('pick',e.message.slice(0,80))); const send=a.p.getByRole('button',{name:/Submit|Lock|Send|Answer/i}).last(); await send.click({timeout:2000}).catch(()=>log('no send')); await a.p.waitForTimeout(4000); log('A offline', await see(a)); await shot(a.p,'l1-offline'); await a.c.setOffline(false); await a.p.waitForTimeout(6000); log('A online', await see(a));
await pick(b,1).catch(()=>{}); await b.p.getByRole('button',{name:/Submit|Lock|Send|Answer/i}).last().click({timeout:2000}).catch(()=>log('b no send')); await b.p.waitForTimeout(1500); log('B', await see(b)); await closeR(); await a.p.waitForTimeout(2500); log('A result', await see(a)); await shot(a.p,'l1-result');
await call('advanceLiveChallenge',{roomId, expectedRound:0}).catch(e=>log('adv',e.message));
// Round 2: refresh in the round with a choice picked and not sent; second tab
await waitRound(1); await pick(a).catch(()=>{}); await a.p.reload(); await a.p.waitForTimeout(5000); log('A after refresh', a.p.url(), await see(a), await btns(a.p)); await shot(a.p,'l1-refresh');
await browser.close(); process.exit(0);
