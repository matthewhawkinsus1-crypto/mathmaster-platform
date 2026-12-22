# The two secure tests: every stored version's key worked again from its prompt (nothing of the product used).
import json,re,sys,random,collections,cmath
sys.path.insert(0,'scratch/review-content-quality')
from mathread import *
import numpy as np
def docs(n):
    for q in json.load(open(f'functions/seeds/secureAssessments/{n}.json'))['documents']:
        for i,v in enumerate([q]+(q.get('variants') or [])): yield q['familyId'].split(':')[-1],i,{**q,**v}
c=collections.Counter(); bad=[]
def near(a,b): return abs(a-b)<1e-6*max(1,abs(a),abs(b))
def same(a,b,pos=False,ypos=False):
    vs=sorted(set(letters(a))|set(letters(b))); r=random.Random(3); n=0
    for _ in range(40):
        env={v:r.uniform(.3,3) if pos or (ypos and v=='y') else r.uniform(-3,3) for v in vs}
        try: x,y=ev(a,env),ev(b,env)
        except Bad: continue
        n+=1
        if not near(x,y): return False
        if n>5: return True
    return n>1 or not vs
def S(t): return sorted(ev(x) for x in t.strip('{} ').split(','))
def poly(e): 
    xs=np.linspace(-3,3,9); return np.polyfit(xs,[ev(e,{'x':x}) for x in xs],5)
def roots_real(f,lo=-400,hi=400,n=160001):
    xs=np.linspace(lo,hi,n); out=[]; p=None; pv=None
    for x in xs:
        try: v=f(x); v=None if isinstance(v,complex) and abs(v.imag)>1e-9 else (v.real if isinstance(v,complex) else v)
        except Exception: v=None
        if v is not None:
            if abs(v)<1e-9: out.append(x)
            elif pv is not None and v*pv<0 and abs(pv)>1e-9:
                a,b=p,x
                for _ in range(80):
                    m=(a+b)/2
                    try: w=f(m); w=w.real if isinstance(w,complex) else w
                    except Exception: break
                    if w*pv>0: a=m
                    else: b=m
                out.append((a+b)/2)
        p,pv=x,v
    o=[]
    for x in out:
        if not o or abs(x-o[-1])>1e-6: o.append(x)
    return o
for fam,i,q in docs('algebra2_honors_polynomials_radicals_test'):
    P=q['prompt']; E=re.findall(r'\$([^$]+)\$',P); K={f['id']:str(f['expected']) for f in q['responseFields']}; ok=None
    try:
        if fam in('a2h_pr_gcf_cubes','a2h_pr_binomial_cubes','a2h_pr_quadratic_form','a2h_pr_quadratic_form_ac','a2h_pr_grouping'): ok=same(E[0],K['answer'])
        elif 'synthetic' in fam or 'long_division' in fam:
            e=[x for x in E if x!='P(x)' and not x.startswith('P(') or '=' in x]; D=(E[0].split('=')[-1]); d=E[1]; ok=same(D,f"({K['quotient']})*({d})+({K['remainder']})")
            if 'factor' in K: ch=next(f for f in q['responseFields'] if f['id']=='factor'); lab=K['factor'] if K['factor'] in('Yes','No') else next((str(x.get('label')) for x in ch.get('choices',[]) if str(x.get('id'))==K['factor']),K['factor']); ok=ok and (lab.lower().startswith('yes')==(abs(ev(K['remainder']))<1e-9))
            if 'value' in K: ok=ok and near(ev(K['value']),ev(K['remainder']))
        elif fam=='a2h_pr_factor_find_k':
            D=[x for x in E if x.startswith('P(x)')][0].split('=')[1]; d=[x for x in E if re.fullmatch(r'x [+-] \d+',x)][0]; ok=all(near(ev(D,{'x':x,'k':ev(K['k'])}),ev(f"({K['quotient']})*({d})",{'x':x})) for x in(-2.,.7,3.1))
        elif fam=='a2h_pr_remainder_find_k':
            D=E[0].split('=')[1]; r=-ev(E[1].replace('x','0')); ok=near(ev(D,{'x':r,'k':ev(K['k'])}),ev(E[2]))
        elif fam in('a2h_pr_given_factor','a2h_pr_rational_root_cubic'):
            D=[x for x in E if x.startswith('P(x)')and '=' in x][0].split('=')[1]; ok=same(D,K['factored']) and all(near(ev(D,{'x':z}),0) for z in S(K['zeros'])) and len(set(S(K['zeros'])))==len({round(complex(r).real,5) for r in np.roots([round(z,6) for z in poly(D)][2:]) if abs(complex(r).imag)<1e-4})
        elif fam=='a2h_pr_two_conditions':
            D=E[0].split('=')[1]; f1=-ev(E[1].replace('x','0')); rem=ev(E[2]); f2=-ev(E[3].replace('x','0')); en={'a':ev(K['a']),'b':ev(K['b'])}; ok=near(ev(D,{'x':f1,**en}),0) and near(ev(D,{'x':f2,**en}),rem)
        elif fam=='a2h_pr_build_polynomial':
            z=[ev(x) for x in E if re.fullmatch(r'-?\d+',x)][:3]; pt=[x for x in E if x.startswith('(')][0].strip('()').split(','); ok=all(near(ev(K['standard'],{'x':v}),0) for v in z) and near(ev(K['standard'],{'x':ev(pt[0])}),ev(pt[1])) and near(ev(K['standard'],{'x':1.}),ev(K['a'])*np.prod([1-v for v in z]))
        elif fam=='a2h_pr_sqrt_variables': ok=same(E[0],K['answer'],ypos=True)
        elif fam in('a2h_pr_odd_root_variables',): ok=same(E[0],K['answer'])
        elif fam in('a2h_pr_monomial_rational_power',): ok=same(E[0],K['answer'],pos=True)
        elif fam in('a2h_pr_product_of_radicals','a2h_pr_quotient_or_nested_radicals'): ok=same(E[-1],K['answer'],pos=True)
        elif fam.startswith(('a2h_pr_rationalize','a2h_pr_cube_root_denominator','a2h_pr_multiply','a2h_pr_square','a2h_pr_evaluate')): ok=near(ev(E[0]),ev(K['answer']))
        else:
            a,b=E[0].split('='); g=lambda x:ev(a,{'x':x})-ev(b,{'x':x})
            sol=S(K.get('solutions') or K['x']) if (K.get('solutions') or K['x']) not in('{}','∅') else []
            ok=all(abs(g(s))<1e-6 for s in sol)
            if 'power' in fam or 'equation' in fam:
                fine=roots_real(g,-110,110,441) ; ok=ok and all(any(abs(s-r)<1e-5 for s in sol) for r in fine) 
        c[fam+(' ok' if ok else ' BAD')]+=1
        if not ok: bad.append((fam,i,P,K))
    except Exception as x: c[fam+' unread']+=1; bad.append((fam,i,'UNREAD '+str(x)[:60],P,K))
for fam,i,q in docs('algebra1_district_dol2'):
    c['dol2 '+fam]+=1
print(json.dumps(c,indent=0)); [print(b) for b in bad[:25]]
