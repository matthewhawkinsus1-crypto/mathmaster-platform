# compare.py <runs-r5pre.json> <runs-r5pre2.json>: which runs differ in anything (answer, database after, reads, writes, log, sign-in accounts).
import json,sys
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2]))
assert a.keys()==b.keys()
ans=lambda r: r['outcome']['failed']['message'] if 'failed' in r['outcome'] else 'answered'
d=[k for k in a if a[k]!=b[k]]
print(len(a),'runs;',len(a)-len(d),'identical in everything;',len(d),'differ')
for sw in ['every switch off','R1 and R2 on','claimRequired on','claimRequired on alone','claimRequired on, R1 on, requestDistrictFromAccount off']:
    ks=[k for k in a if k.startswith(sw+' |')]
    print(f'{sw}: {len(ks)} runs, {sum(1 for k in ks if a[k]!=b[k])} differ')
for k in d:
    print('-',k); print('    R5-PRE :',ans(a[k]),'| reads',a[k]['touched']['reads'],'writes',a[k]['touched']['writes']); print('    R5-PRE2:',ans(b[k]),'| reads',b[k]['touched']['reads'],'writes',b[k]['touched']['writes'])
