import json,os,subprocess,time
S=os.environ['S'];state=os.environ['state'];jid=os.environ['id'];out=os.environ['out']
src='base' if state=='base' else 'cut'
job=[j for j in json.load(open(f'{S}/run/jobs.json')) if j['state']==src and j['id']==jid][0]
bad=False;rows=[]
fonts=f'{S}/{state}/tests/browser/support/ciFonts.conf'
drawn=[subprocess.run(['fc-match','-f','%{family[0]}',f],env={**os.environ,'FONTCONFIG_FILE':fonts},capture_output=True,text=True).stdout for f in('system-ui','sans-serif')]
open(f'{out}/fonts.txt','w').write(f'{fonts} {drawn}\n')
if drawn!=['DejaVu Sans','DejaVu Sans']: raise SystemExit("REFUSED: not CI's fonts: no step was run")
only=os.environ.get('ONLY')
asked=subprocess.run(['node',f'{S}/run/fonts.mjs',f'{out}/fonts.txt'],cwd=f'{S}/{state}',env={**os.environ,'FONTCONFIG_FILE':fonts,'PLAYWRIGHT_MODULE':f'{S}/rig/engine.mjs','CHROMIUM_PATH':'/opt/pw-browsers/chromium','REQUEST_LOG':f'{out}/requests.jsonl'})
if asked.returncode: raise SystemExit("REFUSED: the browser does not draw in CI's fonts: no step was run")
for n,s in enumerate(job['steps']):
  if bad and not s['always'] and not os.environ.get('KEEP_GOING'): rows.append([n,s['name'],'not run (an earlier step failed)',0]);continue
  if only and 'erver' not in s['name'] and 'arness' not in s['name'] and only not in s['name']: continue
  env={**os.environ,'GITHUB_ACTIONS':'','CI':'true',**s['env'],'FONTCONFIG_FILE':fonts,'PLAYWRIGHT_MODULE':f'{S}/rig/engine.mjs','CHROMIUM_PATH':'/opt/pw-browsers/chromium','REQUEST_LOG':f'{out}/requests.jsonl','ENGINE_NOTES':f'{out}/notes.txt'}
  env.pop('GITHUB_ACTIONS')
  run=s['run'].replace('PLAYWRIGHT_MODULE=playwright','PLAYWRIGHT_MODULE='+env['PLAYWRIGHT_MODULE'])
  t=time.time()
  with open(f'{out}/{n:02d}.log','w') as f:
    try: rc=subprocess.run(['bash','-eo','pipefail','-c',run],cwd=f'{S}/{state}',env=env,stdout=f,stderr=f,stdin=subprocess.DEVNULL,timeout=2400).returncode
    except subprocess.TimeoutExpired: rc='timeout'
  rows.append([n,s['name'],rc,round(time.time()-t)])
  if rc!=0: bad=True
  json.dump(rows,open(f'{out}/partial.json','w'))
json.dump(rows,open(f'{out}/result.json','w'))
