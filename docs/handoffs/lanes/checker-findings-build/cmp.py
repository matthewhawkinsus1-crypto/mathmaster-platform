import json,collections,sys
def cmp(x):
  t=collections.Counter();bx=collections.defaultdict(set);ex=collections.defaultdict(list);n=0;keys=0;allb=set();qs=set()
  for i in range(4):
    for l,m in zip(open(f'm{i}.jsonl'),open(f'{x}{i}.jsonl')):
      if not l.strip(): continue
      a=json.loads(l);b=json.loads(m);assert a[:8]==b[:8],(a,b);n+=1;allb.add(tuple(a[:3]+a[4:5]));qs.add(tuple(a[:3]))
      if a[6]=='key' and (a[8]!='right' or b[8]!='right'): keys+=1
      if a[9] or b[9]: print('DISAGREE',a,b)
      if a[8]!=b[8]: k=(a[8],b[8],a[0],a[6]);t[k]+=1;bx[k[:3]].add((a[1],a[2],a[4]));ex[k].append((a[2]+'.'+a[4],a[5],a[7]))
  print('#',x,'answers',n,'boxes',len(allb),'questions',len(qs),'keys not right',keys)
  for k,v in sorted(bx.items()): print('  ',k,'boxes',len(v),'questions',len({q[:2] for q in v}))
  for k,c in sorted(t.items()): print('     ',k,c,ex[k][0],ex[k][-1])
cmp(sys.argv[1])
