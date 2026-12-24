# union of both sides of a clashed ledger record, key order; stops on any clash outside ledger records
import json,subprocess,sys
u=subprocess.run(['git','diff','--name-only','--diff-filter=U'],capture_output=True,text=True).stdout.split()
bad=[f for f in u if not(f.startswith('docs/plans/switch-ledger/src/') and f.endswith('.json'))]
if bad or not u: print('STOP',bad,u); sys.exit(1)
def side(n,f):
    r=subprocess.run(['git','show',f':{n}:{f}'],capture_output=True,text=True); return {e['key']:l.rstrip(',') for l in r.stdout.split('\n') if l.startswith('{') for e in [json.loads(l.rstrip(','))]}
for f in u:
    b,o,t=side(1,f),side(2,f),side(3,f)
    r=dict(o)
    for k in t:
        if k not in b or t[k]!=b.get(k): r[k]=t[k]
    for k in b:
        if k not in t: r.pop(k,None)
    open(f,'w').write('[\n'+',\n'.join(r[k] for k in sorted(r))+'\n]\n'); print('joined',f,len(r))
    subprocess.run(['git','add',f])
