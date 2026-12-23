process.env.TZ='America/Chicago'; const r=process.argv[2]+'/tests/browser/teacherWorkflow/';
const {peopleSteps}=await import(r+'demoWork/people.js'); const {fraction}=await import(r+'demoWork/plan.js'); const {closed}=await import(r+'schoolClock.mjs'); const dk=(m)=>new Date(m).toLocaleDateString('en-CA');
const classMet=(m)=>{const d=new Date(m);return ![0,6].includes(d.getDay())&&!closed(dk(m))}; const kids=Array.from({length:40},(_,i)=>({id:String(i)}));kids[9]={id:'910102'};kids[0]={id:'910001'};
let n=0,b=[];for(let d=new Date(2026,11,2);d<new Date(2027,5,1);d.setDate(d.getDate()+7)){if(closed(dk(d)))continue;n++;const today=+d;const now=today+11*36e5;const st=peopleSteps({studentsOf:()=>kids,today,now,classMet,closedAt:()=>new Map()});
 const back=[];for(let i=1;back.length<5;i++){const x=new Date(today);x.setDate(x.getDate()-i);if(classMet(+x))back.push(dk(x))}
 const who=[...st.filter(s=>s.reward)].map(s=>s.reward.studentId);for(const s of st.filter(s=>s.reward||s.handedOut)){const id=s.reward?.studentId||who[s.handedOut.index];const k=dk(s.when);if(back.includes(k)&&fraction(id,k,'roll')<0.09)b.push(dk(today)+': '+id+(s.reward?' asked':' handed out')+' on '+k)}}
console.log(n,'Wednesdays; might be absent:',b);
