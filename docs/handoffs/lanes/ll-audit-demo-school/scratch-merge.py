# python3 scratch-merge.py <main> <preview> <base>: a scratch merge of main into the preview, main's files first, for testing only. Prints the tree.
# <base>: the main whose content the preview holds. Resolves only the ledger records (main's rows, and every row the preview changed) and fixture.js.
import json,os,re,subprocess as sp,sys,tempfile
M,P,B=sys.argv[1:4]; git=lambda *a,**k: sp.run(['git',*a],capture_output=True,text=True,**k)
r=git('merge-tree','--write-tree','--name-only',f'--merge-base={B}',M,P).stdout.split('\n\n')[0].split('\n'); tree,clash=r[0],[x for x in r[1:] if x]
show=lambda c,f: git('show',f'{c}:{f}').stdout; env={**os.environ,'GIT_INDEX_FILE':tempfile.mktemp()}; git('read-tree',tree,env=env)
for f in clash:
  if f.endswith('.jsx.json') or f.endswith('.js.json') or f.endswith('.mjs.json'):
    rows=lambda c: {l.rstrip(',') for l in show(c,f).split('\n') if l.startswith('{')}
    m,p,b=rows(M),rows(P),rows(B); out=(m-(b-p))|(p-b); keys=[json.loads(x)['key'] for x in out]
    twice=[k for k in set(keys) if keys.count(k)>1]
    for k in twice: out={x for x in out if json.loads(x)['key']!=k or x in m}   # the same hunk worded twice: main's words
    s='[\n'+',\n'.join(sorted(out,key=lambda x:json.loads(x)['key']))+'\n]\n'; print(f"ledger {f.split('switch-ledger/')[1]}: main {len(m)}, preview's own {len(p-b)}, merged {len(out)}"+(f', worded twice {len(twice)}' if twice else ''))
  elif f.endswith('teacherWorkflow/fixture.js'):
    s=show(tree,f); n=0
    def both(x):
      global n; n+=1; a,c=x[1],x[2]   # a: main's, c: the preview's
      return c+a.replace("export const TEACHER_EMAIL = 'teacher@harness.example';\n",'') if 'TEACHER_EMAIL =' in a else c+a
    s=re.sub(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',both,s,flags=re.S); print('fixture.js: both sides kept in',n,'places')
  else: sys.exit('NOT RESOLVED: '+f)
  assert '<<<<<<<' not in s; h=git('hash-object','-w','--stdin',input=s).stdout.strip(); git('update-index','--cacheinfo',f'100644,{h},{f}',env=env)
print(git('write-tree',env=env).stdout.strip())
