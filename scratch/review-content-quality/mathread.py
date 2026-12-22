# Independent reader of the lessons' math text: LaTeX, unicode or keyed form -> a number at chosen variable values. Nothing of the product is used.
import re,math,cmath
SUP=dict(zip('⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺⁽⁾ⁿˣʸᵏᵐ','0123456789-+()nxykm')); SUPS=''.join(SUP)
class Bad(Exception): pass
def brace(s,i):
    if i>=len(s) or s[i]!='{': raise Bad('brace')
    d=0
    for j in range(i,len(s)):
        d+=(s[j]=='{')-(s[j]=='}')
        if d==0: return s[i+1:j],j+1
    raise Bad('brace')
def delatex(s):
    s=s.replace('\\dfrac','\\frac').replace('\\tfrac','\\frac').replace('\\left','').replace('\\right','').replace('\\,','').replace('\\ ',' ').replace('\\;','').replace('\\!','')
    while '\\frac' in s:
        i=s.rindex('\\frac'); a,j=brace(s,i+5); b,k=brace(s,j); s=s[:i]+f'(({a})/({b}))'+s[k:]
    while '\\sqrt' in s:
        i=s.rindex('\\sqrt'); j=i+5; n='2'
        if j<len(s) and s[j]=='[': e=s.index(']',j); n=s[j+1:e]; j=e+1
        a,k=brace(s,j); s=s[:i]+f' R«{n}»({a})'+s[k:]
    for a,b in (('\\cdot','*'),('\\times','*'),('\\div','/'),('\\pm','±'),('\\le','≤'),('\\ge','≥'),('\\pi','π')): s=s.replace(a,b)
    s=s.replace('{','(').replace('}',')')
    if '\\' in s: raise Bad('latex '+s)
    return s
def prep(s,power_first=False):
    s=delatex(str(s)).replace('$','').replace('−','-').replace('–','-').replace('·','*').replace('×','*').replace('÷','/').replace('⁄','/').replace('∙','*').replace('[','(').replace(']',')')
    s=re.sub(r'(?<=\d),(?=\d{3}\b)','',s)
    for a,b in (('½','(1/2)'),('¼','(1/4)'),('¾','(3/4)'),('⅓','(1/3)'),('⅔','(2/3)')): s=s.replace(a,b)
    s=s.replace('∛',' R«3»').replace('∜',' R«4»')
    def ix(m):
        pre=m.string[:m.start()]
        pre1=pre[-1:] 
        if pre1 and (pre1.isalnum() or pre1 in ')|') : # x³√x : the power is on x
            return '^('+''.join(SUP[c] for c in m.group(1))+') R«2»'
        return ' R«'+''.join(SUP[c] for c in m.group(1))+'»'
    s=re.sub('(['+SUPS+']+)√',ix,s)
    s=s.replace('√',' R«2»')
    s=re.sub('['+SUPS+']+',lambda m:'^('+''.join(SUP[c] for c in m.group(0))+')',s)
    return s
TOK=re.compile(r'\s*(\d+\.\d+|\.\d+|\d+|R«[^»]*»|sqrt|cbrt|root|[A-Za-zπθ]|[-+*/^()|,])')
def toks(s):
    out=[];i=0;s=s.rstrip()
    while i<len(s):
        m=TOK.match(s,i)
        if not m: raise Bad(f'tok {s[i:]!r}')
        out.append((m.group(1),m.start(1)>i)); i=m.end()
    return out
class P:
    def __init__(s,text,env,root_real=True): s.t=toks(prep(text)); s.i=0; s.env=env; s.bar=0
    def pk(s): return s.t[s.i][0] if s.i<len(s.t) else None
    def nx(s): s.i+=1; return s.t[s.i-1][0]
    def all(s):
        if not s.t: raise Bad('empty')
        v=s.sum()
        if s.pk() is not None: raise Bad('left '+s.pk())
        return v
    def sum(s):
        neg=1
        while s.pk() in('+','-'):
            if s.nx()=='-': neg=-neg
        v=neg*s.prod()
        while s.pk() in('+','-'):
            o=s.nx(); n=1
            while s.pk() in('+','-'):
                if s.nx()=='-': n=-n
            w=n*s.prod(); v=v+w if o=='+' else v-w
        return v
    def starts(s):
        p=s.pk()
        if p is None: return False
        if p=='|': return s.bar==0
        return p[0].isalnum() or p[0]in 'Rπθ(.' 
    def prod(s):
        v=s.pw()
        while True:
            p=s.pk()
            if p in('*','/'):
                s.nx(); n=1
                while s.pk() in('+','-'):
                    if s.nx()=='-': n=-n
                w=n*s.pw()
                if p=='*': v=v*w
                else:
                    if abs(w)<1e-300: raise Bad('div0')
                    v=v/w
            elif s.starts():
                prev=s.t[s.i-1][0]
                if prev[0].isdigit() and p[0].isdigit(): raise Bad('two numbers')
                v=v*s.pw()
            else: return v
    def pw(s):
        b=s.atom()
        while s.pk()=='^':
            s.nx(); n=1
            while s.pk() in('+','-'):
                if s.nx()=='-': n=-n
            e=n*s.atom()
            b=power(b,e)
        return b
    def atom(s):
        p=s.pk()
        if p is None: raise Bad('end')
        s.nx()
        if p[0].isdigit() or p[0]=='.': return float(p)
        if p=='(':
            b,s.bar=s.bar,0; v=s.sum(); s.bar=b
            if s.nxt(')'): return v
        if p=='|':
            s.bar+=1; v=s.sum(); s.bar-=1
            if s.nxt('|'): return abs(v)
        if p[0]=='R' and len(p)>1:
            n=float(p[2:-1]) if p[2:-1].isdigit() else None
            if n is None: raise Bad('index')
            return root(s.radicand(),n)
        if p=='sqrt': return root(s.atom(),2)
        if p=='cbrt': return root(s.atom(),3)
        if p=='root':
            s.need('('); a=s.sum(); s.need(','); n=s.sum(); s.need(')'); return root(a,n)
        if p=='π': return math.pi
        if p in s.env: return s.env[p]
        raise Bad('sym '+p)
    def radicand(s):
        # √12 -> 12 ; √2x (unbracketed) reads 2 only: ambiguous, refuse when a letter follows directly
        v=s.atom()
        if s.pk()=='^': s.nx(); n=1; 
        else: return v
        while s.pk() in('+','-'):
            if s.nx()=='-': n=-n
        return power(v,n*s.atom())
    def nxt(s,c):
        if s.pk()!=c: raise Bad('want '+c)
        s.nx(); return True
    need=nxt
def root(v,n):
    if abs(v.imag if isinstance(v,complex) else 0)>1e-12: return v**(1/n)
    v=v.real if isinstance(v,complex) else v
    if v>=0: return v**(1/n)
    if n%2==1: return -((-v)**(1/n))
    if n==2: return complex(0,math.sqrt(-v))
    raise Bad('neg even root')
def power(b,e):
    if isinstance(e,complex): raise Bad('cexp')
    if abs(b)<1e-300 and e<0: raise Bad('div0')
    if not isinstance(b,complex) and b<0 and abs(e-round(e))>1e-12:
        for d in(3,5,7,9):
            if abs(e*d-round(e*d))<1e-9: return root(b,d)**round(e*d)
        raise Bad('neg frac')
    if abs(e)>400: raise Bad('big')
    return b**(int(round(e)) if abs(e-round(e))<1e-12 else e)
def ev(t,env={}): return P(t,env).all()
def letters(t):
    return sorted({k for k,_ in toks(prep(t)) if len(k)==1 and (k.isalpha()) and k!='π'})
