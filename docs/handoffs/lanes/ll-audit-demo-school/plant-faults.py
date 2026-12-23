import subprocess,shutil,re,sys,os
T='/tmp/claude-0/s/444967035864/scratchpad/tm/'; W='tests/browser/teacherWorkflow/'
M=[
('dress code in place of a tardy',W+'demoWork/classroom.js',"type: 'tardy'","type: index ? 'dressCode' : 'tardy'",'demoSchoolClassroom'),
('Kai Price keeps the older supports',W+'demoWork/classroom.js',"profile: {} }; });","profile: school[path].profile }; });",'demoSchoolClassroom'),
('Period 3 starts while Period 1 is on',W+'demoWork/classroom.js',"['11:55', '12:45']","['11:40', '12:45']",'demoSchoolClassroom'),
('a second TEAMS class',W+'demoWork/classroom.js',"export const teacherSteps = ({ now, studentsOf }) => [","export const teacherSteps = ({ now, studentsOf }) => [\n  { when: now - 25 * 3600_000, file: 'gradingFunctions.js', name: 'setTeamsSyncSections', data: { classId: DEMO_ALGEBRA1_CLASS, sections: [{ sectionRef: '11/1', label: 'x' }] } },",'demoSchoolClassroom'),
('service minutes left in the plan',W+'demoWork/classroom.js',"serviceExpectations: [] });","serviceExpectations: kept.serviceExpectations });",'demoSchoolClassroom'),
('a condition named: Dyslexia plan',W+'fixture.js',"`Support plan, ${amended ? 'amended' : 'yearly review'}`","`Dyslexia plan, ${amended ? 'amended' : 'yearly review'}`",'demoSchoolClassroom demoSchoolSupportWords'),
('a condition named in the note',W+'fixture.js',"sourceNote: PREVIEW_SCHOOL ? ''","sourceNote: PREVIEW_SCHOOL ? 'Has ADHD.'",'demoSchoolClassroom demoSchoolSupportWords'),
('the video school gets the preview words',W+'demoSchool.js',"DEMO_SCHOOL && params.get('states') === '1'","DEMO_SCHOOL",'demoSchoolSupportWords'),
('the next day keeps the old school',W+'demoWork/pageClock.js',"since > 12 * 3600000","since > 48 * 3600000",'demoSchoolClock'),
('the visitor\'s own zone',W+'demoWork/pageClock.js',"wall - offsetAt(wall - offsetAt(wall))","wall - offsetAt(wall) + 3600000",'demoSchoolClock'),
('Period 5 stays Standard',W+'demoWork/build.mjs',"courseLevel: 'honors'","courseLevel: 'standard'",'demoSchoolWork'),
('any teacher may read goals',W+'previewServer/goals.js',"?.teacherOfRecord !== teacherEmail","?.teacherOfRecord === 'nobody'",'demoSchoolGoals'),
('the made-up district stays',W+'demoWork/build.mjs',"else if (data.district === DISTRICT)","else if (data.district === 'x')",'demoSchoolGoals'),
('a goal for the student a visitor plays',W+'demoWork/goals.js',"&& !free.includes(student.id)","",'demoSchoolGoals'),
('results without Node\'s createHash','scripts/lib/previewReviewMyWork.mjs',"/^(node:)?crypto$/.test(id)","/^nothing$/.test(id)",'demoSchoolResults'),
('the plugin is on in every build',W+'demoWork/plugin.mjs',"=== '\"preview\"'","!== 'x'",'demoSchoolWork demoSchoolClock demoSchoolSupportWords demoSchoolClassroom'),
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
