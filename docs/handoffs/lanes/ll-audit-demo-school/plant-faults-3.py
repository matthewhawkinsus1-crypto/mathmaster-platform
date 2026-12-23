import subprocess,shutil,re,sys,os
T='/tmp/claude-0/s/444967035864/scratchpad/tmX/'; W='tests/browser/teacherWorkflow/'
M=[
('a wrong working ends in another answer',W+'demoWork/workings.js',"'3x = 12', 'x = 9')","'3x = 12', 'x = 8')",'demoSchoolScratchpads'),
('a right working has a false middle line',W+'demoWork/workings.js',"'4x − 4 = 16', '4x = 20', 'x = 5'],","'4x − 4 = 16', '4x = 24', 'x = 5'],",'demoSchoolScratchpads'),
('the page is saved after the answer',W+'demoWork/build.mjs',"server.at(when - 4000);","server.at(when + 4000);",'demoSchoolScratchpads'),
('a right answer gets a slip\'s page',W+'demoWork/build.mjs',"answer: response.fields?.[0]?.value, right });","answer: response.fields?.[0]?.value, right: true });",'demoSchoolScratchpads'),
('every hand is the same hand',W+'demoWork/handwriting.js',"fraction(studentId, 'hand', what)","fraction('1', 'hand', what)",'demoSchoolScratchpads'),
('good news about the lowest student',W+'demoWork/people.js',"share(right) - share(left)","share(left) - share(right)",'demoSchoolPeople'),
('one tardy student is marked present',W+'demoWork/people.js',"late.includes(place) ? 'late'","late[0] === place ? 'late'",'demoSchoolPeople'),
('absent on a day of work',W+'demoWork/build.mjs',"worked.has(`${studentId} ${day}`)","false",'demoSchoolPeople'),
('a condition in a contact',W+'demoWork/people.js',"Talked through the lesson that is not finished.","Talked through the IEP.",'demoSchoolPeople'),
('dates always compare equal',W+'previewServer/node.js',"  if (left instanceof Date && left.getTime() !== right.getTime()) return false;\n","",'demoSchoolStandIns'),
('the page writer loses the date of a contact',W+'demoWork/pageRecords.mjs',"{ __ts: held().now() }","{ __ts: 0 }",'demoSchoolPeople'),
]
from concurrent.futures import ThreadPoolExecutor
def one(i):
    n,f,a,b,t=M[i]; d=T.rstrip('/')+f'_{i}'
    subprocess.run(['cp','-a',T,d]); p=d+'/'+f; s=open(p).read(); assert s.count(a)>=1,(n,s.count(a)); open(p,'w').write(s.replace(a,b,1))
    r=subprocess.run(['node','--test']+[f'tests/platform/{x}.test.mjs' for x in t.split()],cwd=d,capture_output=True,text=True)
    o=r.stdout+r.stderr; fails=re.findall(r'(?:not ok \d+ - |✖ )(.*)',o); subprocess.run(['rm','-rf',d])
    return f"{'RED     ' if r.returncode else 'SURVIVED'} {n} :: {fails[0][:110] if fails else ''}"
with ThreadPoolExecutor(2) as e:
    for r in e.map(one,range(len(M))): print(r,flush=True)
