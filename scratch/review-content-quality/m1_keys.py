# For every typed box whose label (or prompt) shows the expression it equals: is the stored key equal to it? 4 random points, positive and mixed sign.
import json,re,sys,random,collections
sys.path.insert(0,'scratch/review-content-quality')
from mathread import *
rng=random.Random(5)
def compare(a,b,signed):
    vs=sorted(set(letters(a))|set(letters(b)))
    if any(v in 'fgPQ' for v in vs): raise Bad('fn')
    n=0
    for _ in range(12):
        env={v:(rng.uniform(1.3,3.7) if not signed else rng.uniform(-3.7,3.7)) for v in vs}
        try: x,y=ev(a,env),ev(b,env)
        except Bad as e:
            if str(e) in('neg even root','neg frac','div0'): continue
            raise
        n+=1
        if abs(x-y)>1e-7*max(1,abs(x),abs(y)): return False
        if n>=5: break
    if n<2: raise Bad('no points')
    return True
c=collections.Counter(); bad={}; signedbad={}; done=collections.defaultdict(set)
for l in open(sys.argv[1]):
    d=json.loads(l);q=d['q']
    P=str(q.get('prompt',''))
    exprs=re.findall(r'\$([^$]+)\$',P)
    for f in q.get('answerFields') or []:
        lab=str(f.get('label','')).strip(); key=str(f.get('answer'))
        if f.get('options'): kind='choice'
        cand=[]
        m=re.search(r'(.*?)\s*=\s*(\?|\[ \? \]|…)?\s*$',lab)
        if m:
            t=m.group(1); t=re.split(r'[:;]\s|(?<=[a-z])\. ',t)[-1]; t=re.split(r'=',t)[-1]
            t=re.sub(r'^\(?[a-d]\)\s+','',t)
            t=re.sub(r'^(?:[A-Za-z’\']{2,}[ ,]+)+','',t)
            cand.append(('label',t))
        elif re.search(r'simplif|expand|factor|product|quotient|sum|difference|simplest|exponents|standard form',lab,re.I) and len(exprs)==1 and '=' not in exprs[0]: cand.append(('prompt',exprs[0]))
        for how,t in cand:
            try:
                if re.fullmatch(r'\s*[A-Za-z]\s*',t) : continue
                if 'x' in key and '=' in key: key=key.split('=')[-1]
                ok=compare(t,key,False); c[how+(' ok' if ok else ' BAD')]+=1; done[d['lesson']].add((d['id'],f.get('id')))
                if not ok: bad.setdefault((d['lesson'],d['id'],f.get('id')),(d['seat'],how,t,key,lab[:120],P[:200]))
                else:
                    try:
                        if not compare(t,key,True): signedbad.setdefault((d['lesson'],d['id'],f.get('id')),(d['seat'],t,key,P[:220]))
                    except Exception: pass
            except Exception as e: c[how+' unread']+=1
print(c, 'distinct boxes', sum(len(v) for v in done.values()))
print('### not equal'); [print(k,v) for k,v in bad.items()]
print('### equal for positive letters, not for all'); [print(k,v) for k,v in signedbad.items()]
