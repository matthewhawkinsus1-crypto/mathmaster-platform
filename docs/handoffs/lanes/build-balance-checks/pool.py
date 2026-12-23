# one worker per state, so the three trees meet the same job under the same load; finished jobs are not run again
import json,os,subprocess,sys,threading,re
S='/tmp/claude-0/s/915640444664/scratchpad'
ids=[j['id'] for j in json.load(open(f'{S}/run/jobs.json')) if j['state']=='cut']
first=['student-runtime-3','student-runtime-4','pass3-student-screens','pass3-secure','radical','response-formats','opener-cover','browser-accessibility-ratchet','contrast-and-targets','accessibility-contrast-dark','keyboard-and-names','large-text','a11y-sweep','focus-not','keyboard-sweep','new-teacher-view','readability','forced-colours__','systems-subst','student-teacher','emulator-journeys','live-challenge','path-tool','question-family-cases-b','interactive','work-view-browser-matrix','student-runtime-browser','math-tools-lab','forced-colours-lab','work-view-stage']
ids.sort(key=lambda i:next((n for n,f in enumerate(first) if f in i),99))
if os.environ.get('PHASE'):
  later=set(json.load(open(f'{S}/run/teacher-ids.json'))); ids=[i for i in ids if (i in later)==(os.environ['PHASE']=='B')]
def work(st):
  for i in ids:
    if os.path.exists(f'{S}/run/out/{st}/{i}/result.json'): continue
    subprocess.run(['bash',f'{S}/run/job.sh',st,i],stdout=open(f'{S}/run/pool.log','a'),stderr=subprocess.STDOUT)
ts=[threading.Thread(target=work,args=(s,)) for s in sys.argv[1:]]
[t.start() for t in ts];[t.join() for t in ts]
