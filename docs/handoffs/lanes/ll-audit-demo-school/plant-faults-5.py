import subprocess,shutil,re,sys,os
T='/tmp/claude-0/s/444967035864/scratchpad/tmX/'; W='tests/browser/teacherWorkflow/'
M=[
('a wrong key',W+'demoOwnLessons.js',"Solve $5(x - 1) = 3x + 9$.', 7, [5, 2, 4]","Solve $5(x - 1) = 3x + 9$.', 5, [7, 2, 4]",'demoOwnLessons'),
('a system whose solution does not fit',W+'demoOwnLessons.js',"{ x: 4, y: 6, z: 2 }","{ x: 4, y: 5, z: 3 }",'demoOwnLessons'),
('a right choice among the wrong ones',W+'demoOwnLessons.js',"'None', ['One', 'Two', 'Every number']","'One', ['None', 'Two', 'Every number']",'demoOwnLessons'),
('an old title comes back',W+'demoWork/plan.js',"title: 'Working with Radicals'","title: 'Radical Expressions'",'demoOwnLessons'),
('a lesson has the owner\'s old lesson in the page',W+'demoSchoolPage.js',"import { MULTI_STEP_EQUATIONS","import OLD from '../../../teacher-import-jsons/algebra2-polynomials-radicals/2_Remainder_and_Factor_Theorems.json?raw';\nimport { MULTI_STEP_EQUATIONS",'demoOwnLessons'),
('a drawn power multiplies where it should add',W+'demoOwnLessons.js',"{ m: int(5, 11), k: int(4, 9) }, { s: 'm+k' }","{ m: int(5, 11), k: int(4, 9) }, { s: 'm*k' }",'demoOwnLessons'),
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
