import fs from 'node:fs'; const { chromium }=await import(process.env.RIGDIR+'/engine.mjs'); const [O,out,W='1366',H='768']=process.argv.slice(2); fs.mkdirSync(out,{recursive:true}); const b=await chromium.launch({args:['--no-sandbox']}); const pr=[]; const phone=+W<600;
const c=await b.newContext({viewport:{width:+W,height:+H},...(phone?{isMobile:true,hasTouch:true}:{})});
const T=async(k,f)=>{try{await f()}catch(e){pr.push(k+': '+e.message.split('\n')[0].slice(0,180))}};
const shot=async(p,k,full=true)=>{await p.waitForTimeout(2200);await p.screenshot({path:`${out}/${k}.png`,fullPage:full});const t=await p.innerText('body');fs.writeFileSync(`${out}/${k}.txt`,t);const w=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(w>1)pr.push(`${k} scrolls sideways ${w}`);return t};
const watch=(p)=>{p.setDefaultTimeout(12000);p.on('dialog',d=>{pr.push('DIALOG '+d.message().slice(0,140));d.accept('ok')});p.on('pageerror',e=>pr.push('PAGEERROR '+e.message.slice(0,200)));p.on('console',m=>{if(m.type()==='error')pr.push('console '+m.text().slice(0,200))})};
const f=await c.newPage();watch(f);await f.goto(O+'/',{waitUntil:'networkidle'});await shot(f,'00-start-page');
const [t]=await Promise.all([c.waitForEvent('page'),f.getByRole('link',{name:'Start fresh'}).click()]);watch(t);await t.locator('nav').first().waitFor({timeout:60000});await t.waitForTimeout(5000);

const nav=()=>t.locator('nav').first();const click=(scope,l)=>scope.locator('a,button').filter({hasText:new RegExp('^\\W*'+l.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(\\s*\\(?\\d+\\)?)?\\s*$')}).first().click();
const go=async(a,x)=>{await click(nav(),a);await t.waitForTimeout(900);if(x){await t.locator('nav').nth(1).locator('a,button').filter({hasText:x}).first().click();await t.waitForTimeout(900)}};
const pick=(l)=>t.locator('select').first().selectOption({label:l});const P3='Algebra II — Period 3',P1='Algebra I — Period 1';
const buttons=async(p,n=60)=>(await p.locator('button:visible,a:visible').allInnerTexts()).map(x=>x.trim().replace(/\s+/g,' ')).filter(Boolean).slice(-n).join(' | ');
await t.evaluate(()=>{window.print=()=>{document.body.dataset.printed='yes'}});

const reload=async()=>{await t.goto(t.url().split('?')[0].replace(/\/assignments.*/,'')+'?fullClass=1&demo=1&questions=systems&states=1',{waitUntil:'networkidle'});await t.evaluate(()=>{window.print=()=>{document.body.dataset.printed='yes'}});await t.locator('nav').first().waitFor();await t.waitForTimeout(2000)};

const menu=async(n)=>{await go('Plan','Assignments');await t.locator('main [aria-label="More actions for '+n+'"]').first().click();await t.waitForTimeout(500)};
await T('print',async()=>{await menu('Three Equations, Three Unknowns');await t.getByRole('menuitem',{name:/Print \/ Answer Key/i}).click();await t.waitForTimeout(1500);await shot(t,'h2-print',false);const d=t.getByRole('dialog').last();const bs=(await d.locator('button').allInnerTexts()).map(x=>x.trim());console.log('PRINT BUTTONS',bs.join(' | '));for(const x of bs.filter(x=>/print|pdf|download|worksheet|key/i.test(x))){const pop=c.waitForEvent('page',{timeout:8000}).catch(()=>null);const dl=t.waitForEvent('download',{timeout:8000}).catch(()=>null);await d.locator('button').filter({hasText:x}).first().click();const [w,y]=await Promise.all([pop,dl]);const k=x.replace(/\W/g,'').slice(0,20);if(y){await y.saveAs(out+'/h3-'+k+'.pdf');console.log('DOWNLOAD',x,y.suggestedFilename())}else if(w){await w.waitForTimeout(3000);await w.screenshot({path:out+'/h3-'+k+'.png',fullPage:true}).catch(e=>console.log(e.message.slice(0,90)));console.log('POPUP',x,w.url().slice(0,80))}else{await shot(t,'h3-'+k,false);console.log(x,'printed:',await t.evaluate(()=>document.body.dataset.printed||'no'))}}});
await T('reload1',reload);
await T('review edit',async()=>{await menu('Three Equations, Three Unknowns');await t.getByRole('menuitem',{name:/Review \/ Edit Setup/i}).click();await t.waitForTimeout(3500);await shot(t,'i0-review-live');console.log('REVIEW BUTTONS',await buttons(t,30))});
await T('reload2',reload);
await T('assign review',async()=>{await go('Plan','Library');await t.getByRole('button',{name:'Assign to class'}).first().click();await t.waitForTimeout(1200);await t.locator('main label').filter({hasText:/Period 1/}).last().click();await t.getByRole('button',{name:/Save Dates/}).first().click();await t.waitForTimeout(4000);await shot(t,'i2-review');console.log('REVIEW2 BUTTONS',await buttons(t,30))});
await T('reload3',reload);
await T('repair',async()=>{await menu('Three Equations, Three Unknowns');await t.getByRole('menuitem',{name:/View as Student/i}).click();await t.waitForTimeout(3500);await shot(t,'i3-as-student',false)});
await T('reload4',reload);
await T('live',async()=>{await go('Class','Live Challenge');await shot(t,'j0-live');await t.locator('main select').first().selectOption({label:'Algebra I — Period 1 · Period 1'});await t.getByRole('button',{name:/Create Lobby/}).click();await t.waitForTimeout(3000);await t.getByRole('button',{name:/Projector View/}).click();await t.waitForTimeout(2000);await shot(t,'j2-projector',false)});
await b.close();console.log([...new Set(pr)].join('\n')||'no errors');
