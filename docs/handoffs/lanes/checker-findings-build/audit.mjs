const R=process.env.MM_ROOT+'/functions/shared/';const q=await import(R+'answerEquivalence.mjs');const {matchesFieldAnswer:m}=await import(R+'answerUtils.mjs');await import(R+'formSpecificFieldGrading.mjs');const {sameSimplestRadicalForm:r}=await import(R+'simplestRadicalFormEquivalence.mjs');const {simplifiedPolynomialProblem:p}=await import(R+'simplifiedPolynomialForm.mjs');
const out=[];const t=(f,...a)=>out.push([a.slice(0,2).join(' for '),f(...a)]);
const e=(v,k,x={})=>m(v,{answer:k,inputProfile:'equation',...x});
for(const [v,k] of [['x=-5,100','x=-5, 100'],['x=2,500','x=2, 500'],['a=1,b=2,100','a=1, b=2, 100'],['x=2500','x=2,500'],['x=2,500','x=2,500'],['x=2,500','x=2500'],['7x+5y=2,768','7x+5y=2768']])t(e,v,k);
t(e,'7x+5y=2,768','7x+5y=2768',{equivalence:'polynomialRelation'});
for(const [v,k] of [['3(2+√5)/1','6+3√5'],['3/1(2+√5)','6+3√5'],['\\frac{3}{1}(2+√5)','6+3√5'],['-3(2+√5)/(-1)','6+3√5'],['8(1+√2)/1','8+8√2'],['(6+3√5)/1','6+3√5'],['(2/1)√3/5','2√3/5'],['(2/3)√3/5','2√3/15'],['(5/14)(5+√11)','(25+5√11)/14'],['5(5+√11)/14','(25+5√11)/14'],['(y^4/x^4)√x','(y^4√x)/x^4']])t(r,v,k);
for(const v of ['(3x−5)','(3x–5)','(3x-5)','3x−5'])t(p,v);
for(const [a,b] of out)console.log(String(b).padEnd(9),a);
