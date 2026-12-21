#!/usr/bin/env python3
"""Lists the near-white 'Loading your MathMaster workspace…' flashes (the app reloading between pages) in each clip, so the editor can trim them."""
import glob, subprocess, numpy as np, os
for clip in sorted(glob.glob(os.path.join(os.path.dirname(__file__), '../../demo-video/clips/*.mp4'))):
    raw = subprocess.run(['ffmpeg','-v','error','-i',clip,'-vf','fps=10,scale=192:108,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    fr = np.frombuffer(raw,dtype=np.uint8).reshape(-1,108,192).astype(float)
    flash = (fr.mean(axis=(1,2)) > 240) & (fr.std(axis=(1,2)) < 10)
    runs=[]; start=None
    for i,f in enumerate(list(flash)+[False]):
        if f and start is None: start=i
        if not f and start is not None: runs.append(f'{start/10:.1f}–{i/10:.1f}s'); start=None
    if runs: print(os.path.basename(clip), ', '.join(runs))
