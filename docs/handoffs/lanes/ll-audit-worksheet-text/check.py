#!/usr/bin/env python3
"""python3 -I check.py <models.json> <folder of name.mode.pdf> [report.json] [--expect-no-text]

For each sheet: reads the text back three ways, cuts each into questions, and checks. The ways: "copy" (the order the file
holds it: what most readers give for select and copy), "view" (put back in place by position) and "structure" (the tags a
screen reader follows, if the file has any). A failure says which reading has it.
  ORDER    every question of the sheet is there, once, in the sheet's order
  WORDS    every run of plain words of the question (prompt, directions, scenario, choices, givens, table, answers on a
           teacher's sheet) is there, unbroken and in order
  MATH     every letter and digit of its formulas is there (as a count: a fraction may be read top then bottom)
  LEAK     student sheet only. (1) an answer, solution, hint or feedback of the stored question is in its text and is not
           in what the question itself shows; (2) the sheet MODEL holds one; (3) letters or digits beyond the model's;
           (4) a teacher's heading; (5) an answer in a hidden place: alternative text, replaced text, title, notes, files
  HIDDEN   characters off the page, under 3 points, or in white
Exit 1 if any LEAK, or any other failure. A PDF with no text at all is reported as NO TEXT (exit 1 unless --expect-no-text).
"""
import collections, json, logging, os, re, subprocess, sys, unicodedata
from multiprocessing import Pool
import pypdf
logging.disable(logging.WARNING)

SYM = {r'\ell': 'l', r'\le': '≤', r'\leq': '≤', r'\ge': '≥', r'\geq': '≥', r'\lt': '<', r'\gt': '>', r'\cdot': '·', r'\times': '×', r'\div': '÷',
       r'\pm': '±', r'\ne': '≠', r'\neq': '≠', r'\infty': '∞', r'\pi': 'π', r'\cup': '∪', r'\cap': '∩', r'\approx': '≈', r'\circ': '°',
       r'\to': '→', r'\rightarrow': '→', r'\theta': 'θ', r'\alpha': 'α', r'\beta': 'β', r'\Delta': 'Δ', r'\triangle': '△', r'\angle': '∠'}
WORDCMD = {'sin', 'cos', 'tan', 'log', 'ln', 'min', 'max', 'det'}
def base(s):
    s = unicodedata.normalize('NFKC', str(s))
    for a, b in (('−', '-'), ('–', '-'), ('—', '-'), ('‐', '-'), ('‑', '-'), ('’', "'"), ('‘', "'"), ('“', '"'), ('”', '"'), ('<=', '≤'), ('>=', '≥'), ('⋅', '·'), ('∙', '·'), ('*', ''), ('\u200b', ''), ('\u2061', ''), ('\u2062', ''), ('⩽', '≤'), ('⩾', '≥'), ('\u00ad', '')): s = s.replace(a, b)
    return s
def delatex(s):
    s = re.sub(r'\\(?:text|mathrm|mathbf|operatorname|textbf|mathit)\s*\{([^{}]*)\}', r' \1 ', str(s))
    s = re.sub(r'\\(?:begin|end)\{[^}]*\}(\{[^}]*\})?', ' ', s)
    s = re.sub(r'\\(?:left|right|big|Big|bigl|bigr|displaystyle|quad|qquad|limits)(?![A-Za-z])\.?', ' ', s)
    s = re.sub(r'\\[A-Za-z]+', lambda m: SYM.get(m.group(0), ' ' + m.group(0)[1:] + ' ' if m.group(0)[1:] in WORDCMD else ' '), s)
    return re.sub(r'\\[,;:! ]', ' ', s).replace('\\$', '$').replace('\\%', '%').replace('{', ' ').replace('}', ' ').replace('$', ' ').replace('^', ' ').replace('_', ' ').replace('\\', ' ')
# "Function?: Yes" in the model is "Function? Yes" on the key: a colon after another mark is not printed.
squash = lambda s: re.sub(r'(?<=[?.=:!]):', '', re.sub(r'\s+', '', base(s))).lower()
flat = lambda s: squash(delatex(re.sub(r'(?<![A-Za-z\\])(?:sqrt|root)(?=\s*[(\[\d])', ' ', re.sub(r'(?<![A-Za-z\\])cbrt(?=\s*[(\[\d])', '∛', str(s)))))
# A root sign may be read back as a sign, a drawn line or its name, so the three names are left out on both sides.
tally = lambda f: collections.Counter(c for c in re.sub('sqrt|cbrt|root|φ|ϕ', '', f.replace('∛', '3').replace('∜', '4')) if c.isalnum())
alnum = lambda s: tally(flat(s))

ANSWER = re.compile(r'^(answer|answers|answerSummary|accepted\w*|correct\w*|expected\w*|solution\w*|workedSolution|explanation|reasoning|commonError|hints|supportHints|scaffold|misconceptions|optionRationales|attemptFeedback|validSchemes|match|grading|intervals|tableAnswers|completedTable|guidedNotes|gradingSpec)$')
def leaves(o, inside=False, key=''):
    if isinstance(o, dict):
        for k, v in o.items(): yield from leaves(v, inside or bool(ANSWER.match(k)), k)
    elif isinstance(o, list):
        for v in o: yield from leaves(v, inside, key)
    elif isinstance(o, (str, int, float)) and not isinstance(o, bool): yield inside, key, str(o)
def shown_and_answers(q):
    shown, answers = [], set(); numberline = str(q.get('type', '')).lower() == 'intervalnumberline'
    for inside, key, v in leaves(q):
        if numberline and key in ('inequality', 'inequalityText'): inside = True
        if inside:
            f = flat(v)
            # Short answers ("4", "x=2") are on every axis; rule (3) counts those. Ids and settings are not answers.
            if len(f) >= 5 and not re.fullmatch(r'[a-z]+([A-Z][a-z0-9]*)+|[a-z0-9]+([_-][a-z0-9]+)+', v): answers.add(f)
        else: shown.append(flat(v))
    return ' '.join(shown), answers

def pieces(value):
    """A line of the sheet as [(is_math, text)]. A dollar amount is not a formula."""
    out, at = [], 0; s = str(value or '')
    for m in re.finditer(r'\$\$(.+?)\$\$|\$ +([^$\n]+?) +\$|(?<!\\)\$(?=[^\s$])((?:\\\$|[^$])+?)(?<![\s\\])\$(?!\d)|\\\((.+?)\\\)|\\\[(.+?)\\\]', s, re.S):
        body = next(g for g in m.groups() if g)
        if m.group(3) and re.search(r'[A-Za-z]{4,} [A-Za-z]{2,}', re.sub(r'\\[A-Za-z]+(\{[^{}]*\})?', '', body)): continue
        out += [(False, s[at:m.start()]), (True, body)]; at = m.end()
    return [p for p in out + [(False, s[at:])] if p[1].strip()]
def part_lines(o):
    """The words of a question's parts (the worksheet lane's patches 4 to 10), in the order the sheet model holds them."""
    if isinstance(o, list):
        for v in o: yield from part_lines(v)
    elif isinstance(o, dict):
        if o.get('kind') == 'matrix' and isinstance(o.get('matrix'), dict): yield Letters(' '.join(v for _, k, v in leaves(o['matrix']) if k != 'kind'))
        if isinstance(o.get('mark'), str): yield Letters(o['mark'])
        if isinstance(o.get('label'), str): yield Letters(o['label'])
        if isinstance(o.get('text'), str): yield Letters(o['text']) if o.get('format') == 'ascii-math' else o['text']
        for k, v in o.items():
            if k == 'mapping': yield Letters(' '.join(str(x) for side in zip(*v) for x in dict.fromkeys(map(str, side))))  # a value drawn once however often it is used
            elif k == 'number': yield Letters(str(v))  # a numbered blank
            elif k == 'names' or (k == 'table' and isinstance(v, dict)): yield Letters(' '.join(x for _, _, x in leaves(v)))
            elif k not in ('graph', 'matrices'): yield from part_lines(v)
            elif k == 'matrices': yield from part_lines(v)
class Letters(str): """Set as a formula, or in cells: its letters and digits are counted, not its order."""
def lines_of(q, key=False):
    for k in ('directions', 'scenario', 'prompt'):
        # A scenario that is the prompt over again is printed once.
        if q.get(k) and not (k == 'scenario' and flat(q[k]) == flat(q.get('prompt') or '')): yield q[k]
    yield from (q.get('givens') or [])
    for c in q.get('choices') or []: yield f"{c['label']} "; yield c['text']
    for v in q.get('visuals') or []:
        t = v.get('table')
        if t:
            for c in t['columns']: yield c['label']
            for r in t['rows']: yield from (str(x) for x in (r.values() if isinstance(r, dict) else r) if x not in (None, ''))
    if not key: yield from part_lines(q.get('parts') or [])  # the compact key prints the answers, not the parts
    yield from (q.get('answerLines') or []); yield from (q.get('solutionLines') or [])

HEADINGS = ('solution / explanation', 'teacher use only', 'teacher copy', 'answer key')
def cut(text, model):
    """The text of each question. A question starts at its number beside the word QUESTION, in either order."""
    rest = text; out = []; missing = []
    marks = [(m.start(), m.end(), int(m.group(1) or m.group(2))) for m in re.finditer(r'(?<!\S)(\d{1,3})\s+QUESTION(?!\s*·)(?!\S)|(?<!\S)QUESTION\s+(\d{1,3})(?!\S)', text, re.I)]
    want = [(s['label'], q) for s in model['sections'] for q in s['questions']]
    at = 0; found = []
    for label, q in want:  # the next mark with this question's number; one unread mark does not spoil the rest
        k = next((j for j in range(at, min(at + 4, len(marks))) if marks[j][2] == q['number']), None)
        if k is None: missing.append(f"{label} {q['number']} (item {q['sourceIndex']})"); continue
        found.append((label, q, k)); at = k + 1
    # "Question · continued": the rest of the question it follows, not a new one.
    text = re.sub(r'(?<!\S)\d{1,3}\s+QUESTION\s*·\s*CONTINUED', lambda m: ' ' * len(m.group(0)), text, flags=re.I); rest = text
    ends = [m[0] for m in marks] + [len(text)]
    out = [(label, q, rest[marks[k][1]: ends[k + 1]]) for label, q, k in found]
    if len(marks) > len(want): missing.append(f'{len(marks) - len(want)} question marks too many')
    return out, missing
def furniture(text, model):
    who = [model['title'], model['studentName'] or 'Student', model['documentLabel']]
    text = re.sub(r'MathMaster\s*•[^\n]*\n?(\s*Page \d+ of \d+)?|Page \d+ of \d+', '\n', text)
    keep = []
    for line in text.split('\n'):
        f = squash(line)
        if f and f in {squash(w) for w in who} | {squash(who[0] + a) for a in who[1:]}: continue
        if any(f in (squash(s['label'] + ' · continued'), squash(s['label'])) for s in model['sections']): continue
        keep.append(line)
    return '\n'.join(keep)
DRAWN = {'blankGraph', 'graph', 'graphChoices', 'numberLine', 'mapping', 'figure', 'matrices'}
SPOKEN = re.compile(r'(the|minus|negative|plus|power|square|cube|cubed|squared|root|fraction|over|times|equals|of|and|open|close|parenthesis|absolute|value|less|than|greater|or|equal|to)+')
def hidden_strings(reader):
    seen = []
    meta = reader.metadata or {}; seen += [('title or property', str(v)) for v in meta.values()]
    for o in range(1, len(reader.xref_objStm) + sum(len(x) for x in reader.xref.values()) + 1):
        try: obj = reader.get_object(o)
        except Exception: continue
        if not isinstance(obj, dict): continue
        for k in ('/Alt', '/ActualText', '/E', '/Contents', '/TU', '/T', '/V', '/JS', '/URI', '/Desc', '/UF', '/Subj'):
            v = obj.get(k)
            if isinstance(v, (str, bytes)): seen.append(((k + ' of a formula') if obj.get('/S') == '/Formula' else k, v if isinstance(v, str) else v.decode('utf-16', 'ignore')))
        if obj.get('/Type') == '/EmbeddedFile' or '/EmbeddedFiles' in obj: seen.append(('a file inside', 'EMBEDDED'))
        if obj.get('/Type') == '/Metadata':
            try: seen.append(('metadata', obj.get_data().decode('utf-8', 'ignore')))
            except Exception: pass
    return seen
def odd_characters(path):
    import ctypes, pypdfium2, pypdfium2.raw as c
    n = collections.Counter(); pdf = pypdfium2.PdfDocument(path)
    for page in pdf:
        w, h = page.get_size(); t = page.get_textpage(); l, r, b, u = (ctypes.c_double() for _ in range(4)); rgba = [ctypes.c_uint() for _ in range(4)]
        for i in range(t.count_chars()):
            if chr(c.FPDFText_GetUnicode(t, i)).isspace() or c.FPDFText_IsGenerated(t, i) == 1: continue
            c.FPDFText_GetCharBox(t, i, l, r, b, u)
            if r.value <= l.value: continue
            m = c.FS_MATRIX(); c.FPDFText_GetMatrix(t, i, m); size = c.FPDFText_GetFontSize(t, i) * max(abs(m.d), abs(m.b))
            c.FPDFText_GetFillColor(t, i, *rgba)
            if r.value < 0 or l.value > w or u.value < 0 or b.value > h: n['off the page'] += 1
            elif size < 3: n['under 3 points'] += 1
            elif rgba[3].value < 26 or min(x.value for x in rgba[:3]) > 235: n['white or see-through'] += 1
    return dict(n)
def read(way, text, model, facts, student, allshown, F):
    parts, missing = cut(text, model); F[f'ORDER ({way})'] += missing
    if student:
        for h in HEADINGS:
            if squash(h) in squash(text) and squash(h) not in allshown: F[f'LEAK, a heading ({way})'].append(h)
    for label, q, part in parts:
        at = f"{label} {q['number']} (item {q['sourceIndex']})"; part = furniture(part, model); got = squash(part); pos = 0; want = collections.Counter()
        for line in lines_of(q, model['outputMode'] == 'answerKey'):
            want += alnum(line)
            for math, p in ([] if isinstance(line, Letters) else pieces(line)):
                if math: continue
                # A slash fraction in prose is stacked on paper, so words are matched between the numbers of one.
                for run in re.split(r'\S*\w\s*/\s*\w\S*|\S*[\^_\\]\S*', p):
                    f = squash(run)
                    if len(f) < 4: continue
                    k = got.find(f, pos)
                    if k < 0 and re.search(r'/|root\(|cbrt\(|\^', line):  # set as a stacked fraction or a root: its words only
                        if all(squash(w) in got for w in re.findall(r'[^\W\d_]{3,}', run) if w not in ('sqrt', 'cbrt', 'root')): continue
                    if k < 0: F[f"WORDS{'' if f not in got else ' out of order'} ({way})"].append(f'{at}: {run.strip()[:70]}')
                    else: pos = k
        have = tally(got); short = want - have
        if short: F[f'MATH ({way})'].append(f"{at}: missing {''.join(sorted(short.elements()))[:40]}")
        if student:
            shown, answers = facts[q['sourceIndex']]
            for a in answers:
                if a in got and a not in shown: F[f'LEAK ({way})'].append(f'{at}: {a[:60]}')
            drawn = ({v.get('kind') for v in q.get('visuals') or []} & DRAWN) | {'graph' for _, k, _ in leaves(q.get('parts') or []) if k in ('xMin', 'x')}
            extra = have - want - alnum('Given')
            for v in q.get('visuals') or []: extra -= alnum(json.dumps([v.get('note'), v.get('label'), v.get('domainLabel'), v.get('rangeLabel')]))
            if drawn: extra = collections.Counter({c: n for c, n in extra.items() if c.isalpha()}) - alnum(' '.join(x for _, _, x in leaves([q.get('visuals'), q.get('parts')]))) - alnum('xy' * 12 + 'Not drawn to scale')
            if extra: F[f'LEAK? more than the model ({way})'].append(f"{at}: {''.join(sorted(extra.elements()))[:40]}")
def check(job):
    entry, path = job; r = {'name': entry['name'], 'mode': entry['mode'], 'fail': collections.defaultdict(list)}; F = r['fail']; model = entry['model']
    if not model: r['skipped'] = entry['error']; return r
    if not os.path.exists(path): r['skipped'] = 'no PDF'; return r
    student = entry['mode'] == 'student'; raw = {e['sourceIndex']: e['question'] for e in entry['raw']}; facts = {i: shown_and_answers(q) for i, q in raw.items()}
    reader = pypdf.PdfReader(path); r['pages'] = len(reader.pages); r['bytes'] = os.path.getsize(path)
    run = lambda *c: subprocess.run(c, capture_output=True, text=True).stdout.replace('\f', '\n')
    readings = {'copy': run('pdftotext', '-raw', '-enc', 'UTF-8', path, '-')}
    r['chars'] = len(re.sub(r'\s', '', readings['copy'])); r['tagged'] = '/StructTreeRoot' in reader.trailer['/Root']; r['language'] = str(reader.trailer['/Root'].get('/Lang', ''))
    if r['tagged']: readings['structure'] = '\n'.join(m.group(1) for m in re.finditer(r'^\s*"(.*?)"$', run('pdfinfo', '-struct-text', path), re.M | re.S))
    for s in model['sections']:  # a choice among several shown is not an answer given away
        for q in s['questions']:
            for part in q.get('parts') or []:
                if len(part.get('choices') or []) > 1: facts[q['sourceIndex']] = (facts[q['sourceIndex']][0] + ' ' + ' '.join(flat(c.get('text', '')) for c in part['choices']), facts[q['sourceIndex']][1])
    if student:  # the sheet model itself, whatever the PDF holds
        for s in model['sections']:
            for q in s['questions']:
                shown, answers = facts[q['sourceIndex']]
                body = [flat(l) for l in lines_of(q)] + [flat(v) for _, _, v in leaves(q)]
                for a in answers:
                    if a not in shown and any(a in b for b in body): F['LEAK in the model'].append(f"{s['label']} {q['number']} (item {q['sourceIndex']}): {a[:60]}")
    allshown = ' '.join(f[0] for f in facts.values()) + ' '.join(flat(l) for s in model['sections'] for q in s['questions'] for l in lines_of(q)) if student else ''
    aloud = allshown.replace('≤', 'lessthanorequalto').replace('≥', 'greaterthanorequalto').replace('<', 'lessthan').replace('>', 'greaterthan')
    if student:
        for where, v in hidden_strings(reader):
            f = flat(v)
            for i, (_, answers) in facts.items():
                for a in answers:
                    # A formula read aloud says "minus" or "the square root"; those words alone are no answer.
                    # And "x < 600" on the sheet is "x is less than 600" aloud.
                    if 'of a formula' in where and (SPOKEN.fullmatch(a) or a in aloud): continue
                    if a in f and a not in allshown: F['LEAK in a hidden place'].append(f'{where}, item {i}: {a[:60]}')
            if v == 'EMBEDDED': F['LEAK in a hidden place'].append('a file is embedded')
            if any(h in v.lower() for h in HEADINGS): F['LEAK in a hidden place'].append(f'{where}: {v[:60]}')
    if r['chars'] == 0: F['NO TEXT'].append('the extractor returns nothing'); return r
    # By position is slow and gets lost round a graph: only for a file with no tags, or when asked for.
    if not r['tagged'] or '--view' in sys.argv: readings['view'] = run('pdftotext', '-enc', 'UTF-8', path, '-')
    for way, text in readings.items(): read(way, text, model, facts, student, allshown, F)
    odd = odd_characters(path) if student else None
    if odd: F['HIDDEN'].append(json.dumps(odd))
    return r
if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]; empty_ok = '--expect-no-text' in sys.argv; data = json.load(open(args[0]))
    only = next((a[7:] for a in sys.argv if a.startswith('--only=')), ''); data = [d for d in data if only in d['name'] + '.' + d['mode']]
    with Pool(4) as pool: rows = pool.map(check, [(e, f"{args[1]}/{e['name']}.{e['mode']}.pdf") for e in data], chunksize=2)
    if len(args) > 2: json.dump(rows, open(args[2], 'w'), indent=1)
    bad = 0
    for mode in ('student', 'teacher', 'answerKey'):
        m = [r for r in rows if r['mode'] == mode]; done = [r for r in m if 'pages' in r]
        if not done: continue
        print(f"{mode}: {len(done)} read, {len(m) - len(done)} not there; {sum(r['pages'] for r in done)} pages, {sum(r['bytes'] for r in done)} bytes, {sum(r['chars'] for r in done)} characters of text, {sum(r['tagged'] for r in done)} with structure, language {sorted({r['language'] for r in done})}")
        kinds = collections.Counter(k for r in m for k, v in r['fail'].items() for _ in v)
        for k, n in sorted(kinds.items()):
            print(f'   {k}: {n}, e.g.', next(f"{r['name']} {v[0]}" for r in m for kk, v in r['fail'].items() if kk == k and v)); bad += k != 'NO TEXT' or not empty_ok
    sys.exit(1 if bad else 0)
