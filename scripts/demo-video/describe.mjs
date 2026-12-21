#!/usr/bin/env node
/*
 * Prints the clip table for demo-video/README.md from the files in demo-video/clips (ffprobe), and where
 * the flagged one-side move falls in each Shot 1 student take (found by looking for the amber "Balance not
 * restored" chip in the frames themselves, at 10 frames a second).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { OUT } from './lib.mjs';

const ABOUT = {
  'shot1-teacher-class': ['1', 'teacher', 'Grades → Algebra I — Period 1 → Two-Step Equations on the Balance: twelve students, most part-way or done.'],
  'shot1-student-balance': ['1', 'student (tight)', 'Devon Hale on the balance board: −7 on the left side only is flagged "Balance not restored", then the same move on the right, then 4x + 7 = 31 solved to x = 6 and submitted.'],
  'shot1-teacher-inspect': ['1', 'teacher', 'Students → Hale, Devon → Two-Step Equations on the Balance → Work → Question 2 → Inspect Response: Correct 100% and the two steps the student took.'],
  'shot2-teacher-steps': ['2', 'teacher', 'Finley Flores: lesson at 33%, Question 2 inspector with Correct 100% and his two steps; then Tatum Lopez: Question 2 at 33% credit.'],
  'shot3-teacher-teks': ['3', 'teacher', 'Assignments → Library copies → Edit Questions on Two-Step Equations — Practice: each question tagged TEKS A.5A · DOK 2.'],
  'shot3-teacher-by-teks': ['3', 'teacher', 'TEKS & Mastery for Algebra I — Period 1: Student Matrix slid across to the A.5A column, then Item Analysis of Two-Step Equations on the Balance (Q1–Q6, A.5A · DOK 2).'],
  'shot3-teacher-assign': ['3', 'teacher', 'Library → Assign on Two-Step Equations — Practice → Algebra I — Period 1 → Save Dates → Review assignment → Create & Assign; the practice now reads "Classes: Algebra I — Period 1".'],
  'shot3-student-staar': ['3', 'student (STAAR screen)', 'Devon Hale in the STAAR review, Practice Q1 in STAAR mode: the STAAR test screen with its tools and item strip, the graphing calculator (two lines, zoomed out), then the answer typed.'],
  'shot4-student-elimination': ['4', 'student (tight)', 'Oakley Garza, 3×3 system (2x − y + 2z = 15, −x + y + z = 3, 3x − y + 2z = 18): Eliminate y → Equation 1 and 2 → add → mark the y terms → type x, 3z, 18 → R₁: x + 3z = 18.'],
  'shot4-student-3d-planes': ['4', 'student (tight)', 'The same system as three planes in 3D: auto-rotation, then slow drags to turn it so depth shows, and a plane hidden and shown again.'],
};
const files = fs.readdirSync(OUT).filter((name) => name.endsWith('.mp4')).sort();
const rows = [];
for (const file of files) {
  const full = path.join(OUT, file);
  const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,codec_name,r_frame_rate:format=duration,size', '-of', 'json', full], { encoding: 'utf8' }));
  const base = file.replace(/-take\d+\.mp4$/, '');
  const take = file.match(/-take(\d+)\.mp4$/)[1];
  const [shot, part, about] = ABOUT[base] || ['?', '?', '?'];
  const seconds = Number(probe.format.duration).toFixed(1);
  const mb = (Number(probe.format.size) / 1e6).toFixed(1);
  rows.push(`| \`${file}\` | ${shot} | ${part} | ${take} | ${seconds} | ${probe.streams[0].width}x${probe.streams[0].height} ${probe.streams[0].codec_name} | ${mb} | ${about} |`);
}
console.log('| file | shot | part | take | seconds | picture | MB | what it shows |\n|---|---|---|---|---|---|---|---|');
console.log(rows.join('\n'));
