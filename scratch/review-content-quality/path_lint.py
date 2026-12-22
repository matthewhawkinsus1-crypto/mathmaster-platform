# (1) templates that glue two numbers together ("2{{r}}{{h}}" prints 276 for 2*7*6); (2) "Solve <equation>" items: does the keyed value satisfy the equation, every draw?
import json,re,sys,collections
sys.path.insert(0,'scratch/review-content-quality')
from mathread import *
BANK='grade6 grade7 grade8 algebra1 algebra2 act digitalSAT tsia2 asvab'.split(); c=collections.Counter()
def docs(b):
    d=json.load(open(f'functions/seeds/pathQuestionBank/{b}_pathQuestionBank_seed.json')); return d if isinstance(d,list) else d.get('documents') or d.get('items') or d.get('questions')
def walk(v,p=''):
    if isinstance(v,str): yield p,v
    elif isinstance(v,list):
        for i,x in enumerate(v): yield from walk(x,f'{p}[{i}]')
    elif isinstance(v,dict):
        for k,x in v.items():
            if k in('generator','id','familyId','constraints','derived','parameters','alignments','coverageKey','variants','x','y','points','ccmrAuthenticLanguage'): continue
            yield from walk(x,p+'.'+k)
print('## glued numbers')
for b in BANK:
    for d in docs(b):
        for vi,t in enumerate([d]+(d.get('variants') or [])):
            G=(t.get('generator') or d.get('generator') or {}); num={k for k,v in (G.get('parameters') or {}).items() if isinstance(v,dict) and (v.get('type') in('int','decimal','number','float') or all(isinstance(x,(int,float)) for x in v.get('values') or ['']))}|set(G.get('derived') or {})
            for p,s in walk(t):
                for m in re.finditer(r'(\d|\{\{(\w+)[^}]*\}\})\{\{(\w+)([^}]*)\}\}',s):
                    a,b2,f=m.group(2),m.group(3),m.group(4)
                    if b2 not in num or (a and a not in num) or 'signed' in f or re.search(r'coef|signed|sign',m.group(0)): continue
                    pre=s[max(0,m.start()-14):m.start()]
                    if re.search(r'\\d?frac$|_$|\^$|\.$',pre) or (not a and re.search(r'[\d.]$',pre) and False): continue
                    c['glued '+b]+=1; print(b,d['id'],vi,p,'|',s[max(0,m.start()-50):m.end()+40])
print('## solve'); bad={}
for f in sys.argv[1:]:
    for l in open(f):
        d=json.loads(l);q=d['q']; P=str(q.get('prompt'))
        E=[e for e in re.findall(r'\$([^$]+)\$',P) if e.count('=')==1 and not re.search(r'[<>]|\\le|\\ge|f\(|text',e)]
        F=q.get('responseFields') or []
        if len(E)!=1 or len(F)!=1 or not re.search(r'[Ss]olve|What is the value of|solution|[Ff]ind',P): continue
        k=str(F[0].get('expected')); ch=q.get('choices') or F[0].get('choices')
        if ch: k=next((str(x.get('label')) for x in ch if str(x.get('id'))==k),'')
        k=k.strip('$ ').replace('$','')
        try:
            a,r=E[0].split('='); vs=sorted(set(letters(a))|set(letters(r)))
            if len(vs)!=1: c['more letters']+=1; continue
            k=re.sub(rf'^{vs[0]}\s*=\s*','',k); v=ev(k); x,y=ev(a,{vs[0]:v}),ev(r,{vs[0]:v}); c['solve checked '+d['lesson']]+=1
            if abs(x-y)>1e-6*max(1,abs(x)): bad.setdefault((d['lesson'],d['id']),[0,d['variant'],d['seat'],P[:170],k])[0]+=1
        except Exception: c['solve unread']+=1
for k,v in bad.items(): print(k,v)
print(dict(c))
