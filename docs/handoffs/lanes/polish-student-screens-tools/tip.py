# tip.py MAIN name... : each patch on MAIN, stacked in order; when only ledger records (or 3-way code) clash, cut again
import subprocess,json,sys,os,re,hashlib,glob
S='/tmp/claude-0/s/271020131382/scratchpad';T=S+'/alone';M=sys.argv[1];O=f'{S}/out/'+os.environ.get('TIPDIR',f'tip-{M[:8]}');os.makedirs(O,exist_ok=True)
run=lambda c,i=None:subprocess.run(c,cwd=T,input=i,capture_output=True,shell=isinstance(c,str))
def g(*a):
    r=run(['git','-c','core.hooksPath=/dev/null',*a]);assert r.returncode==0,(a,r.stderr.decode()[:600]);return r.stdout.decode()
L='docs/plans/switch-ledger/src/'
sha=lambda p:hashlib.sha256(open(p,'rb').read()).hexdigest()
def find(n):
    for d in(O,f'{S}/out/port-09499427',f'{S}/out/set4N',f'{S}/out/df5',f'{S}/out/setN'):
        if os.path.exists(f'{d}/{n}.patch'):return f'{d}/{n}.patch'
    if n.startswith('ROW-416'):return f'{S}/out/{n}.patch'
def rowsof(p):
    out={};f=None
    for l in open(p):
        m=re.match(r'\+\+\+ b/(.*)',l)
        if m:f=m[1]
        if f and f.startswith(L) and l.startswith('+{'):
            r=json.loads(l[1:].rstrip().rstrip(','));out.setdefault(f,{})[r['key']]=r
        if f and f.startswith(L) and l.startswith('-{'):
            r=json.loads(l[1:].rstrip().rstrip(','));out.setdefault('-'+f,{})[r['key']]=r
    return out
def ledger(b,n):
    r=run(['node','scripts/switch-ledger.mjs','--base',b]);o=run('node --test tests/platform/switchLedger.test.mjs | grep -E "^# (pass|fail)" | tr "\\n" " "').stdout.decode()
    return f"ledger {r.returncode} order {o}",r.stdout.decode()+r.stderr.decode()
def ours(x):return re.sub(r'<<<<<<< ours\n(.*?)=======\n.*?>>>>>>> theirs\n',r'\1',x,flags=re.S)
def both(x):return re.sub(r'<<<<<<< ours\n(.*?)=======\n(.*?)>>>>>>> theirs\n',r'\1\2',x,flags=re.S)
def one(x,a,b):
    assert x.count(a)==1,(x.count(a),a);return x.replace(a,b)
def resolve(n):
    # started from main's own file; only the patch's own change is put on top
    e={}
    if n.startswith('ROW-109'):e={'src/components/liveChallenge/LiveChallengeStudent.jsx':lambda x:one(ours(x),"result.isCorrect ? 'Correct!' : `${Number(result.scorePercent) || 0}% credit`;","result.isCorrect ? 'Correct!' : recapRoundResult({ ...result, answered: true }).text;")}
    if n.startswith('ROW-368'):e={'tests/browser/showTheStep.mjs':both}
    if n.startswith('ROW-23'):e={'src/platform/interaction/closedQuestionEnter.js':lambda x:one(ours(x),"  '.mathmaster-section-completion-continue',\n",''),'tests/platform/submitAndFinish.test.mjs':lambda x:one(ours(x),"['mathmaster-bar-continue', 'mathmaster-section-completion-continue', 'mathmaster-go-back-question']","['mathmaster-bar-continue', 'mathmaster-go-back-question']")}
    if n.startswith('ROW-212'):
        us=lambda x:re.sub(r'<<<<<<< ours\n(.*?)=======\n.*?>>>>>>> theirs\n',lambda m:m[1].replace('practis','practic'),x,flags=re.S)
        e={f'src/components/student/{q}.jsx':us for q in('MyMathPathDashboard','MyMathPathTopicBrowser','StudentLearningPath','WeeklyPathGoalPanel')};e['src/platform/path/weeklyPathChoice.js']=us
    un=g('diff','--name-only','--diff-filter=U').split()
    if not un or set(un)-set(e):return False
    for f in un:
        x=e[f](open(T+'/'+f).read());assert '<<<<' not in x and '>>>>' not in x;open(T+'/'+f,'w').write(x)
    g('add','-A','--',*un);return True
g('reset','-q','--hard');g('checkout','-q','-f','--detach',M)
for n in sys.argv[2:]:
    p=find(n);b=g('rev-parse','HEAD').strip()
    if run(['git','apply','--index',p]).returncode==0:how='SAME '+sha(p);g('commit','-q','-m','local '+n)
    else:
        r=run(['git','apply','--index',f'--exclude={L}*',p]);how='ledger only'
        if r.returncode:
            g('reset','-q','--hard');r=run(['git','apply','--index','--3way',f'--exclude={L}*',p]);how='3-way'
            if r.returncode:
                if not resolve(n):print(n,'CLASH',r.stderr.decode());sys.exit(1)
                how='HAND-JOINED'
        R=rowsof(p)
        for f in[x for x in R if x[0]!='-']:
            cur=json.load(open(T+'/'+f)) if os.path.exists(T+'/'+f) else [];ks={x['key'] for x in cur}
            old=R.get('-'+f,{})
            for k,v in R[f].items():
                if k not in ks and k not in old:cur.append(v)
            gone=set(old)-set(R[f]);
            if gone:print('NOTE records taken out',n,f,gone)
            cur=sorted([x for x in cur if x['key'] not in gone],key=lambda x:x['key']);os.makedirs(os.path.dirname(T+'/'+f),exist_ok=True)
            open(T+'/'+f,'w').write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in cur)+'\n]\n');g('add',f)
        subj=re.search(r'^Subject: (?:\[PATCH[^\]]*\] )?((?:.|\n )*)',open(p).read(),re.M).group(1).split('\n\n')[0].replace('\n','')
        g('commit','-q','-m',f"{subj}\n\nCut again on main {M[:12]}; its ledger records joined with main's.\n\nClaude-Session: https://claude.ai/code/session_01L3q7PNrjX5RPPPVm3uWqWv")
        if True:
            _,x=ledger(M,n);G=re.findall(r'^GONE: (\S+) (\S+) \[(\w+)\]',x,re.M);N=re.findall(r'^NO BOX: (\S+) (\S+) \[(\w+)\]',x,re.M)
            if G or N:
                for fl in {q[0] for q in G+N}:
                    lf=T+'/'+L+fl[4:]+'.json';cur=json.load(open(lf));gk={q[2] for q in G if q[0]==fl};old=[q for q in cur if q['key'] in gk];whats={(q['box'],q['what']) for q in old}
                    mine=[q for q in rowsof(p).get(L+fl[4:]+'.json',{}).values()];whats|=set() if whats else {(q['box'],q['what']) for q in mine};assert whats,(fl,'no text')
                    bx=sorted(whats)[0][0];w='; '.join(sorted({q[1] for q in whats}));cur=[q for q in cur if q['key'] not in gk]+[{'key':k,'at':at,'box':bx,'what':w} for ff,at,k in N if ff==fl];cur.sort(key=lambda q:q['key'])
                    open(lf,'w').write('[\n'+',\n'.join(json.dumps(q,ensure_ascii=False,separators=(',',':')) for q in cur)+'\n]\n');g('add',lf);how+=f' record moved {[k for _,_,k in N]}'
                g('commit','-q','--amend','--no-edit')
        out=f'{O}/{n}.patch';open(out,'w').write(g('format-patch','-1','--stdout'));how+=' NEW '+sha(out)
    l,txt=ledger(M,n);t=[x for x in g('diff','--name-only','--diff-filter=d',b,'HEAD','--','tests/platform/*.test.mjs').split() if os.path.isfile(T+'/'+x)];o='no own test'
    if t:o='own '+run('bash '+S+'/w/safetest.sh '+' '.join(t)+' | grep -E "^# (pass|fail)" | tr "\\n" " "').stdout.decode()
    print(n,how,'tree',g('rev-parse','HEAD^{tree}').strip()[:12],l,o,flush=True)
    if 'ledger 0' not in l:print(txt[-1800:]);
open(O+'/last','w').write(g('rev-parse','HEAD').strip());print('END',g('rev-parse','HEAD^{tree}').strip())
