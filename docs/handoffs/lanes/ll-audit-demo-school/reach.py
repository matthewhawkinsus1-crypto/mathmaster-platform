import re,os,sys,subprocess as sp,collections
T='/tmp/claude-0/s/444967035864/scratchpad/nP'; os.chdir(T)
ch=set(x for x in sp.run(['git','-C','/home/user/mathmaster-platform','diff','--name-only','93711aa2e37c','a6f45dbcc82e'],capture_output=True,text=True).stdout.split() if x.startswith(('src/','functions/','tests/browser')))
jobs=collections.OrderedDict();j=None
for l in open('/tmp/claude-0/s/444967035864/scratchpad/listP'):
    m=re.match(r'run +(\S+)',l)
    if m: j=m[1];jobs[j]=[];continue
    if re.match(r'skip ',l): j=None
    if j: jobs[j]+=re.findall(r'(?:tests|scripts)/[\w./-]+\.mjs',l)
mine=re.compile(r'^(accessibility-|student-teacher-journeys|theme-|work-view-browser-matrix)')
memo={}
def refs(f):
    if f in memo: return memo[f]
    try:s=open(f,errors='ignore').read()
    except Exception: memo[f]=set();return memo[f]
    s=re.sub(r'(?m)^\s*(//|\*|/\*).*$','',s)
    out=set();d=os.path.dirname(f);qs=re.findall(r"""(?:from|import|import\(|require\(|new URL\()\s*["'`]([^"'`$\n]+)""",s)
    if f.endswith('.html'): qs+=re.findall(r'src="([^"]+)"',s)
    if f.startswith('tests/browser'):
        qs+=['/'+x for x in re.findall(r'(tests/browser/[\w./-]+)',s)]
        qs+=['./'+x for x in re.findall(r"""["'`/]([\w-]+(?:/[\w-]+)*\.(?:html|jsx))""",s)]
    for q in qs:
        q=q.split('?')[0]
        b=q[1:] if q.startswith('/') else os.path.normpath(os.path.join(d,q)) if q.startswith('.') else None
        if not b: continue
        for e in ('','.js','.jsx','.mjs','/index.js','/index.jsx','/index.html'):
            if os.path.isfile(b+e): out.add(b+e);break
    memo[f]=out;return out

import glob
def clos(st):
    seen=set(st);st=list(st);par={}
    while st:
        f=st.pop()
        if 'node_modules' in f: continue
        for r in refs(f):
            if r not in seen: seen.add(r);par[r]=f;st.append(r)
    return seen
for f in ['graphFeatureRushStudent.html','graphFeatureRushTeacher.html','testCycleLifecycleQa.html','systemsRushScreens.html']:
    x=clos(['tests/browser/'+f]);print(f,len(x),sorted(x&ch))
for f in ['testCycleLifecycleQa.mjs','liveChallengeShellQa.mjs','lineGraphGame.mjs']:
    t=open('tests/browser/'+f).read(); m=sorted(set(re.findall(r'functions/[\w./-]+js',t))); x=clos(m); print(f,m[:4],len(x),sorted(x&ch))
# every driver whose comment-stripping could have eaten code: again, with no stripping of comments

memo.clear()
for n,ds in jobs.items():
    if mine.match(n): continue
    x=clos(ds); h=x&ch
    print(n,len(x),sorted(os.path.basename(k) for k in h)[:3],'APP' if 'src/App.jsx' in x else '')
