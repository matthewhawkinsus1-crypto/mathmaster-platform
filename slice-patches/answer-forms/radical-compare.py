# every verdict that moves when the switch goes on, judged again from the key by a reader of its own
import json,sys,re
from fractions import Fraction as Q
from collections import Counter
off,on=[[json.loads(l) for l in open(f)] for f in sys.argv[1:3]]; assert len(off)==len(on)
SUP=str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹','0123456789')
def poly(t,v):
    t=re.sub('[⁰¹²³⁴⁵⁶⁷⁸⁹]+',lambda m:'^'+m[0].translate(SUP),t.replace(' ','')); t=re.sub(r'(\d),(?=\d{3})',r'\1',t)
    if t.startswith('(') and t.endswith(')'): t=t[1:-1]
    d={}
    for s,c,x,e in re.findall(r'([+-]?)(\d+(?:/\d+)?)?(%s)?(?:\^(\d+))?'%v,t):
        if not(c or x): continue
        k=int(e or 1) if x else 0; val=Q(c or 1)**(int(e) if e and not x else 1); d[k]=d.get(k,0)+(-val if s=='-' else val)
    return {k:z for k,z in d.items() if z}
def lst(t,v):
    m=re.fullmatch(r'\s*(?:%s\s*=\s*)?\{([^{}]*)\}\s*'%v,t); return m and {Q(x.strip()) for x in re.split(r',|;|\bor\b',m[1])}
c=Counter(); bad=[]
for a,b in zip(off,on):
    assert (a['q'],a['box'],a['typed'])==(b['q'],b['box'],b['typed'])
    if (a['ok'],a['right'])==(b['ok'],b['right']) and a['score']<=b['score']: continue
    c[(a['box'],a['ok'],b['ok'])]+=1
    ok=b['ok'] and not a['ok'] or (a['ok']==b['ok'] and b['right'] and not a['right'])
    if a['box'] in('isolated','raised'): ok=ok and poly(a['typed'],a['v'])==poly(a['key'],a['v'])
    elif a['box'] in('candidates','finalAnswer'): ok=ok and lst(a['typed'],a['v'])=={Q(x) for x in a['key']}
    elif 'rows' in a['box']: ok=ok and ('plain' in a['box'] or 'comma' in a['box'])
    if not ok: bad.append((a,b))
print('changed',sum(c.values())); [print(*k,n) for k,n in sorted(c.items())]; print('not judged right:',len(bad)); [print(x[0]['q'],x[0]['box'],x[0]['typed'][:80],x[0]['key'],x[0]['ok'],x[1]['ok']) for x in bad[:8]]
