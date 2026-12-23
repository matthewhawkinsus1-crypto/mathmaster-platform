// Start fresh from the start page, work as Devon, then reload, go back, leave and return, and press Start fresh again
const { chromium }=await import(process.env.RIGDIR+'/engine.mjs'); const O=process.argv[2]; const b=await chromium.launch({args:['--no-sandbox']}); const c=await b.newContext({viewport:{width:1366,height:768}});
const pr=[]; const ready=async p=>{p.setDefaultTimeout(20000);p.on('pageerror',e=>pr.push(e.message.slice(0,150)));await p.locator('nav').first().waitFor({timeout:60000});await p.waitForTimeout(3000);return p};
const front=await c.newPage(); await front.goto(O+'/'); const press=async(sel)=>{const [p]=await Promise.all([c.waitForEvent('page'),front.locator(sel).first().click()]);return ready(p)};
const go=(p,l,n=0)=>p.locator('nav').nth(n).locator('a,button').filter({hasText:new RegExp('^\\W*'+l+'\\s*$')}).first().click();
const goals=async p=>{await go(p,'Home');await p.locator('select').first().selectOption({label:'Algebra I — Period 1'});await go(p,'Grading');await go(p,'Mastery',1);await p.waitForTimeout(800);const g=p.getByRole('button',{name:'Goals',exact:true}).first();if(await g.count())await g.click();await p.waitForTimeout(2000);return ((await p.innerText('body')).match(/\d+ set a goal/)||['?'])[0]};
const st=async(p,w)=>console.log(w.padEnd(34),(await p.evaluate(()=>new Date().toTimeString().slice(0,8))),'reset in address:',/reset/.test(p.url()),'|',await goals(p));
const t=await press('a[href*="reset=1"]'); await st(t,'start fresh');
const d=await press('a[href*="910029"][href*="studentView=new"]'); await d.locator('nav a:visible, nav button:visible').filter({hasText:'My Path'}).first().click(); await d.waitForTimeout(1500); await d.getByText('My Progress',{exact:true}).first().click(); await d.getByRole('button',{name:/Set a goal/}).first().click(); await d.waitForTimeout(500);
for(let k=0;k<4;k++){const rs=d.locator('input[type=radio]:visible');const seen=new Set();for(let i=0;i<await rs.count();i++){const nm=await rs.nth(i).getAttribute('name');if(!seen.has(nm)&&!await d.locator(`input[type=radio][name="${nm}"]:checked`).count()){seen.add(nm);await rs.nth(i).check({force:true})}}const n=d.getByRole('button',{name:/^(Next|Continue)$/});if(await n.count()&&await n.first().isEnabled())await n.first().click();else break}
await d.getByRole('button',{name:'Set my goal'}).click(); await st(t,'goal set as Devon');
await t.reload(); await ready(t); await st(t,'teacher tab reloaded'); await t.reload(); await ready(t); await st(t,'reloaded again');
await d.reload(); await ready(d); console.log('Devon after reload:',/Started at/.test(await d.innerText('body'))||'home');
await t.goto(O+'/'); await t.goBack(); await ready(t); await st(t,'left and came back');
const t2=await press('a[href*="reset=1"]'); await st(t2,'Start fresh pressed again'); await t.waitForTimeout(1500); await st(t,'the older tab after that');
const v=await c.newPage(); await v.goto(O+'/tests/browser/teacherWorkflow/index.html?reset=1&fullClass=1&demo=1&questions=systems'); await ready(v); console.log('video school keeps its address:',/reset=1/.test(v.url())); console.log(pr.join('\n')||'no page errors'); await b.close();
