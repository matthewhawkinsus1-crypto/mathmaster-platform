# every verdict that moves when the switch goes on, judged again from the key by a reader of its own
import json,sys,re
from fractions import Fraction as Q
from collections import Counter
off,on=[[json.loads(l) for l in open(f)] for f in sys.argv[1:3]]; assert len(off)==len(on)
SUP=str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹','0123456789')
def poly(t):
    t=re.sub('[⁰¹²³⁴⁵⁶⁷⁸⁹]+',lambda m:'^'+m[0].translate(SUP),t.replace(' ','')); d={}
    if re.fullmatch(r'\([^()]*(\(\d+/\d+\)[^()]*)*\)',t): t=t[1:-1]
    for s,a,c,x,e in re.findall(r'([+-]?)(?:\((\d+/\d+)\)|(\d+(?:/\d+)?))?(x)?(?:\^(\d+))?',t):
        if a or c or x: k=int(e or 1) if x else 0; d[k]=d.get(k,0)+(-1 if s=='-' else 1)*Q(a or c or 1)
    return {k:v for k,v in d.items() if v}
def val(t):
    t=t.strip().replace('−','-'); assert re.fullmatch(r'[+-]?\d{1,3}(,\d{3})+(\.\d+)?',t),t; return Q(t.replace(',',''))
c=Counter(); bad=[]
for a,b in zip(off,on):
    assert (a['q'],a['part'],a['typed'])==(b['q'],b['part'],b['typed'])
    if (a['ok'],a['right'],a['complete'],a['score'])==(b['ok'],b['right'],b['complete'],b['score']): continue
    c[(a['mode'],a['part'],a['ok'],b['ok'])]+=1; ok=b['ok'] and not a['ok'] and b['score']>=a['score']
    if a['typed']=='whole': ok=b['right'] and not a['right']
    elif a['part']=='quotient': ok=ok and poly(a['typed'])==poly(a['key'])
    elif a['typed']!='every comma': ok=ok and val(a['typed'])==Q(a['key'])
    if not ok: bad.append((a,b))
print('changed',sum(c.values())); [print(*k,n) for k,n in sorted(c.items())]; print('not judged right:',len(bad)); [print(x) for x in bad[:6]]
