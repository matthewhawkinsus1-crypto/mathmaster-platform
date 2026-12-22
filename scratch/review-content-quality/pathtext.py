# compact reading text of the Path banks: first draw of every variant row
import json,sys,glob,os,collections
src,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True)
NO=set('id active courseId familyId familyVersion questionType activityRole difficultyBand dok calculatorPolicy examCalculatorMode assessedConstruct taskType representation ccmrChallengeTier ccmrFamilyRole assessmentItemFormat ccmrContentRelease ccmrSource prompt choices responseFields solutionReview attemptFeedback supportHints tags headline'.split())
T=collections.defaultdict(list)
def j(v): return json.dumps(v,ensure_ascii=False)
for f in sorted(glob.glob(src+'/*.jsonl')):
    seen=set()
    for l in open(f):
        d=json.loads(l)
        if (d['id'],d['variant']) in seen: continue
        seen.add((d['id'],d['variant'])); q=d['q']; L=[]
        L.append(f"\n=== {d['id']} | variant {d['variant']} | tag {q.get('assessedConstruct')} | calc {q.get('calculatorPolicy')}")
        L.append('P: '+str(q.get('prompt')))
        for k,v in q.items():
            if k not in NO: L.append(f'{k}: {j(v)[:900]}')
        ch=q.get('choices') or []; F=q.get('responseFields') or []
        one=len(F)==1 and ch and not F[0].get('choices')
        if one: L.append('OPTIONS: '+' | '.join(('*' if str(c.get('id',c.get('value')))==str(F[0].get('expected')) else '')+str(c.get('label') or c.get('text')) for c in ch)+f"   (field {F[0]['id']}, * = key)")
        else:
            if ch: L.append('OPTIONS: '+j([[c.get('id'),c.get('label')] for c in ch]))
            for x in F:
                y={k:v for k,v in x.items() if k not in('choices','id','label','expected')}
                L.append(f"BOX {x['id']}: {x.get('label')} KEY {x.get('expected')}"+(f" OPTIONS {' | '.join(('*' if str(c.get('id'))==str(x.get('expected')) else '')+str(c.get('label')) for c in x['choices'])}" if x.get('choices') else '')+f' {j(y)}')
        s=q.get('solutionReview') or {}
        L.append('SOL: '+' / '.join([str(s.get('headline',''))]+[str(x) for x in s.get('reasoning') or []])+' => '+str(s.get('answerSummary',''))+(f" ; common mistake: {s['commonError']}" if s.get('commonError') else ''))
        L.append('FEEDBACK: '+' / '.join(map(str,q.get('attemptFeedback') or []))+'  HINT: '+' / '.join(map(str,q.get('supportHints') or [])))
        T[d['lesson']].append('\n'.join(L))
for b,x in T.items(): open(f'{out}/{b}.txt','w').write('\n'.join(x)); print(b,len(x),sum(map(len,x)))
