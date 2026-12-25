// Proves the course works on the real Rust Playground: every solution must pass and every
// untouched starter must not. The Playground is a free shared service, so this goes slowly.
//   npm run verify              solutions
//   npm run verify -- starters  starters
//   npm run verify -- solutions ownership   only lessons whose id contains "ownership"
import { fileURLToPath } from 'node:url';
import { makeChecker } from '../src/check.js';
import { parseCourse } from '../src/parse.js';
import { runRust } from '../src/playground.js';
import { readCourseFiles } from './course.js';

const [what = 'solutions', only = ''] = process.argv.slice(2);
if (!['solutions', 'starters'].includes(what)) throw new Error('Say "solutions" or "starters"');
const { files, sources, puzzles } = readCourseFiles(fileURLToPath(new URL('..', import.meta.url)));
const lessons = parseCourse(files, sources, puzzles).lessons.filter((l) => l.id.includes(only));
const checkLesson = makeChecker(runRust);
const queue = [...lessons];
let bad = 0;

async function worker() {
  for (let lesson = queue.shift(); lesson; lesson = queue.shift()) {
    const report = [];
    let ok = false;
    try {
      const r = await checkLesson(lesson, what === 'solutions' ? lesson.solution : lesson.starter);
      ok = r.passed === (what === 'solutions');
      if (!ok) report.push(JSON.stringify(r.checks, null, 2));
      // Compile errors must have been understood well enough to show the learner.
      if (r.run.diagnostics.some((d) => d.message === 'The code could not be built')) { ok = false; report.push('  unreadable compiler output'); }
      if (what === 'solutions') report.push(...r.run.diagnostics.map((d) => `  ${d.level}: ${d.message}`));
    } catch (e) { ok = false; report.push(`  ${e.message}`); }
    if (!ok) bad++;
    console.log([`${ok ? 'ok  ' : 'FAIL'} ${lesson.id}`, ...report].join('\n'));
  }
}
await Promise.all([worker(), worker(), worker()]);
console.log(`\n${lessons.length} ${what} checked, ${bad} problem(s)`);
process.exit(bad ? 1 : 0);
