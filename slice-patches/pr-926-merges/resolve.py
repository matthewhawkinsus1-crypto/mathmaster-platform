# Run inside a stopped merge: keep both sides everywhere git stopped, then prove no side lost a line.
import json,subprocess,re,sys
def g(*a): return subprocess.run(['git',*a],capture_output=True,text=True)
stops=g('diff','--name-only','--diff-filter=U').stdout.split(); bad=0
for p in stops:
    if p.startswith('docs/plans/switch-ledger/src/') or p.startswith('docs/plans/switch-ledger/functions/'):
        a,b=[json.loads(g('show',f':{s}:{p}').stdout) for s in (2,3)]; b1=g('show',f':1:{p}'); base=json.loads(b1.stdout) if b1.returncode==0 else []
        ak={x['key']:x for x in a}; bk={x['key']:x for x in b}
        for k in ak.keys()&bk.keys():
            if ak[k]!=bk[k]: print('  SAME KEY, TWO TEXTS',p,k); bad=1
        gone=[x['key'] for x in base if x['key'] not in ak or x['key'] not in bk]
        out=sorted({**bk,**ak}.values(),key=lambda x:x['key'])
        if gone: print('  dropped by one side:',p,gone); out=[x for x in out if x['key'] not in gone]
        open(p,'w').write("[\n"+",\n".join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in out)+"\n]\n")
        print(f'  {p}: {len(a)} + {len(b)} records -> {len(out)}')
    else:
        s=open(p).read(); n=s.count('<<<<<<< ')
        sides=re.findall(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',s,re.S)
        # In product code both sides are kept only when each is nothing but whole import lines. Anything else is left stopped.
        if p.startswith(('src/','functions/')) and not all(re.fullmatch(r"import [^\n]+;",l) for pair in sides for side in pair for l in side.splitlines() if l.strip()):
            print('  READ BY HAND, left as git stopped it:',p); bad=1; continue
        s=re.sub(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',lambda m:(m[2].rstrip('\n')+'\n'+(m[1] if m[1].startswith('\n') else '\n'+m[1])) if p.endswith('.yml') else m[1]+m[2],s,flags=re.S); open(p,'w').write(s); print(f'  {p}: {n} place(s), both kept')
    g('add',p)
from collections import Counter
mb=g('merge-base','HEAD','MERGE_HEAD').stdout.strip()
for p in g('diff','--name-only',mb,'MERGE_HEAD').stdout.split():
    if p.endswith('.png'): continue
    f=lambda r:Counter(l[1:] for l in r.stdout.splitlines() if l.startswith('+') and not l.startswith('+++'))
    want=f(g('diff',mb,'MERGE_HEAD','--',p)); have=f(g('diff','--cached',mb,'--',p)); ours=f(g('diff',mb,'HEAD','--',p))
    norm=lambda c:Counter({k.rstrip(','):v for k,v in c.items()})
    for w,n in ((want,'main'),(ours,'#926')):
        miss=[l for l in norm(w) if l.strip() and l not in norm(have)]
        if miss: print('  LOST from',n,p,len(miss),miss[0][:120]); bad=1
sys.exit(bad)
