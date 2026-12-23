# Which browser jobs open the step solver, multi-relation algebra or linear intercepts, or mark a step through a server.
# Follows each driver's own files (helpers, pages, page scripts under tests/browser and scripts/), ignoring case. In doubt: moved.
import json,os,re,glob
S='/tmp/claude-0/s/915640444664/scratchpad';T=S+'/base'
scripts=json.load(open(T+'/package.json'))['scripts']
WORDS=re.compile(r'step[\s_-]?algebra|stepbystep|multi[\s_-]?relation|linear[\s_-]?intercept|radical|equationWorkspacePlanner|stepAlgebraDriver|question[\s_-]?famil|MATH_TOOLS_LAB|mathToolsLab|registeredTool|TOOL_CATALOG|WORK_VIEW_|toolRegistry',re.I)
SERVER=re.compile(r'fakeServer|fakeFunctions|emulators:exec|FIRESTORE_EMULATOR|serverGrading|gradeServerResponse|ingestStudentSubmissions|gradingFunctions|testCycleFunctions',re.I)
cache={}
texts={}
def read(f):
  if f not in texts: texts[f]=open(f,errors='ignore').read()[:400000]
  return texts[f]
hits={}
def hit(f):
  if f not in hits: hits[f]=[x[0] for x in(WORDS.search(read(f)),SERVER.search(read(f))) if x]
  return hits[f]
def files(start):
  seen=set();q=[start]
  while q:
    f=os.path.normpath(q.pop())
    if f in seen or not os.path.isfile(f) or not re.search(r'\.(mjs|cjs|js|jsx|html)$',f): continue
    seen.add(f);d=os.path.dirname(f)
    if f in cache: q+=cache[f]; continue
    n=len(q);t=read(f)
    for m in re.findall(r'''(?:from\s*|import\s*\(?\s*|src=)["'`]([^"'`]+)["'`]''',t):
      p=os.path.join(T,m.lstrip('/')) if m.startswith('/') else os.path.join(d,m)
      for c in(p,p+'.js',p+'.jsx',p+'.mjs'):
        if os.path.isfile(c) and '/tests/' in c or os.path.isfile(c) and '/scripts/' in c: q.append(c)
    for m in re.findall(r'(?<![\w/.-])([\w/.-]{1,120}\.(?:html|mjs))\b',t):
      for c in(os.path.join(d,m),os.path.join(T,'tests/browser',os.path.basename(m)),os.path.join(T,m)):
        if os.path.isfile(c) and '/tests/browser' in c: q.append(c)
    cache[f]=q[n:]
  return seen
out={}
for j in json.load(open(S+'/run/jobs.json')):
  if j['state']!='cut': continue
  why={}
  for s in j['steps']:
    r=re.sub(r'npm run ([\w:-]+)',lambda m:scripts.get(m[1],m[0]),s['run'])
    if WORDS.search(s['name']+' '+r): why.setdefault('the step itself',set()).add(WORDS.search(s['name']+' '+r)[0])
    if SERVER.search(r): why.setdefault('the step itself',set()).add(SERVER.search(r)[0])
    for m in re.findall(r'((?:tests|scripts)/[\w/.-]+\.(?:mjs|html))',r):
      for f in files(os.path.join(T,m)):
        for x in hit(f): why.setdefault(os.path.relpath(f,T),set()).add(x)
  out[j['id']]={k:sorted(v) for k,v in why.items()}
json.dump(out,open(S+'/run/sorted.json','w'),indent=1)
stand=[k for k,v in out.items() if not v];print('stand (nothing found):',len(stand));[print('  ',k) for k in stand];print('move:',len(out)-len(stand))
