import subprocess as sp, re, hashlib, os
S='/tmp/claude-0/s/650142307006/scratchpad'; R='/home/user/mathmaster-platform/slice-patches'
g=lambda *a: sp.run(['git','-C',S+'/y1',*a],capture_output=True).stdout
names=open(S+'/order').read().split(); n=len(names)
os.makedirs(R+'/after-set-a',exist_ok=True)
def lines(t):
    f=None;o=[]
    for l in t.decode('utf8','replace').split('\n'):
        if l.startswith('diff --git'): f=l.split(' b/')[-1]
        elif l[:1] in '+-' and not l.startswith(('+++','---')) and f and 'switch-ledger/' not in f and f!='docs/commercial/data-map.md': o.append((f,l))
    return sorted(o)
T=re.compile(r"""^([+-])\s*(?:test|it)(?:\.\w+)?\(\s*(['"`])(.*?)\2""",re.M)
for i,p in enumerate(names):
    c=f'HEAD~{n-1-i}'; assert g('log','-1','--format=%s',c).decode().strip()==p
    old=next(f for f in (f'{R}/{p}.patch',f'{R}/test-questions-apart/{p}.patch') if os.path.exists(f)); o=open(old,'rb').read()
    new=g('diff','--binary',c+'^',c)
    t=new.decode('utf8','replace'); rem={m[2] for m in T.findall(t) if m[0]=='-'}; add={m[2] for m in T.findall(t) if m[0]=='+'}
    a,b=lines(o),lines(new)
    clean=sp.run(['git','-C',S+'/y1','diff','--quiet',c+'^',c]).returncode
    w=''
    if p in ('TEST-QUESTIONS-APART-2','TEST-QUESTIONS-APART-3','TEST-QUESTIONS-APART-4','PROVIDER-MOVE','LESSON-LINKS'):
        open(f'{R}/after-set-a/{p}.patch','wb').write(new); w='RECUT '+hashlib.sha256(new).hexdigest()[:12]
    else: w='same '+hashlib.sha256(o).hexdigest()[:12]
    print(f"{p:24} {w} tree {g('rev-parse','--short=12',c+'^{tree}').decode().strip()} tests -{len(rem-add)} +{len(add-rem)} code+tests+notes {'same' if a==b else 'DIFFER'}")
    if a!=b:
        for x in [('old',y) for y in a if y not in b][:6]+[('new',y) for y in b if y not in a][:6]: print('   ',x[0],x[1][0],x[1][1][:150])
    for r in sorted(rem-add): print('    removed test:',r[:140])
