# Independent re-solve of tool items and "solve" items, all draws; duplicates among answer choices, all draws.
import json,re,sys,random,collections,math
sys.path.insert(0,'scratch/review-content-quality')
from mathread import *
from fractions import Fraction as F
c=collections.Counter(); out=collections.OrderedDict()
def say(k,d,msg):
    out.setdefault((k,d['lesson'],d['id']),(d['seat'],msg)); c[k+' FLAG']+=1
def lin(expr,vs):
    z={v:0. for v in vs}; b=ev(expr,z); co=[]
    for v in vs: co.append(ev(expr,{**z,v:1.})-b)
    r={v:random.uniform(-2,2) for v in vs}
    if abs(ev(expr,r)-(b+sum(a*r[v] for a,v in zip(co,vs))))>1e-7: raise Bad('nonlinear')
    return co,b
REL=re.compile(r'\\leq?|\\geq?|<=|>=|≤|≥|<|>|=')
N={'\\le':'<=','\\leq':'<=','\\ge':'>=','\\geq':'>=','≤':'<=','≥':'>='}
FL={'<':'>','>':'<','<=':'>=','>=':'<=','=':'='}
def split(t):
    m=REL.findall(t); p=REL.split(t)
    if len(m)!=1: raise Bad('rel')
    return p[0],N.get(m[0],m[0]),p[1]
def near(a,b): return abs(a-b)<1e-6*max(1,abs(a),abs(b))
for line in open(sys.argv[1]):
    d=json.loads(line);q=d['q'];t=q['type'];P=str(q.get('prompt',''))
    # choices
    for f in q.get('answerFields') or []:
        op=f.get('options')
        if not op: continue
        op=[str(o.get('label') if isinstance(o,dict) else o) for o in op]; key=str(f.get('answer')); c['choice fields']+=1
        if op.count(key)!=1: 
            if not isinstance((f.get('options'))[0],dict): say('KEY NOT EXACTLY ONCE',d,(f['id'],op,key))
        if len(set(op))<len(op): say('SAME OPTION TWICE',d,(f['id'],op))
        def sig(o):
            try:
                vs=letters(o); r=random.Random(9)
                if '=' in o or REL.search(o): 
                    a,rel,b=split(o); L,k=lin(f'({a})-({b})',vs)
                    n=next(x for x in L if abs(x)>1e-9); L=[round(x/n,6) for x in L]+[round(k/n,6)]
                    return ('rel',tuple(vs),FL[rel] if n<0 else rel,tuple(L))
                return ('ex',tuple(round(complex(ev(o,{v:r.uniform(1.2,3) for v in vs})).real,6) for _ in range(2)))
            except Exception: return None
        g=collections.defaultdict(list)
        for o in op:
            s=sig(o)
            if s: g[s].append(o)
        for s,l in g.items():
            if len(set(l))>1: say('EQUAL OPTIONS',d,(f['id'],l,'key '+key, str(f.get('label'))[:110],P[:140]))
    if t=='stepAlgebra':
        v=q.get('solveFor')
        src=q.get('inequalityText') or q.get('equationLatex') or q.get('equation')
        try:
            a,rel,b=split(src); vs=sorted(set(letters(a))|set(letters(b)))
            if len(vs)==1:
                L,k=lin(f'({a})-({b})',vs); L=L[0]
                if abs(L)<1e-9: ans=('all' if eval(f'{k}{"==" if rel=="=" else rel}0') else 'none',)
                else: ans=(FL[rel] if L<0 else rel, -k/L)
                key=q.get('solutionKey'); 
                if key:
                    c['stepAlgebra vs key']+=1
                    if key.get('outcome') in('inequality','equation','value','single') and len(ans)==2:
                        if not near(ev(str(key['value'])),ans[1]) or (key.get('relation') and N.get(key['relation'],key['relation'])!=ans[0] ): say('SOLVE KEY',d,(src,key,ans))
                    elif len(ans)==2: say('SOLVE KEY?',d,(src,key,ans))
                # text shows the answer?
                sr=q.get('solutionReview') or {}; txt=' '.join(map(str,[sr.get('answerSummary','')]+(sr.get('reasoning') or [])))
                if len(ans)==2:
                    ms=re.findall(rf'(?<![\w)]){v}\s*(<=|>=|=|<|>|≤|≥)\s*(-?[−\d./⁄]+)',txt.replace('−','-'))
                    if ms:
                        c['stepAlgebra text states answer']+=1
                        if not any(near(ev(m[1].strip('.')),ans[1]) and N.get(m[0],m[0])==ans[0] for m in ms): say('SOLVE TEXT',d,(src,ans,txt[:300]))
                    else: c['stepAlgebra text generic']+=1
                # the prompt shows the same equation
                pe=[e for e in re.findall(r'\$([^$]+)\$',P) if REL.search(e)]
                for e in pe[:1]:
                    a2,r2,b2=split(e); L2,k2=lin(f'({a2})-({b2})',vs); c['prompt vs tool equation']+=1
                    if not(near(L2[0],L) and near(k2,k) and r2==rel): say('PROMPT≠TOOL',d,(e,src))
            else: c['stepAlgebra literal/other']+=1
        except Exception as e: c['stepAlgebra unread']+=1; c['  '+str(e)[:40]]+=0
    if t=='systemsWorkspace':
        for sc,ex in zip(q.get('sourceConstraints') or [],q.get('expectedConstraints') or []):
            try:
                a,rel,b=split(sc); L,k=lin(f'({a})-({b})',['x','y']); c['constraint vs key']+=1
                if ex.get('orientation')=='vertical': ok=near(L[1],0) and near(-k/L[0],ex['x']) and (FL[rel] if L[0]<0 else rel)==ex['relation']
                else: ok=not near(L[1],0) and near(-L[0]/L[1],ex.get('m',0)) and near(-k/L[1],ex['b'] if 'b' in ex else ex['y']) and (FL[rel] if L[1]<0 else rel)==ex['relation']
                if not ok: say('CONSTRAINT KEY',d,(sc,ex))
            except Exception as e: c['constraint unread']+=1; say('constraint unread',d,(sc,ex,str(e)))
        pe=[e for e in re.findall(r'\$([^$]+)\$',P) if REL.search(e)]
        try:
            A=sorted(split(e) for e in pe); 
            if q.get('sourceConstraints') and pe:
                def nm(e):
                    a,rel,b=split(e); L,k=lin(f'({a})-({b})',['x','y']); n=L[1] if abs(L[1])>1e-9 else L[0]; return (FL[rel] if n<0 else rel,round(L[0]/n,5),round(L[1]/n,5),round(k/n,5))
                c['prompt vs constraints']+=1
                if not {nm(e) for e in pe}>={nm(e) for e in q['sourceConstraints']}: say('PROMPT≠CONSTRAINT',d,(pe,q['sourceConstraints']))
        except Exception: pass
        eqs=q.get('equations') or (q.get('system') or {}).get('equations') or []
        eqs=[e if isinstance(e,str) else (e.get('text') or e.get('equation') or e.get('latex') or '') for e in eqs]
        ks=q.get('exactSolution') or q.get('solutionKey') or (q.get('system') or {}).get('solution')
        try:
            if len(eqs) in(2,3) and all(eqs):
                vs=q.get('variables') or sorted({x for e in eqs for x in letters(e.replace('=','+'))})
                import numpy as np
                M=[];B=[]
                for e in eqs:
                    a,rel,b=split(e); L,k=lin(f'({a})-({b})',vs); M.append(L);B.append(-k)
                M=np.array(M);B=np.array(B); rk=np.linalg.matrix_rank(M); 
                if len(vs)==len(eqs)==rk: sol=dict(zip(vs,np.linalg.solve(M,B)))
                else: sol='none' if np.linalg.matrix_rank(np.c_[M,B])>rk else 'infinite'
                sr=q.get('solutionReview') or {}; txt=' '.join(map(str,[sr.get('answerSummary','')]+(sr.get('reasoning') or []))).replace('−','-')
                c['systems solved']+=1
                if isinstance(sol,dict):
                    pt=re.findall(r'\(\s*(-?[\d./]+)\s*,\s*(-?[\d./]+)\s*(?:,\s*(-?[\d./]+)\s*)?\)',txt); vals=[float(sol[v]) for v in vs]
                    stated=[[ev(x) for x in p if x] for p in pt]
                    hit=any(len(p)==len(vals) and all(near(a,b) for a,b in zip(p,vals)) for p in stated) or all(re.search(rf'{v}\s*=\s*(?:[^.;,]*=\s*)?{re.escape(("%g"%sol[v]))}(?![\d])',txt) for v in vs)
                    if pt or re.search(r'=',txt): c['systems text checked']+=1; hit or say('SYSTEM TEXT',d,(eqs,sol,sr.get('answerSummary'),txt[:260]))
                else:
                    c['special systems']+=1
                    if not re.search(r'no solution|parallel|inconsistent' if sol=='none' else r'infinite|same line|every|dependent',txt,re.I): say('SPECIAL TEXT',d,(eqs,sol,txt[:260]))
                if ks: say('has key',d,(eqs,{k:float(v) for k,v in sol.items()} if isinstance(sol,dict) else sol,ks))
        except Exception as e: c['systems unread']+=1; say('system unread',d,(eqs,str(e)))
    # x = boxes from an equation in the prompt
    for f in q.get('answerFields') or []:
        if f.get('options'): continue
        m=re.fullmatch(r'\$?([a-z])\$?\s*=',str(f.get('label','')).strip()); pe=[e for e in re.findall(r'\$([^$]+)\$',P) if '=' in e]
        if m and len(pe)==1:
            try:
                a,rel,b=split(pe[0]); v=m.group(1); vs=sorted(set(letters(a))|set(letters(b)))
                if vs!=[v]: continue
                k=ev(str(f['answer'])); c['solve box']+=1
                if not near(ev(a,{v:k}),ev(b,{v:k})): say('X BOX',d,(pe[0],f['answer']))
            except Exception as e: c['solve box unread']+=1
print(json.dumps(c,indent=0,ensure_ascii=False))
for k,v in out.items(): print(k,v)
