# The mutation run. From a checkout with the patch applied; its copies go in ../mut2/.
import subprocess,re
B='functions/shared/boxOptionOrder.mjs'; M='functions/lib/mathPath.js'
muts=[
('no order given',B,"return moved ? { ...question, responseFields } : question;","return question;"),
('order ignores the seed',B,"|${seedKey}|box-options","|box-options"),
('author order returned',B,"[order[index], order[other]] = [order[other], order[index]];",""),
('right one pinned first',B,"  return order;\n","  return order.sort((a, b) => a - b);\n"),
('boxes seeded by box id',B,"`${question.id || 'question'}|${seedKey}|box-options`","`${question.id || 'question'}|${field.id}|${seedKey}|box-options`"),
('exemption ignored',B," || fixedOrderReason(field.choices)) return"," || !field.choices?.length) return"),
('no yes/no rule',B,"labels.every((label) => VERDICTS.has(label))","false"),
('no opposite rule',B,"!more.length && [","!more.length && false && ["),
('no relation rule',B,"labels.every((label) => RELATIONS.has(label))","false"),
('no letter rule',B,"/^[a-z]$/.test(label)) && climbs(labels)","/^[a-z]$/.test(label)) && false"),
('no count rule',B,"labels.length > 2 && climbs(labels.map(countOf))","false"),
('no frequency rule',B,"labels.length > 2 && [labels,","false && [labels,"),
('no closing rule',B,"labels.some((label) => CLOSING.test(label))","false"),
('bank record written',B,"return { ...field, choiceOrder:","return Object.assign(field, { choiceOrder:"),
('order not applied',M,"return fits ? order.map((place) => choices[place]) : choices;","return choices;"),
('bad order trusted',M,"return fits ? order","return order ? order"),
('reordered before ids',M,"inIssuedOrder(normalizeChoices(field.choices, question,","(normalizeChoices(inIssuedOrder(field.choices, field.choiceOrder), question,"),
('order sent to browser',M,"      placeholder: field?.placeholder","      choiceOrder: field?.choiceOrder,\n      placeholder: field?.placeholder"),
('drawn items get none',M,"question: withBoxOptionOrder(drawn.question, seedKey) };","question: drawn.question };"),
('a question with nothing to draw gets none',M,"return { question: withBoxOptionOrder(question, seedKey), parameters: null","return { question, parameters: null"),
]
import os,shutil
from concurrent.futures import ThreadPoolExecutor
def one(k):
    n,f,a,b=muts[k]; d=f'../mut2/{k}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d+'/tests/platform')
    shutil.copytree('functions',d+'/functions',ignore=shutil.ignore_patterns('node_modules')); os.symlink(os.path.abspath('functions/node_modules'),d+'/functions/node_modules')
    shutil.copy('package.json',d); shutil.copy('tests/platform/boxOptionOrder.test.mjs',d+'/tests/platform')
    s=open(f).read(); assert s.count(a)==1,(n,s.count(a)); t=s.replace(a,b)
    if n=='bank record written': t=t.replace("|box-options`) };","|box-options`) });")
    if n=='reordered before ids': t=t.replace("{ keepIssued }), field.choiceOrder) }","{ keepIssued })) }")
    open(d+'/'+f,'w').write(t)
    o=subprocess.run(['node','--test','tests/platform/boxOptionOrder.test.mjs'],cwd=d,capture_output=True,text=True,timeout=90)
    return n,o.returncode,re.findall(r'^not ok (\d+)',o.stdout,re.M),len(re.findall(r'^ok ',o.stdout,re.M))
muts.insert(0,('CONTROL: no mutation',B,"let moved = false;","let moved = false;"))
with ThreadPoolExecutor(4) as e:
    for r in e.map(one,range(len(muts))): print(*r,flush=True)
