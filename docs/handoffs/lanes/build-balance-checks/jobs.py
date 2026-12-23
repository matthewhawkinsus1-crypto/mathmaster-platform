import yaml,json,re,os,sys
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W=['accessibility-certification','interactive-capability-certification','live-challenge-option-b','student-pass3-emulator-journeys','student-runtime-browser-gates','student-teacher-journeys','systems-substitution-browser','theme-certification','work-view-browser-matrix','work-view-stage-4-certification','path-tool-browser-contract','question-family-cases-browser']
out=[]
for state in ['base','cut']:
 for w in W:
  d=yaml.safe_load(open(f'{S}/{state}/.github/workflows/{w}.yml'))
  for j,v in d['jobs'].items():
    if 'nightly' in j or j in('changes','accessibility-gate') : continue
    m=(v.get('strategy')or{}).get('matrix')or{}
    combos=[{}]
    for k,vals in m.items():
      if isinstance(vals,str): vals=['capabilities'] if 'capabilities' in vals else [vals]
      combos=[{**c,k:x} for c in combos for x in vals]
    for c in combos:
      steps=[]
      for s in v.get('steps',[]):
        r=s.get('run'); cond=str(s.get('if',''))
        if not r or 'schedule' in cond: continue
        if re.search(r'npm --prefix functions ci|setup:emulators|playwright install|^git diff|GITHUB_',r) and 'emulators:exec' not in r: 
          if 'node ' not in r: continue
        if 'chromebook' in cond and c.get('device')!='chromebook': continue
        def sub(t):
          t=str(t)
          def f(mm):
            e=mm[1].strip()
            if e.startswith('matrix.'):
              x=c
              for p in e[7:].split('.'): x=x[p]
              return str(x)
            if 'inputs.tier' in e: return 'merge'
            return ''
          return re.sub(r'\$\{\{(.*?)\}\}',f,t)
        env={k:sub(x) for part in(d.get('env'),v.get('env'),s.get('env')) for k,x in(part or{}).items()}
        steps.append(dict(name=s.get('name') or r.strip().split('\n')[0][:80],run=sub(r),env=env,always='cancelled' in cond or 'always' in cond))
      if not any(re.search(r'node |npm run|npx',s['run']) for s in steps): continue
      tag='-'.join(str(x['name'] if isinstance(x,dict) else x) for x in c.values())
      out.append(dict(state=state,flow=w,job=j,tag=tag,id=f'{w}__{j}'+(f'__{tag}' if tag else ''),steps=steps))
json.dump(out,open(f'{S}/run/jobs.json','w'),indent=1)
from collections import Counter
print(Counter(x['state'] for x in out),sum(len(x['steps']) for x in out if x['state']=='base'))
b={x['id']:x for x in out if x['state']=='base'};
for x in out:
  if x['state']=='cut':
    y=b.get(x['id'])
    if not y or [s['run'] for s in y['steps']]!=[s['run'] for s in x['steps']]: print('differs',x['id'],[s['name'] for s in x['steps'] if not y or s['run'] not in [t['run'] for t in y['steps']]])
