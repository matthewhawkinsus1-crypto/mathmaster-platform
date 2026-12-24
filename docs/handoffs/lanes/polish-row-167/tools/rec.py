# rec.py <patch> <record>: puts the patch's own new ledger lines into the record as it is, in key order
import sys,json,re
t=open(sys.argv[1]).read();d=[x for x in re.split(r'(?m)^(?=diff --git )',t) if x.startswith('diff --git a/'+sys.argv[2]+' ')][0]
ch=[l for l in d.split('\n') if re.match(r'^[+-]\{',l)]
def key(l): return json.loads(l.strip().rstrip(','))['key']
add=[l[1:].rstrip(',') for l in ch if l[0]=='+'];rem={key(l[1:]) for l in ch if l[0]=='-'}
add=[l for l in add]
b=[l.rstrip(',') for l in open(sys.argv[2]).read().split('\n') if l.startswith('{')]
have={key(l) for l in b}
new=[l for l in add if key(l) not in have]; gone=rem-{key(l) for l in add}
print('adds',[key(l) for l in new],'removes',gone&have)
o=sorted([l for l in b if key(l) not in gone]+new,key=key)
open(sys.argv[2],'w').write('[\n'+',\n'.join(o)+'\n]\n')
