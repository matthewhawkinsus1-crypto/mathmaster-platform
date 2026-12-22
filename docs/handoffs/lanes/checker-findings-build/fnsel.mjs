import { execFileSync } from 'node:child_process';
import { buildFunctionsImportGraph, gitSource, selectFunctionsForChange } from './scripts/lib/functionsImportGraph.mjs';
const [base,rev]=process.argv.slice(2);const root=process.cwd();const head=gitSource(root,rev);const git=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:1e8});
const at=(f)=>{try{return git('show',`${base}:${f}`);}catch{return null;}};
const files=git('diff','--name-only',base,rev,'--','functions').trim().split('\n').filter(Boolean);

const r=selectFunctionsForChange({graph:buildFunctionsImportGraph({source:head}),changes:files.map(file=>({file,before:at(file),after:head.read(file)}))});
console.log(files.join(' '),'\nof',"the graph",'| all?',JSON.stringify(r.all),'| reached',r.functions.length);console.log(r.functions.map(x=>x.name||x).join(', '));
