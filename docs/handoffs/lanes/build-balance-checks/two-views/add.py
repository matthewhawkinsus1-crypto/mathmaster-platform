import json,os
f='/tmp/claude-0/s/915640444664/scratchpad/run/jobs.json'; d=[j for j in json.load(open(f)) if j['id']!='two-views']
d.append(dict(state='base',flow='own',job='two-views',tag='',id='two-views',steps=[
 dict(name='switch on and the sample',run='python3 /tmp/claude-0/s/915640444664/scratchpad/tv/prepare.py',env={},always=False),
 dict(name='Start the harness server',run='npx vite --config tests/browser/teacherWorkflow/vite.config.mjs >/tmp/th.log 2>&1 &\nfor i in $(seq 90); do curl -sf http://127.0.0.1:5188/tests/browser/teacherWorkflow/index.html >/dev/null && exit 0; sleep 1; done; exit 1',env={},always=False),
 dict(name='two views',run='node /tmp/claude-0/s/915640444664/scratchpad/tv/twoViews.mjs',env={'TV_OUT':'/tmp/claude-0/s/915640444664/scratchpad/tv/out'},always=False)]))
json.dump(d,open(f+'.n','w')); os.replace(f+'.n',f)
