import subprocess,shutil,re,sys,os
T='/tmp/claude-0/s/444967035864/scratchpad/tm/'; W='tests/browser/teacherWorkflow/'
M=[
('a third violation, dress code',W+'demoWork/classroom.js',"{ place: 21, minutes: 4 }]","{ place: 21, minutes: 4 }, { place: 3, minutes: 5 }]",'demoSchoolClassroom'),
('Period 1 is the one in session',W+'demoWork/classroom.js',"'Period 3': ['10:15', '11:10'], 'Period 1': ['11:15', '12:10']","'Period 1': ['10:15', '11:10'], 'Period 3': ['11:15', '12:10']",'demoSchoolClassroom'),
('Warm-Up not open before the bell',W+'demoWork/classroom.js',"minutesBeforeStart: 20","minutesBeforeStart: 7",'demoSchoolClassroom'),
('Oakley has already worked today',W+'demoWork/plan.js',"[DEVON, YAEL, OAKLEY]","[DEVON, YAEL]",'demoSchoolWork'),
('half the class absent from the live room',W+'demoWork/plan.js',"place % 9 === 8","place % 2 === 0",'demoSchoolClassroom'),
('late students answer before they arrive',W+'demoWork/classroom.js',"now - (45 - minutes)","now - (45 - minutes * 5)",'demoSchoolClassroom'),
('a condition in the note',W+'fixture.js',"sourceNote: PREVIEW_SCHOOL ? ''","sourceNote: PREVIEW_SCHOOL ? 'Has ADHD.'",'demoSchoolClassroom'),
('Setup says Standard',W+'demoWork/classroom.js',"courseLevel: 'honors' },","courseLevel: 'standard' },",'demoSchoolClassroom'),
('goals do not wait for the other tabs',W+'previewFunctions.js',"await harnessStore.settleTabs(); // a goal","// a goal",'demoSchoolGoals'),
]
from concurrent.futures import ThreadPoolExecutor
def one(i):
    n,f,a,b,t=M[i]; d=T.rstrip('/')+f'_{i}'
    subprocess.run(['cp','-a',T,d]); p=d+'/'+f; s=open(p).read(); assert s.count(a)>=1,(n,s.count(a)); open(p,'w').write(s.replace(a,b,1))
    r=subprocess.run(['node','--test']+[f'tests/platform/{x}.test.mjs' for x in t.split()],cwd=d,capture_output=True,text=True)
    o=r.stdout+r.stderr; fails=re.findall(r'(?:not ok \d+ - |✖ )(.*)',o); subprocess.run(['rm','-rf',d])
    return f"{'RED     ' if r.returncode else 'SURVIVED'} {n} :: {fails[0][:110] if fails else ''}"
with ThreadPoolExecutor(4) as e:
    for r in e.map(one,range(len(M))): print(r,flush=True)
