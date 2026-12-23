import json,glob,os
S='/tmp/claude-0/s/915640444664/scratchpad/run/out';r={}
for st in('base','cut','on'):
  for f in glob.glob(f'{S}/{st}/*/result.json'):
    i=f.split('/')[-2]
    for n,name,rc,t in json.load(open(f)): r.setdefault((i,n,name),{})[st]=(rc,t)
done={st:len(glob.glob(f'{S}/{st}/*/result.json')) for st in('base','cut','on')}
print(done)
for k,v in sorted(r.items()):
  if any(x[0]!=0 for x in v.values()): print('RED',k,v)
