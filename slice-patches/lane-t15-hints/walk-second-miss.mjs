/*
 * A SIGNED-IN STUDENT, A SECOND MISS, on the shared sealed rig (8590bdb9345e). A walk, not a test CI runs.
 *   RIG=<the rig's folder> node walk-second-miss.mjs <student id> <width> <height> first        through the rig's in.sh, after start.sh has ended in "proved"
 */
 // It wants the base's Algebra I bank at $RIG_WORK/base-bank.json.
import fs from 'node:fs'; const {chromium}=await import(process.env.RIG+'/engine.mjs');const OUT=process.env.RIG_WORK;
const [id,w,h,first]=process.argv.slice(2);const school=JSON.parse(fs.readFileSync(process.env.RIG_WORK+'/school.json'));
const bank=new Map(JSON.parse(fs.readFileSync(process.env.RIG_TREE+'/functions/seeds/pathQuestionBank/algebra1_pathQuestionBank_seed.json')).documents.map(d=>[d.familyId,d]));
const old=new Map(JSON.parse(fs.readFileSync(OUT+'/base-bank.json')).documents.map(d=>[d.familyId,d]));
const say=(ok,t)=>{console.log((ok?'ok   ':'FAIL ')+t);if(!ok)process.exitCode=1};
const b=await chromium.launch({args:['--no-sandbox']});const c=await b.newContext({viewport:{width:+w,height:+h},hasTouch:+w<1100,timezoneId:'America/Chicago'});const p=await c.newPage();p.setDefaultTimeout(15000);let errors=0;p.on('pageerror',e=>{errors++;console.log('PAGEERROR',e.message)});
const reply=name=>p.waitForResponse(r=>r.url().endsWith('/'+name)&&r.request().method()==='POST',{timeout:30000}).then(r=>r.json());
await p.goto('http://127.0.0.1:5410/');await p.waitForFunction(()=>/sign in/i.test(document.body.innerText));
await p.getByRole('tab',{name:/student/i}).or(p.getByRole('button',{name:/student/i})).or(p.getByRole('radio',{name:/student/i})).first().click();if(first)await p.getByRole('button',{name:'First time here?'}).click();
await p.locator('input[name=studentId]').fill(id);await p.locator('input[name=passcode]').fill('4826');if(first){await p.locator('input[name=classCode]').fill(school.classCode.toLowerCase());await p.locator('input[name=confirmPasscode]').fill('4826')}await p.locator('.mm-login__submit').click();
await p.waitForFunction(()=>!document.querySelector('.mm-login__submit')&&/Log Out/i.test(document.body.innerText));say(true,w+': a made-up student signs in');
await p.getByRole('button',{name:/My Math Path/i}).first().click();const issued=reply('issueNextQuestion');await p.getByRole('button',{name:'Start session 3 of 4'}).click();
const q=(await issued).result.questionInstance;const fam=bank.get(q.familyId),was=old.get(q.familyId);console.log('     the server chose',q.familyId,'version',q.familyVersion,'(base',was.familyVersion+')',q.prompt.replace(/\s+/g,' '));
say(q.familyVersion===was.familyVersion+1,'it is one of the changed families, at its new version');say(!JSON.stringify(q).match(/supportHints/),'the question carries no hint to the browser');
const offer=()=>p.getByRole('button',{name:'Show me something to think about'});
const miss=async v=>{const f=p.locator('main math-field');await f.first().waitFor();for(let i=0;i<await f.count();i++){await f.nth(i).click();await p.keyboard.press('Control+A');await p.keyboard.press('Delete');await p.keyboard.type(v)}const s=reply('submitPathResponse');await p.getByRole('button',{name:'Check my answer'}).click();const r=(await s).result;await p.waitForTimeout(1200);return r};
let r=await miss('97');say(!/"hint"/.test(JSON.stringify(r)),'first miss: no hint in the reply');say(await offer().count()===0,'first miss: no hint on the screen');
r=await miss('98');const hint=JSON.stringify(r).match(/"hint":("(?:[^"\\\\]|\\\\.)*")/)?.[1];const got=hint&&JSON.parse(hint);console.log('     hint:',got);
const news=[fam.supportHints,...(fam.variants||[]).map(v=>v.supportHints)].flat().filter(Boolean),olds=[was.supportHints,...(was.variants||[]).map(v=>v.supportHints)].flat().filter(Boolean);
say(news.includes(got)&&!olds.includes(got),'second miss: the reply holds the NEW hint, word for word');say(await offer().count()===1,'second miss: the button is there, the hint is not open yet');
await offer().click();const box=p.getByText('Something to think about',{exact:true}).locator('..');await box.scrollIntoViewIfNeeded();say((await box.innerText()).replace(/\s+/g,' ').includes(got),'the student opens it and reads the same words');
const m=await box.evaluate(e=>({over:e.scrollWidth-e.clientWidth,page:document.documentElement.scrollWidth-innerWidth,h:Math.round(e.getBoundingClientRect().height)}));say(m.over<=0&&m.page<=0,'nothing too wide; the box is '+m.h+' px high');say(errors===0,'no page error');
await p.screenshot({path:OUT+'/miss-'+w+'.png'});await b.close();
