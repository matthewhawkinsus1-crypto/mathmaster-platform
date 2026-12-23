export default async ({asStaff,asStudent,inside,step,said,school,ROOT,TEACHER,shot})=>{
 for(const [who,email] of [['administrator',ROOT],['teacher',TEACHER]]){
  const p=await asStaff(email);await p.waitForTimeout(3000);
  const go=async()=>{await p.locator('nav, aside').getByRole('button',{name:/Class & Bell Schedule$/}).first().click();await p.waitForTimeout(2500);};
  await step(p,`${who}: open Class and Bell Schedule`,async()=>{await go();return (await p.locator('main').first().innerText()).replace(/\s+/g,' ').slice(0,900);});
  await step(p,`${who}: course table, Period 1 to Algebra II, save`,async()=>{await p.getByLabel('Period 1 course',{exact:true}).selectOption('algebra2');const t=p.locator('div,section').filter({has:p.getByRole('heading',{name:/Course & rigor/})}).filter({has:p.getByRole('button')}).last();await t.getByRole('button').first().click();});
  await step(p,`${who}: bell times, Period 1 start 08:05, save`,async()=>{const i=p.getByLabel(/^Period 1 start time/).first();await i.fill('08:05');await p.getByRole('button',{name:/save/i}).last().click();});
  await step(p,`${who}: after a reload`,async()=>{await p.reload();await inside(p);await p.waitForTimeout(3000);await go();return `course: ${await p.getByLabel('Period 1 course',{exact:true}).inputValue()}; start: ${await p.getByLabel(/^Period 1 start time/).first().inputValue()}`;});
  await p.context().close();
 }
 const s=await asStudent('9131366','4826',school.classCode);await inside(s);await s.waitForTimeout(4000);
 await step(s,'a student of Period 1 after both saves',async()=>(await s.locator('body').innerText()).replace(/\s+/g,' ').slice(0,500));
};
