import {createRequire} from 'node:module'; import {readFileSync,readdirSync} from 'node:fs';
export const W=process.env.TREE||'/home/user/wt4'; const require=createRequire(W+'/x.js'); export const mp=require('./functions/lib/mathPath.js');
const d=`${W}/functions/seeds/pathQuestionBank/`;
export const docs=readdirSync(d).filter(f=>/_seed\.json$/.test(f)).flatMap(f=>JSON.parse(readFileSync(d+f)).documents);
export async function*issued(seeds=2){const bad=[];for(const doc of docs)for(let s=0;s<seeds;s++){let r,plan;try{r=await mp.instantiateQuestion(doc,'blank'+s);if(!r.question){bad.push([doc.id,s,r.reason]);continue}plan=await mp.buildIssuePlan(r.question);if(!plan.issuable){bad.push([doc.id,s,plan.reason]);continue}}catch(e){bad.push([doc.id,e.message]);continue}yield{doc,s,question:r.question,plan}}console.log('not issued',bad.length,JSON.stringify(bad.slice(0,3)))}
