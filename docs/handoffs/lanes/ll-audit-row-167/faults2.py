import subprocess,os
S='/tmp/claude-0/s/428119686487/scratchpad'; p=S+'/qb/src/components/teacher/ClassScheduleSettings.jsx'; o=open(p).read()
F=[('table keeps its 560','.bell-periods table { min-width: 0 !important; }\n',''),
('time box may shrink','.bell-periods td { flex: 1 1 40%;','.bell-periods td { flex: 1 1 40%; max-width: 40%; min-width: 0; overflow: hidden;'),
('small check box',"width: 44px !important; height: 44px !important; }","}"),
('cards also at 768','767.98px','768px'),
('Start and End swapped','data-label="Start"','data-label="End"'),
('cells lose role','<td role="cell" data-label="End"','<td data-label="End"'),
('headings display none','position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;','display: none;'),
('inset ring taken out',' outline-offset: -3px !important;','')]
try:
  for n,a,b in F:
    assert a in o,n; open(p,'w').write(o.replace(a,b,1))
    t=subprocess.run(['node','--test','tests/platform/bellSchedulePhone.test.mjs'],cwd=S+'/qb',capture_output=True).returncode
    d=subprocess.run(['timeout','60','bash',os.environ['RIG']+'/in.sh','node','tests/browser/teacherWorkflow/bellSchedulePhone.mjs'],cwd=S+'/qb',capture_output=True,env=dict(os.environ,SETTINGS='phone-390,phone-360-text-200,wide-768',PLAYWRIGHT_MODULE=os.environ['RIG']+'/engine.mjs',TEACHER_HARNESS_ORIGIN='http://127.0.0.1:5190')).returncode
    print(n,'=> platform','RED' if t else 'green',', browser','RED' if d else 'green',flush=True)
finally: open(p,'w').write(o)
