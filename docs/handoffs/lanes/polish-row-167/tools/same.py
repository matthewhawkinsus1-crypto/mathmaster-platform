import sys,re
R=sys.argv[3]
def f(p):
    o={}
    for d in re.split(r'(?m)^(?=diff --git )',open(p).read())[1:]:
        n=d.split()[2][2:]
        if n!=R: o[n]=[l for l in d.split('\n') if re.match(r'^[+-](?![+-]{2} )',l)]
    return o
a,b=f(sys.argv[1]),f(sys.argv[2]);print('same files',a.keys()==b.keys(),'same lines',a==b,len(a))
