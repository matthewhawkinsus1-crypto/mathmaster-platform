const {stepProgress}=await import(process.cwd()+'/functions/shared/serverGrading/stepProgress.mjs');
const {isSolvedEquation,finalFormIssue}=await import(process.cwd()+'/functions/shared/algebra/algebraAstEngine.mjs');
const eq=(l,r,v='w')=>({left:l,right:r,variable:v,objective:{kind:'isolate',variable:v}});
const rec=(p)=>({algebraState:{progress:p}});
for (const [name,start,moves] of [
 ['3w+9=2w-16',['3w+9','2w-16'],[['move',['3w+9-2w','-16'],['3w+9','2w-16'],true],['move',['3w-2w','-25'],['3w+9-2w','-16'],true],['rewrite',['w','-25'],['3w-2w','-25']]]],
 ['(-3x+5x)/2',['-3x+5x','8'],[['move',['(-3w+5w)/2','4'],['-3w+5w','8'],true],['rewrite',['w','4'],['(-3w+5w)/2','4']]]],
 ['A=bh/2 for h',['A','(1/2)*b*h'],[['move',['2*A','b*h'],['A','(1/2)*b*h'],true],['move',['(2*A)/b','(1)*(h)'],['2*A','b*h'],true],['rewrite',['(2*A)/b','h'],['(2*A)/b','(1)*(h)']]],'h'],
 ['(1/2)x=5',['(1/2)*w','5'],[['move',['(1)*(w)','10'],['(1/2)*w','5'],true],['rewrite',['w','10'],['(1)*(w)','10']]]],
]) { let r=null; const v=name.includes('for h')?'h':'w'; console.log(name); for (const [kind,after,before,productive] of moves){ const o=stepProgress({record:r,kind,before,after,startKey:start.join('='),productive}); r=rec(o.progress); console.log('  ',kind,before.join(' = '),'->',after.join(' = '),'| earns',o.earns,'| solved',isSolvedEquation(eq(...after,v)),finalFormIssue(eq(...after,v))?.kind||''); } }
