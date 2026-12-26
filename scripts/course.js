// Reads the course from disk, for the build and the checks: the text of the lessons from
// course/, and their Rust code from puzzles/<chapter>/<lesson>/. A puzzle with several files has
// folders called starter and solution, with a main.rs in each.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { joinFiles } from '../src/files.js';

export function readCourseFiles(root) {
  const read = (...f) => readFileSync(path.join(root, ...f), 'utf8');
  const list = (...dir) => readdirSync(path.join(root, ...dir)).filter((f) => !f.startsWith('.')).sort();
  const puzzles = {};
  for (const chapter of list('puzzles')) {
    for (const lesson of list('puzzles', chapter)) {
      puzzles[`${chapter}/${lesson}`] = Object.fromEntries(list('puzzles', chapter, lesson)
        .map((f) => (f.endsWith('.rs')
          ? [f.slice(0, -3), read('puzzles', chapter, lesson, f)]
          : [f, joinFiles(new Map(list('puzzles', chapter, lesson, f).map((name) => [name, read('puzzles', chapter, lesson, f, name)])))])));
    }
  }
  return {
    files: list('course').filter((f) => f.endsWith('.md')).map((file) => ({ file, text: read('course', file) })),
    sources: JSON.parse(read('course', 'sources.json')),
    puzzles,
  };
}
