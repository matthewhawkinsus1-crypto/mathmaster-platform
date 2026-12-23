#!/usr/bin/env python3
"""Replays one job of a CI workflow as its file writes it, behind a sealed network of its own.
  ci-job.py <checkout> <workflow.yml> <job> [matrix index]      (REAL_MODULES=<real node_modules>, OUT=<folder>)
Every run gets a new network namespace with loopback only, and its own copy-on-write node_modules, so two may run side by side.
First a real Firebase host must refuse a call from Node and from a page (prove.mjs); no proof, no run.
`uses:` steps (checkout, set-up, uploads) are left out. Prints each step's name and exit code."""
import os, re, subprocess, sys, time, yaml, itertools, fcntl, socket, struct, tempfile
tree, wf, job = sys.argv[1:4]; index = int(sys.argv[4]) if len(sys.argv) > 4 else 0
OUT = os.environ['OUT']; REAL = os.environ['REAL_MODULES']; HERE = os.path.dirname(os.path.abspath(__file__))
if os.environ.get('CI_JOB_SEALED') != '1':
    env = {k: v for k, v in os.environ.items() if not re.search('proxy|JAVA_TOOL|NODE_OPTIONS|GOOGLE_APP|CLOUDSDK', k, re.I)}
    os.execvpe('unshare', ['unshare', '-n', '-m', 'python3', os.path.abspath(__file__), *sys.argv[1:]], {**env, 'CI_JOB_SEALED': '1'})
s = socket.socket(); fcntl.ioctl(s, 0x8914, struct.pack('16sh', b'lo', 0x49)); s.close()
names = [l.split(':')[0].strip() for l in open('/proc/net/dev').readlines()[2:]]
if names != ['lo']: sys.exit(f'not sealed: {names}')
for real in (REAL, REAL.replace('/node_modules', '/functions/node_modules')):
    box = tempfile.mkdtemp(prefix='ci-', dir=OUT); [os.mkdir(f'{box}/{d}') for d in ('up', 'work')]
    subprocess.run(['mount', '-t', 'overlay', 'overlay', '-o', f'lowerdir={real},upperdir={box}/up,workdir={box}/work', real], check=True)
label = f"{job}{'-' + str(index) if len(sys.argv) > 4 else ''}"; log = open(f'{OUT}/{label}.log', 'w')
proof = subprocess.run(['node', f'{HERE}/prove.mjs'], capture_output=True, text=True, env={**os.environ, 'REQUEST_LOG': f'{OUT}/{label}-proof.jsonl'}); log.write(proof.stdout + proof.stderr); log.flush()
if proof.returncode or 'block holds' not in proof.stdout: sys.exit('block not proved, nothing run')
doc = yaml.safe_load(open(f'{tree}/.github/workflows/{wf}')); spec = doc['jobs'][job]
m = (spec.get('strategy') or {}).get('matrix') or {}; axes = {k: v for k, v in m.items() if k not in ('include', 'exclude')}
rows = [dict(zip(axes, c)) for c in itertools.product(*axes.values())] if axes else (m.get('include') or [{}]); row = rows[index]
def fill(text):
    def one(hit):
        value = {'matrix': row}
        path = hit[1].strip().split('.')
        if path[0] != 'matrix': return os.environ.get('FILL_' + re.sub(r'\W', '_', hit[1].strip()), '')
        for key in path: value = value.get(key, '') if isinstance(value, dict) else ''
        return str(value)
    return re.sub(r'\$\{\{(.*?)\}\}', one, str(text))
env = {**os.environ, 'CI': 'true', 'GITHUB_OUTPUT': '/dev/null', 'GITHUB_STEP_SUMMARY': '/dev/null', 'GITHUB_ENV': f'{OUT}/{label}.env', 'RUNNER_TEMP': f'{OUT}'}
bad = 0; print(f'== {wf} {label} {row if row else ""} of {len(rows)}', flush=True)
for step in spec['steps']:
    if 'run' not in step: continue
    name = step.get('name') or step['run'][:60]; here = {**env, **{k: fill(v) for d in (doc.get('env'), spec.get('env'), step.get('env')) for k, v in (d or {}).items()}}
    if here.get('PLAYWRIGHT_MODULE') == 'playwright': here['PLAYWRIGHT_MODULE'] = '/opt/node22/lib/node_modules/playwright/index.mjs'
    when = fill(step.get('if', '')) if 'matrix' in str(step.get('if', '')) else str(step.get('if', ''))
    if bad and not re.search(r'always|cancelled', when): print(f'  not run  {fill(name)}'); continue
    if re.search(r'^\s*failure\(\)', when) and not bad: continue
    log.write(f'\n##### {fill(name)}\n'); log.flush(); t = time.time()
    code = subprocess.run(['bash', '-e', '-o', 'pipefail', '-c', fill(step['run'])], cwd=os.path.join(tree, step.get('working-directory') or (spec.get('defaults') or {}).get('run', {}).get('working-directory', '')), env=here, stdout=log, stderr=log, stdin=subprocess.DEVNULL).returncode
    bad = bad or code; print(f'  exit {code}  {time.time() - t:4.0f}s  {fill(name)}', flush=True)
print(f'== {label} exit {1 if bad else 0}', flush=True); subprocess.run(['pkill', '-TERM', '--ns', str(os.getpid()), '--nslist', 'net', '-f', 'vite|java|firebase']); sys.exit(1 if bad else 0)
