// Turns Chrome's coverage of the built page into a table per source file.
import { appendFileSync } from 'node:fs';
import { script } from './chrome.js';

/** `takes` are the coverage results of every page that was opened. A line counts if any page ran it. */
export function summarize(takes) {
  const ran = new Uint8Array(script.length);
  for (const functions of takes) {
    const one = new Uint8Array(script.length);
    // Outer functions first, and within one, outer blocks first, so the innermost range wins.
    const ranges = functions.flatMap((f) => f.ranges).sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset);
    for (const r of ranges) one.fill(r.count ? 1 : 0, r.startOffset, r.endOffset);
    for (let i = 0; i < ran.length; i++) ran[i] |= one[i];
  }
  return [...script.matchAll(/^\$modules\["([^"]+)"\] = \(\(\) => \{\n([\s\S]*?)\nreturn \{.*\};\n\}\)\(\);$/gm)].map((m) => {
    let at = m.index + m[0].indexOf('\n') + 1;
    const missed = [];
    let total = 0;
    m[2].split('\n').forEach((line, i) => {
      const code = line.trim();
      if (code && !/^(\/\/|\/?\*)/.test(code) && !/^[)\]}'`;,]+$/.test(code)) {
        total++;
        for (let j = 0; j < line.length; j++) if (line[j].trim() && !ran[at + j]) { missed.push(i + 1); break; }
      }
      at += line.length + 1;
    });
    return { file: m[1], total, missed, percent: (100 * (total - missed.length)) / total };
  }).sort((a, b) => a.file.localeCompare(b.file));
}

export function report(files) {
  const total = files.reduce((n, f) => n + f.total, 0);
  const missed = files.reduce((n, f) => n + f.missed.length, 0);
  const all = (100 * (total - missed)) / total;
  const rows = files.map((f) => `| ${f.file} | ${f.percent.toFixed(1)}% | ${f.missed.join(', ')} |`);
  const table = ['| Page code run in Chrome | Lines | Not fully run |', '| --- | --- | --- |', ...rows, `| **All** | **${all.toFixed(1)}%** | |`].join('\n');
  console.log(`\n${table}\n`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${table}\n\n`);
  return all;
}
