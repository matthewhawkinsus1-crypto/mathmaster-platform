# one worker per state, so the three trees meet the same job under the same load; finished jobs are not run again
import json,os,subprocess,sys,threading,re
S='/tmp/claude-0/s/915640444664/scratchpad'
ids=[j['id'] for j in json.load(open(f'{S}/run/jobs.json')) if j['state']=='cut']
first=['interactive-capability','math-tools-lab','forced-colours-lab','work-view-stage','work-view-browser','student-runtime-browser-gates','forced-colours','systems-subst','path-tool','question-family-cases-b','every-question','question-editor','replays','emulator-journeys','interactive-release']
ids.sort(key=lambda i:next((n for n,f in enumerate(first) if f in i),99))
def work(st):
  for i in ids:
    if os.path.exists(f'{S}/run/out/{st}/{i}/result.json'): continue
    subprocess.run(['bash',f'{S}/run/job.sh',st,i],stdout=open(f'{S}/run/pool.log','a'),stderr=subprocess.STDOUT)
ts=[threading.Thread(target=work,args=(s,)) for s in sys.argv[1:]]
[t.start() for t in ts];[t.join() for t in ts]
