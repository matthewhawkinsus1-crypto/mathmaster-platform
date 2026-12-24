# In the scratch tree only: the switch on, and one Balance question, answered by two made-up students, in the test school's lesson of today.
import re
p='functions/shared/balanceScaleSwitch.mjs'; t=open(p).read(); n=t.replace('BALANCE_THAT_BREAKS = false','BALANCE_THAT_BREAKS = true'); assert 'BALANCE_THAT_BREAKS = true' in n; open(p,'w').write(n)
p='tests/browser/teacherWorkflow/inspectorFixture.js'; t=open(p).read()
if 'balanceScale' not in t:
  q=[l for l in t.split('\n') if "questionId: `${id}-c2`" in l]; assert len(q)==1
  t=t.replace(q[0],"  { questionId: `${id}-c2`, activityRole: 'classwork', type: 'balanceScale', toolId: 'balanceScale', equation: '5x - 3 = 2x + 9', prompt: 'Solve 5x − 3 = 2x + 9 on the scale. Get one x alone on a pan.', standards: ONE_VARIABLE },")
  W="{ work: { toolId: 'balanceScale', moves: [{ op: 'subtract', n: 2, of: 'x' }, { op: 'add', n: 3, of: 'ones' }, { op: 'divide', n: 3 }], breaks: [%s] }, tries: 1 }"
  a="    2: { response: fieldsOf({ f: 'x^2+5x+6' }, 'multiAnswer'), tries: 3 },"; b="    2: { response: fieldsOf({ f: '(x+3)(x+2)' }, 'multiAnswer'), tries: 1 },"
  assert t.count(a)==1 and t.count(b)==1
  t=t.replace(a,'    2: '+W%"{ after: 1, side: 'left', first: { op: 'add', n: 3, of: 'ones' }, second: { op: 'subtract', n: 3, of: 'ones' }, why: 'different' }"+',').replace(b,'    2: '+W%''+',')
  open(p,'w').write(t)
# A course, which the made-up lesson does not name: without one the question editor refuses every lesson of this school.
t=open(p).read(); a="export const addResponseInspectorScenario = ({ fixture, now = Date.now() } = {}) => {\n"; assert t.count(a)==1
if 'courseId: ' not in t.split(a)[1][:200]: open(p,'w').write(t.replace(a,a+"  Object.assign(fixture['assignments/a-today'], { courseId: 'algebra2' });\n"))
