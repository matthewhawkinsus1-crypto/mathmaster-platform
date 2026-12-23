import subprocess,sys,json
tree,spec=sys.argv[1],json.load(open(sys.argv[2])); tests=spec['tests']
def run():
    r=subprocess.run(['node','--test','--test-reporter=tap',*tests],cwd=tree,capture_output=True,text=True,timeout=110); return r.returncode,[l[7:] for l in r.stdout.splitlines() if l.startswith('not ok')]
rc,_=run(); print('control exit',rc); assert rc==0
miss=0
for m in spec['mutations']:
    p=f"{tree}/{m['file']}"; s=open(p).read(); assert s.count(m['a'])==1,(m['name'],s.count(m['a']))
    open(p,'w').write(s.replace(m['a'],m['b']))
    try: rc,red=run()
    finally: open(p,'w').write(s)
    miss+=rc==0; print('RED ' if rc else 'MISSED',m['name'],'|',red[0][:80] if red else '')
rc,_=run(); print('control again exit',rc,'| mutations',len(spec['mutations']),'missed',miss)
