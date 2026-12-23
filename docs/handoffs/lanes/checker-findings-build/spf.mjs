// The simplified-polynomial reader, old against new: a change is allowed only for one pair round a whole simplified sum.
const [A,B]=process.argv.slice(2);const load=async r=>(await import(r+'/functions/shared/simplifiedPolynomialForm.mjs')).simplifiedPolynomialProblem;const a=await load(A),b=await load(B);
let state=11;const rnd=n=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)%n;};const pick=l=>l[rnd(l.length)];
const T=['3x','5','x','x^2','2x','y','x^{2}','\\frac{1}{2}x','\\frac{x}{2}','1x','0','0x','(x)','(2)','(-3)','(x+1)','xy','-4','\\left(\\frac{1}{2}\\right)x','2(x)','x^1','3a^2b','.5','=',''];const O=['+','-','+','-','*','','/','+-',')(',' + ','^'];
let n=0,ch=0,bad=0,missed=0;const pair=v=>{let t=v.replace(/\\left|\\right/g,'').trim();if(t[0]!=='(')return null;let d=0;for(let i=0;i<t.length;i++){if(t[i]==='(')d++;if(t[i]===')'&&--d===0)return i===t.length-1?t.slice(1,-1):null;}return null;};
const wrap=[v=>v,v=>`(${v})`,v=>`\\left(${v}\\right)`,v=>`((${v}))`,v=>` (${v}) `,v=>`-(${v})`,v=>`(${v})(${pick(T)})`];
for(let i=0;i<400000;i++){let v=pick(T);for(let k=rnd(4);k>0;k--)v+=pick(O)+pick(T);v=pick(wrap)(v);n++;const p=a(v),q=b(v);const inner=pair(v);const should=inner!==null&&a(inner)===null&&/\S.*[+-]./.test(inner);if(p!==q){ch++;if(!(q===null&&should)){bad++;if(bad<8)console.log('BAD',JSON.stringify(v),p,q);}}else if(should&&q!==null){missed++;if(missed<8)console.log('MISSED',JSON.stringify(v),q);}}
for(const v of [null,undefined,'',0,5])if(a(v)!==b(v))console.log('odd input',v,a(v),b(v));
console.log({compared:n,changed:ch,notOnePairRoundASimplifiedSum:bad,missed});
