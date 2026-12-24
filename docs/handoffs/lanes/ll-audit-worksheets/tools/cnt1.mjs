// models of the student sheet: main's and the top's, with the resolved questions
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'; import path from 'node:path';
const [,,T,out]=process.argv; const R=path.resolve(T); const imp=(p)=>import(path.join(R,p));
const {parseAssignmentBlueprintText}=await imp('src/assignmentBlueprint.js'); const ex=await imp('src/platform/resources/teacherAssignmentWorksheetExport.js');
const L=path.join(R,'teacher-import-jsons'); const files=readdirSync(L,{recursive:true}).filter(n=>n.endsWith('.json')).sort(); const o=[];
for(const f of files){ const v=parseAssignmentBlueprintText(readFileSync(path.join(L,f),'utf8')).assignmentV5; const a={id:path.basename(f,'.json'),...v,title:v.assignment.title}; let raw=[]; 
 for(const outputMode of ['student','teacher']){ const m=await ex.buildTeacherAssignmentWorksheetModel({assignment:a,student:{id:'sample-viewer',firstName:'Sample',lastName:'Student'},outputMode}, async qs=>{ raw=structuredClone(qs); return qs.map(()=>['x']); }); o.push({f,outputMode,raw:outputMode==='teacher'?raw:undefined,questions:m.sections.flatMap(s=>s.questions.map(q=>({...q})))}); } }
writeFileSync(out,JSON.stringify(o)); console.log(T,files.length,o.filter(x=>x.outputMode==='student').reduce((t,x)=>t+x.questions.length,0),'raw',o.reduce((t,x)=>t+(x.raw?.length||0),0));
