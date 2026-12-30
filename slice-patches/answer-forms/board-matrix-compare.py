# every verdict that moves when the switch goes on: it must be exactly today's verdict on the same value written plainly (rows with PLAIN=1, switch off)
import json,sys
from collections import Counter
off,on,plain=[[json.loads(l) for l in open(f)] for f in sys.argv[1:4]]; assert len(off)==len(on)==len(plain)
state=lambda r:(r['ok'],r['right'],r['complete'],r['score'])
c=Counter(); bad=[]; still=0
for a,b,p in zip(off,on,plain):
    assert (a['q'],a['part'],a['typed'])==(b['q'],b['part'],b['typed'])==(p['q'],p['part'],p['typed'])
    if state(a)==state(b): still+=state(p)!=state(b); continue
    kind='wrong to right' if b['ok'] and not a['ok'] else 'right to wrong' if a['ok'] and not b['ok'] else 'wrong both times, credit '+('up' if b['score']>a['score'] else 'down' if b['score']<a['score'] else 'the same')
    c[('made up' if a['q'].startswith('made-up') else 'lesson',a['tool'],a['mode'],kind)]+=1
    if state(b)!=state(p): bad.append((a,b,p))
print('changed',sum(c.values())); [print(n,*k) for k,n in sorted(c.items())]
print('marked otherwise than the same value written plainly:',len(bad),'| plain spelling would move, the form does not:',still); [print(x) for x in bad[:6]]
