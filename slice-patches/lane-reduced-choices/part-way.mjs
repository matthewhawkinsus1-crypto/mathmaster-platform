// node slice-patches/lane-reduced-choices/part-way.mjs, from a checkout with the patch applied.
// Turning it on part-way: what changes, by version, for 2,000 students.
const {generateQuestion}=await import(process.cwd()+'/src/problemGenerator.js'); const PLAN={modifications:['reduce-complexity']};
const num=(o)=>({questionId:'q',activityRole:'practice',...o});
const T={
 'number line, 9 targets':num({type:'numberLine',prompt:'Plot {{n}}.',target:'{{n}}',choices:['{{a}}','{{b}}','{{n}}','{{c}}'],generator:{parameters:{n:{type:'int',min:1,max:9}},derived:{a:'n-10',b:'n-5',c:'n+5'}}}),
 'few numbers, a wrong choice drawn on its own':num({type:'numberLine',prompt:'Plot {{n}}.',target:'{{n}}',choices:['{{a}}','20','{{n}}','{{b}}'],generator:{parameters:{n:{type:'int',min:1,max:3},a:{type:'int',min:11,max:19},b:{type:'int',min:31,max:39}}}}),
 'few numbers, words first':num({type:'multiAnswer',prompt:'Double {{n}}.',choices:['0','1','{{t}}','{{u}}'],answer:'{{t}}',generator:{parameters:{n:{type:'int',min:2,max:5}},derived:{t:'2*n',u:'2*n+1'}},answerFields:[{id:'x',answer:'{{t}}'}]}),
 'fixed question':num({type:'multipleChoice',prompt:'2+2?',choices:['3','5','4','6'],answer:'4'})};
const at=(s,q,k)=>{globalThis.__REDUCED_CHOICES_KEEP_THE_RIGHT_ONE__=s;const r=generateQuestion(q,k,PLAN);globalThis.__REDUCED_CHOICES_KEEP_THE_RIGHT_ONE__=undefined;return r;};
for(const [n,q] of Object.entries(T)) for(const v of [0,1,2]){let nums=0,ch=0,lost=0;for(let s=0;s<2000;s++){const k=`a|s${s}|0|variant:${v}`;const a=at(false,q,k),b=at(true,q,k);if(a.prompt!==b.prompt)nums++;if(JSON.stringify(a.choices)!==JSON.stringify(b.choices))ch++;const key=String(b.target??b.answer);if(!b.choices.map(String).includes(key))lost++;}console.log(n,'| version',v,'| other numbers',nums,'| other choices',ch,'| right one missing when on',lost);}
