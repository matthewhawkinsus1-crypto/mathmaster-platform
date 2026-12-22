# Every numeric equality written in any student-facing text (hints, worked solutions, notes, feedback, back-up steps), every draw: is it true?
import json,re,sys,collections
sys.path.insert(0,'scratch/review-content-quality')
from mathread import *
R=re.compile(r'[0-9\u2212\-+·×*/÷()^√∛∜'+SUPS.replace('ⁿ','').replace('ˣ','').replace('ʸ','').replace('ᵏ','').replace('ᵐ','')+r'.,|\s=≈\[\]⁄½¼¾$]+')
def texts(q):
    def walk(v,path):
        if isinstance(v,str): yield path,v
        elif isinstance(v,list):
            for i,x in enumerate(v): yield from walk(x,path+[i])
        elif isinstance(v,dict):
            for k,x in v.items():
                if k in('match','familyId','id','ariaLabel'): continue
                yield from walk(x,path+[k])
    for k in('prompt','responseFields','choices','answerFields','hints','solutionReview','guidedNotes','scaffold','misconceptions','attemptFeedback','directionSteps','supportHints','context','workflow'):
        if k in q: yield from walk(q[k],[k])
tot=0;bad=collections.OrderedDict();unread=0;close=collections.OrderedDict()
def lat(t):
    return re.sub(r'\$([^$]*)\$',lambda m: re.sub(r'\s+',' ',safe(m.group(1))),t)
def safe(x):
    try: return prep(x).replace('R«2»','√').replace('R«3»','∛')
    except Exception: return x
for l in open(sys.argv[1]):
    d=json.loads(l); q=d['q']
    for path,t in texts(q):
        try: t2=re.sub(r'(?<=\d)\$|\$(?=\d)|\$','',lat(t) if '\\' in t else t)
        except Exception: continue
        for m in R.finditer(t2):
            run=m.group(0)
            if '=' not in run and '≈' not in run: continue
            a,b=m.start(),m.end()
            before=t2[:a+ (len(run)-len(run.lstrip()))].rstrip(); after=t2[b-(len(run)-len(run.rstrip())):]
            parts=re.split('([=≈])',run)
            sides=parts[0::2]; ops=parts[1::2]
            L=list(range(len(sides)))
            wb=re.search(r'([A-Za-zπθ%°?…\]⟩>}<≤≥≠±]+)$',before)
            if wb and (len(wb.group(1))==1 or not wb.group(1).isalpha()): L=L[1:]
            else:
                if not sides[0].strip(' ,.'): L=L[1:]
            wa=re.match(r'\s*([A-Za-zπθ%°?…<>≤≥≠±]+)',after)
            if wa and (len(wa.group(1))==1 or not wa.group(1).isalpha() ): L=[i for i in L if i!=len(sides)-1]
            vals={}
            for i in L:
                s=sides[i]
                if i==0: s=re.split(r'[,.;:]\s',s)[-1]
                if i==len(sides)-1: s=re.split(r'[,.;:](?:\s|$)',s)[0]
                s=s.strip().strip('.,;:').strip()
                if not s: continue
                if i==len(sides)-1 and s.count('(')>s.count(')'): s=s[:s.rindex('(')].strip()
                if i==0 and s.count(')')>s.count('('): s=s[s.index(')')+1:].strip()
                try: vals[i]=(ev(s),s)
                except Exception: unread+=1
            for i in range(len(ops)):
                if i in vals and i+1 in vals:
                    tot+=1; x,y=vals[i][0],vals[i+1][0]; e=abs(x-y)
                    if e<=1e-9*max(1,abs(x),abs(y)): continue
                    rel=e/max(1e-9,abs(x),abs(y)); key=(d['lesson'],d['id'],str(path[0]),vals[i][1]+ops[i]+vals[i+1][1])
                    if ops[i]=='≈' :
                        dp=len(vals[i+1][1].split('.')[1]) if '.' in vals[i+1][1] else 0
                        if rel<0.02 or e<=0.5*10**-dp+1e-9: 
                            if e>0.5000001*10**-dp: close[key]=(t[:240],d['seat'])
                            continue
                    bad.setdefault((d['lesson'],d['id'],'.'.join(map(str,path))),(vals[i][1]+' '+ops[i]+' '+vals[i+1][1],t[:260],d['seat']))
print('equalities checked',tot,'unread sides',unread,'false',len(bad),'loose ≈',len(close))
for k,v in bad.items(): print(k,v)
print('--- loose rounding');
for k,v in list(close.items())[:60]: print(k,v)
