import subprocess,shutil,re,sys,os
T='/tmp/claude-0/s/444967035864/scratchpad/tmX/'; W='tests/browser/teacherWorkflow/'
M=[
('a question whose key is wrong',W+'demoWork/courseTest.js',"worked: { s: 'm+n', p: 'm*n' }, right: 'n',","worked: { s: 'm+n', p: 'm*n' }, right: 'm',",'demoSchoolCourseTest'),
('a derived number is wrong',W+'demoWork/courseTest.js',"worked: { n: '5*k*k' }","worked: { n: '5*k*k+5' }",'demoSchoolCourseTest'),
('the Retest may record 80',W+'demoWork/courseTest.js',"maxRecordedGrade: 70","maxRecordedGrade: 80",'demoSchoolCourseTest'),
('every retest is still waiting',W+'demoWork/courseTest.js',"'retested', 'corrected', 'retested', 'correcting', 'sentIn'","'sentIn', 'corrected', 'sentIn', 'correcting', 'sentIn'",'demoSchoolCourseTest'),
('Corrections do not count as being there',W+'demoWork/build.mjs',"...courseTest.steps.filter((step) => step.courseTest.student).map((step) => dayWorked(step.courseTest.student, step.when)),","",'demoSchoolCourseTest'),
('the Test is not one thing at a time',W+'demoWork/build.mjs',"...courseTest.filter((step) => step.courseTest.student).map((step) => ({","...courseTest.filter(() => false).map((step) => ({",'demoSchoolOneAtATime demoSchoolCourseTest demoSchoolWork'),
('the Test calls are answered outside the preview',W+'previewFunctions.js',"window.__demoSchool && TEST_CALLABLES","TEST_CALLABLES",'demoSchoolCourseTest'),
('the bank keeps the Test questions after a call',W+'demoWork/courseTest.js',"finally { questions.forEach((_, id) => bank.delete(id)); }","finally { /* kept */ }",'demoSchoolCourseTest'),
('Oakley passes',W+'demoWork/courseTest.js',"VISITOR_MISSES = [1, 4, 6]","VISITOR_MISSES = [1]",'demoSchoolCourseTest'),
('the absent student sits it',W+'demoWork/courseTest.js',"filter(({ student }) => student.id !== absent)","filter(({ student }) => student.id !== 'x' + absent)",'demoSchoolCourseTest'),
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
