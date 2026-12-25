import {W,issued} from './blank-path.mjs'; import {writeFileSync} from 'node:fs';
const I=p=>import(`${W}/${p}`);
const {openToolDraftRenderer}=await I('tests/platform/helpers/toolDraftRender.mjs');const {realItems}=await I('scripts/lib/gradingParityAudit/realItems.mjs');
const {gradeToolWork,gradeServerResponse,serverResponseIsBlank}=await I('functions/shared/serverGrading/serverResponseGrading.mjs');const {toolWorkIsBlank}=await I('functions/shared/serverGrading/blankRules.mjs');const {TOOL_GRADING_DECLARATIONS:D}=await I('functions/shared/serverGrading/gradingManifest.mjs');
const r=await openToolDraftRenderer({cacheName:'blank-survey'});
const {BLANK_OPENING_SCENES}=await I('tests/platform/fixtures/blankOpeningScenes.mjs');
const list=[...r.scenes.map(q=>['scene',q.id,q]),...BLANK_OPENING_SCENES.map(q=>['scene',q.id,{...q,toolId:q.type}]),...realItems({seats:3}).items.filter(i=>D[i.question.type]).map(i=>['lesson',i.id,{...i.question,toolId:i.question.type}])];
for await(const{doc,s,plan}of issued(3)){const g=plan.privateGrading;if(D[g.pathToolId])list.push(['path',doc.id+'@'+s,{...g.definition,type:g.pathToolId,toolId:g.pathToolId}])}
const out=[];const c={};
for(const[src,id,q]of list){const t=q.type;if(!D[t]){console.log('no declaration here',t,id);continue}const k=src+' '+t;c[k]??={n:0,noWork:0,blank:0,notBlank:0,locked:0,rightOpen:0,err:0};const R=c[k];R.n++;
 let o;try{o=await r.open(q)}catch(e){R.err++;out.push({k,id,err:e.message});continue}
 if(o.errors.length){R.err++;out.push({k,id,err:String(o.errors[0]?.message).slice(0,200)})}
 const w=o.works[0];if(!w){R.noWork++;continue}
 const g=gradeToolWork({toolId:t,question:q,work:w});const b=toolWorkIsBlank(t,D[t],q,w);
 if(b)R.blank++;else R.notBlank++;if(g.isCorrect){R.rightOpen++;if(b)R.locked++}
 if(!b||g.isCorrect)out.push({k,id,mode:g.mode,right:g.isCorrect,score:g.score,gblank:g.blank,screenBlank:b,w:JSON.stringify(w).slice(0,400),q:g.isCorrect?JSON.stringify(q).slice(0,600):undefined});}
console.table(c);writeFileSync(process.env.OUT||'open.json',JSON.stringify(out,null,1));console.log(out.length);await r.close();process.exit(0);
