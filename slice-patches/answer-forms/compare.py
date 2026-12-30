# What the switch changes: python3 compare.py <off.jsonl> <on.jsonl> [changes.jsonl]
# Each changed verdict is judged again here, from the key and the entry alone, by a reader that shares no code with the graders.
import json, math, re, sys, collections
off, on = ([json.loads(l) for l in open(p)] for p in sys.argv[1:3])
def num(s):
    s = s.strip().replace('−', '-').replace(' ', '')
    s = re.sub(r'\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}', r'((\1)/(\2))', s)
    s = re.sub(r'\\?sqrt[({]([^(){}]*)[)}]', r'math.sqrt(\1)', s).replace('\\pi', 'math.pi').replace('^', '**').replace('\\cdot', '*')
    s = re.sub(r'(?<![\w.])pi(?!\w)', 'math.pi', s)
    if re.sub(r'math\.(sqrt|pi)', '', s).strip('0123456789.+-*/()'): return None
    s = re.sub(r'(?<=[\d)])(?=math|\()', '*', s)
    try: return float(eval(s, {'math': math, '__builtins__': {}}))
    except Exception: return None
def values(s):  # a list of numbers written any way, or None
    s = re.sub(r'\\left|\\right', '', s).replace('\\{', '{').replace('\\}', '}').strip().rstrip('.')
    s = re.sub(r'\\text\{\s*or\s*\}|\\lor\b|\bor\b', ',', s)
    if re.match(r'^\{.*\}$', s): s = s[1:-1]
    out = []; letters = set()
    for p in re.split(r',(?![^({]*[)}])', s):
        p = p.strip(); m = re.match(r'^([a-z])\s*=\s*(.*)$', p)
        if m: letters.add(m[1]); p = m[2]
        q = re.split(r'\\pm|±', p)
        for t in ([q[0]] if len(q) == 1 else [f'{q[0]}+({q[1]})', f'{q[0]}-({q[1]})'] if len(q) == 2 else ['?']):
            v = num(t)
            if v is None: return None
            out.append(v)
    return out if len(letters) < 2 else None
def point(s):
    s = re.sub(r'\\text\{\s*and\s*\}|\\land\b|\band\b', ',', re.sub(r'\\left|\\right', '', s)).strip().rstrip('.')
    if re.match(r'^\(.*\)$', s): s = s[1:-1]
    p = [q.strip() for q in s.split(',')]
    if len(p) != 2: return None
    n = [re.match(r'^([xy])\s*=\s*(.*)$', q) for q in p]
    if all(n): d = {m[1]: m[2] for m in n}; p = [d.get('x', '?'), d.get('y', '?')]
    v = [num(q) for q in p]
    return None if None in v else v
same = lambda a, b: a is not None and b is not None and all(any(abs(x - y) < 1e-6 for y in b) for x in a) and all(any(abs(x - y) < 1e-6 for y in a) for x in b)
C = collections.Counter(); left = []; out = open(sys.argv[3], 'w') if len(sys.argv) > 3 else None
for a, b in zip(off, on, strict=True):
    assert a[:7] == b[:7]
    if a[7] == b[7]: C[a[5], 'same'] += 1; continue
    surface, qid, box, kind, key, how, entry, was = a; now = b[7]
    if was.startswith('true'): way = 'RIGHT TO WRONG' if now.startswith('false') else 'credit only'
    else: way = 'wrong to right' if now.startswith('true') else 'credit only'
    judged = '-'
    if way == 'wrong to right':
        if kind == 'set': judged = {True: 'right', False: 'NOT RIGHT'}[same(values(key), values(entry))] if values(key) is not None and values(entry) is not None else 'not read'
        elif kind == 'pair': k, v = point(key), point(entry); judged = 'not read' if k is None or v is None else 'right' if all(abs(x - y) < 1e-6 for x, y in zip(k, v)) else 'NOT RIGHT'
        else: judged = 'OTHER KIND'
    C[how, kind, way, judged] += 1
    if judged in ('not read', 'NOT RIGHT', 'OTHER KIND') or way != 'wrong to right': left.append((kind, key, entry, was, now, judged))
    if out: out.write(json.dumps([None if surface == 'test' else qid, box, surface, kind, None if surface == 'test' else key, how, None if surface == 'test' else entry, was, now], ensure_ascii=False) + '\n')
for k, v in sorted(C.items(), key=str): print(v, *k)
seen = set()
for l in left:
    if l not in seen and len(seen) < 60: seen.add(l); print('  look:', *l, sep=' | ')
