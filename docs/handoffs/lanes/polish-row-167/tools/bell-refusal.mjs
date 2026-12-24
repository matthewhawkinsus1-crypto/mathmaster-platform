// Bell Schedule with Save's refusal: TREE's app, both teacher views, 1366 and 390
const T=process.env.TREE, OUT=process.env.OUT;
const { newSchoolContext } = await import(`${T}/tests/browser/teacherWorkflow/schoolClock.mjs`);
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const b = await chromium.launch({ args:['--no-sandbox'] });
const PH={isMobile:true,hasTouch:true};
const sizes=[['1366',{viewport:{width:1366,height:768}}],['390',{viewport:{width:390,height:844},...PH}],['390dark',{viewport:{width:390,height:844},...PH,colorScheme:'dark'}],['390text200',{viewport:{width:390,height:844},...PH,two:1}]];
for (const view of (process.env.VIEWS||'classic,new').split(',')) for (const [size,o] of sizes) {
  const id=`${view}-${size}`; const {two,...opt}=o;
  const c=await newSchoolContext(b,opt); await c.addInitScript((v)=>{try{localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid',v)}catch{}},view==='new'?'on':'off');
  const p=await c.newPage(); p.on('pageerror',e=>console.log('FAIL',id,'page error',e.message));
  try{
    await p.goto('http://127.0.0.1:5188/tests/browser/teacherWorkflow/index.html?reset=1'+(view==='new'?'&p3Over=1':''),{waitUntil:'load'});
    if(view==='classic'){ await p.getByText('IN SESSION NOW').waitFor({timeout:90000}); }
    else await p.locator('.tn-top').waitFor({timeout:90000});
    if(two) await (await c.newCDPSession(p)).send('Page.setFontSizes',{fontSizes:{standard:32,fixed:26}});
    if(view==='classic') await p.locator('nav, aside').getByRole('button',{name:/Class & Bell Schedule$/}).first().click();
    else { const i=p.locator('.tn-rail__item[data-place="setup"]:visible').first(); if(!await i.count()) await p.locator('.tn-rail__more > summary').click(); await i.click(); await p.waitForTimeout(800);
      const link=p.getByRole('button',{name:/bell/i}).or(p.getByRole('link',{name:/bell/i})).or(p.getByRole('tab',{name:/bell/i})).first(); if(await link.count()) await link.click(); }
    const reg=p.locator('[aria-label="Class period schedule"]').first(); await reg.waitFor({timeout:20000});
    const save=p.getByRole('button',{name:'Save A/B Schedule'});
    const shot=async(n)=>p.screenshot({path:`${OUT}/${id}-${n}.png`});
    const look=async(n)=>{ const r=await p.evaluate(()=>{const a=[...document.querySelectorAll('[role=alert]')].find(x=>/^Not saved/.test(x.textContent));const s=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Save A/B Schedule').getBoundingClientRect();if(!a)return{alert:null};const r=a.getBoundingClientRect();const mid=document.elementFromPoint(r.left+20,r.top+r.height/2);return{text:a.textContent,top:Math.round(r.top),bottom:Math.round(r.bottom),left:Math.round(r.left),right:Math.round(r.right),saveTop:Math.round(s.top),saveBottom:Math.round(s.bottom),h:innerHeight,w:innerWidth,seen:mid===a,sideways:document.documentElement.scrollWidth-innerWidth,colour:getComputedStyle(a).color}}); console.log(id,n,JSON.stringify(r)); return r;};
    const first=(await reg.locator('input[type=time]').first().getAttribute('aria-label'));
    const end=reg.getByLabel(/end time$/); const enabled=await reg.locator('tbody tr').evaluateAll(rs=>rs.map(r=>r.querySelector('input[type=checkbox]').checked));
    const k=enabled.indexOf(true); console.log(id,'period meeting index',k,first);
    await end.nth(k).fill(''); await end.nth(k).scrollIntoViewIfNeeded(); await shot('1-before-save');
    await save.scrollIntoViewIfNeeded(); await save.click(); await p.waitForTimeout(400); await look('one fault'); await shot('2-refused');
    const row=reg.locator('tbody tr').nth(k); await row.evaluate(r=>r.scrollIntoView({block:'center'})); await shot('3-the-card');
    // a second fault: wrong order
    await reg.getByLabel(/start time$/).nth(k).fill('10:00'); await end.nth(k).fill('09:00'); await look('wrong order');
    // special times too
    await p.getByText('Special bell schedule for today (optional)').click(); const mk=p.getByRole('button',{name:/Create Today/}); if(await mk.count()) await mk.click();
    const r2=p.locator('[aria-label="Class period schedule"]').nth(1); await r2.waitFor(); await r2.getByLabel(/start time$/).nth(k).fill(''); await look('two places'); await save.evaluate(r=>r.scrollIntoView({block:'end'})); await shot('4-two-places');
    // put right: the words go
    await end.nth(k).fill('10:50'); await r2.getByLabel(/start time$/).nth(k).fill('08:00'); await r2.getByLabel(/end time$/).nth(k).fill('08:50'); await look('put right');
    await save.click(); await p.waitForTimeout(700); await look('after save'); await shot('5-saved'); console.log(id,'toast', JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('[role=status],[role=alert]')].map(e=>e.textContent.trim()).filter(Boolean).slice(0,6))));
  }catch(e){console.log('FAIL',id,e.message.split('\n')[0]); await p.screenshot({path:`${OUT}/${id}-stopped.png`}); console.log((await p.locator('body').innerText()).slice(0,600));}
  await c.close();
}
await b.close();
