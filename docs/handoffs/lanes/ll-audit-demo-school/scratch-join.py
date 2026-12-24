import subprocess as sp,re,os,tempfile,sys
git=lambda *a,**k: sp.run(['git',*a],capture_output=True,text=True,**k).stdout
def join(t,cl):
  env={**os.environ,'GIT_INDEX_FILE':tempfile.mktemp()};git('read-tree',t,env=env)
  for f in cl:
    s=git('show',f'{t}:{f}'); s=re.sub(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',lambda m:m[2],s,flags=re.S)
    h=git('hash-object','-w','--stdin',input=s).strip();git('update-index','--cacheinfo',f'100644,{h},{f}',env=env)
  return git('write-tree',env=env).strip()
cl=[l for l in open(sys.argv[1]).read().split('\n\n')[0].split('\n')[1:] if l]
for t in sys.argv[2:]: print(join(t,cl))
