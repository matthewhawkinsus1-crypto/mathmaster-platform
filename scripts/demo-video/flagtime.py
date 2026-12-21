#!/usr/bin/env python3
"""Where the amber "Balance not restored" chip is on screen in each Shot 1 student take (seconds into the clip)."""
import glob, subprocess, sys, os
import numpy as np
clips = sorted(glob.glob(os.path.join(os.path.dirname(__file__), '../../demo-video/clips/shot1-student-balance-take*.mp4')))
for clip in clips:
    # 10 fps, 480x270 greyscale-free RGB frames
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', clip, '-vf', 'fps=10,scale=480:270', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    frames = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 270, 480, 3).astype(int)
    # the chip's pale-amber fill (about 253,243,208) and the amber rule under the board (about 175,110,0)
    amber = ((np.abs(frames[..., 0] - 175) < 30) & (np.abs(frames[..., 1] - 110) < 30) & (frames[..., 2] < 60)).sum(axis=(1, 2))
    on = np.where(amber > 120)[0]
    # the first run of consecutive frames
    if not len(on): print(os.path.basename(clip), 'flag not found'); continue
    start = on[0]; end = start
    for index in on[1:]:
        if index - end <= 2: end = index
        else: break
    print(f'{os.path.basename(clip)}: flagged state on screen from {start/10:.1f}s to {(end+1)/10:.1f}s (held {(end+1-start)/10:.1f}s)')
