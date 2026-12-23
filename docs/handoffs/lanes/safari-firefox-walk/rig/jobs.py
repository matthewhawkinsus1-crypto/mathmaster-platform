"""The browser drivers as CI runs them: each command with its own arguments and settings. Prints JSON.
python3 jobs.py <checkout>. A shard is dropped (the whole driver runs); a value GitHub fills in is dropped."""
import json, pathlib, re, sys, yaml
tree = pathlib.Path(sys.argv[1]); scripts = json.loads((tree / 'package.json').read_text())['scripts']; jobs = {}
for flow in sorted((tree / '.github/workflows').glob('*.yml')):
    doc = yaml.safe_load(flow.read_text()) or {}
    for job in (doc.get('jobs') or {}).values():
        stubbed = any('tests/browser/emulator/vite.config.mjs' in str(s.get('run') or '') and '5199' in str(s.get('run') or '') for s in job.get('steps') or [])
        for step in job.get('steps') or []:
            run = str(step.get('run') or ''); run = re.sub(r'npm run ([\w:-]+)', lambda m: scripts.get(m[1], m[0]), run)
            env = {k: str(v) for part in (doc.get('env'), job.get('env'), step.get('env')) for k, v in (part or {}).items() if '${{' not in str(v)}
            for m in re.finditer(r'((?:\b[A-Z][A-Z0-9_]*=\S+ +)*)node (tests/browser/[\w/.-]+\.mjs)([^\n"&|;>]*)', run):
                args = [a for a in re.sub(r'\S*\$\{\{.*?\}\}\S*', '', m[3]).split() if a != '\\']
                mine = {**env, **dict(p.split('=', 1) for p in m[1].split())}
                server = 'school' if 'TEACHER_HARNESS_ORIGIN' in mine else 'plain' if '5199' in mine.get('AUDIT_ORIGIN', '') else 'own'
                keep = {k: v for k, v in mine.items() if not re.match(r'PLAYWRIGHT|CHROMIUM|AUDIT_ORIGIN|TEACHER_HARNESS_ORIGIN|CI$|NODE', k)}
                jobs.setdefault((m[2], *args), {'file': m[2], 'args': args, 'env': keep, 'server': server, 'audit': 5197 if stubbed else 5199, 'flow': flow.name, 'emulator': 'emulators:exec' in run})
print(json.dumps(list(jobs.values())))
