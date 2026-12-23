import subprocess,sys,threading,queue,os
S='/tmp/claude-0/s/428119686487/scratchpad'; F='src/components/teacher/TeacherActionCenter.jsx'
faults=[
('no min-width reset','.ac-rows table { min-width: 0; }\n',''),
('words may not break',' overflow-wrap: anywhere;',''),
('cards stop at 480','767.98px','480px'),
('cards also at 768','767.98px','768px'),
('buttons 40 high','min-height: 44px','min-height: 40px'),
('buttons not full width',' width: 100%; min-height',' min-height'),
('second button keeps its side margin','margin: 6px 0 0 !important','margin-top: 6px'),
('headings display none','position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;','display: none;'),
('cards in print too','@media screen and','@media'),
('date and status labels swapped','data-label="Date / due"','data-label="Status"'),
('list loses its class',' className="ac-rows"',''),
('cells lose their role','<td role="cell" data-label="Status"','<td data-label="Status"'),
('labels not drawn',"content: attr(data-label) ': '; content: attr(data-label) ': ' / '';","content: none;"),
('reason cell clipped','.ac-rows td { padding','.ac-rows td { max-height: 40px; overflow: hidden; padding'),
('list not positioned (hidden headings escape it)','.ac-rows { position: relative; }\n',''),
]
q=queue.Queue(); [q.put(f) for f in faults]; out={}
def work(tree,port):
  p=f'{S}/{tree}/{F}'; orig=open(p).read()
  while True:
    try: n,a,b=q.get_nowait()
    except queue.Empty: break
    if a not in orig: out[n]='NOT PLANTED'; continue
    open(p,'w').write(orig.replace(a,b,1))
    try:
      t=subprocess.run(['node','--test','tests/platform/actionCenterPhoneRows.test.mjs'],cwd=f'{S}/{tree}',capture_output=True).returncode
      e=dict(os.environ,SETTINGS='phone-390,phone-360-text-200,wide-768',PLAYWRIGHT_MODULE=os.environ['RIG']+'/engine.mjs',TEACHER_HARNESS_ORIGIN=f'http://127.0.0.1:{port}')
      d=subprocess.run(['timeout','90','bash',os.environ['RIG']+'/in.sh','node','tests/browser/teacherWorkflow/actionCenterPhoneRows.mjs'],cwd=f'{S}/{tree}',env=e,capture_output=True,text=True)
      rules=sorted({l.split(']')[1].split(':')[0].strip() for l in d.stdout.splitlines() if l.strip().startswith('[')})
      out[n]=f"platform {'RED' if t else 'green'}, browser {'RED '+','.join(rules) if d.returncode else 'green'}"
    finally: open(p,'w').write(orig)
T=[threading.Thread(target=work,args=x) for x in (('ps',5188),('pm',5189),('ap',5190))]
[t.start() for t in T];[t.join() for t in T]
for f in faults: print(f[0],'=>',out.get(f[0]))
