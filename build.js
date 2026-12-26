// Builds index.html, the whole course in one file, and favicon.svg, its icon. Both are ready for GitHub Pages.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { Script } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { readCourseFiles } from './scripts/course.js';
import { COUNTER, counterUrl } from './src/counter.js';
import { favicon } from './src/crab.js';
import { parseCourse } from './src/parse.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => readFileSync(path.join(root, f), 'utf8');

/** A tiny bundler: each module becomes a function, its imports become variables. */
function bundle(file, done = new Set(), order = []) {
  if (done.has(file)) return order;
  done.add(file);
  const names = [];
  const code = read(file)
    .replace(/^import \{([^}]+)\} from '(\.[^']+)';$/gm, (_, what, from) => {
      const dep = path.normalize(path.join(path.dirname(file), from));
      bundle(dep, done, order);
      return `const {${what}} = $modules[${JSON.stringify(dep)}];`;
    })
    .replace(/^export ((?:async )?function|const) (\w+)/gm, (_, kind, name) => { names.push(name); return `${kind} ${name}`; });
  const left = code.match(/^(?:import|export)\b.*$/m);
  if (left) throw new Error(`${file}: cannot bundle "${left[0]}"`);
  order.push(`$modules[${JSON.stringify(file)}] = (() => {\n${code}\nreturn { ${names.join(', ')} };\n})();`);
  return order;
}

/** The finished page, as text. */
export function buildPage() {
  const script = `'use strict';\nconst $modules = {};\n${bundle('src/main.js').join('\n')}`;
  if (/<\/script|<!--/i.test(script)) throw new Error('The script contains text that would end it early');
  new Script(script); // throws on a syntax error, so a broken page is never written
  const source = readCourseFiles(root);
  const course = parseCourse(source.files, source.sources, source.puzzles); // also stops the build if a lesson is incomplete
  const data = JSON.stringify(source).replaceAll('<', '\\u003c');
  const hash = createHash('sha256').update(script).digest('base64');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; img-src ${["'self'", counterUrl(COUNTER)].filter(Boolean).join(' ')}; connect-src https://play.rust-lang.org; base-uri 'none'; form-action 'none'">
<title>Rustractive: learn Rust by solving puzzles</title>
<meta name="description" content="A free, interactive Rust course in your browser: ${course.lessons.length} short puzzles with instant feedback, from Hello World to building your own Vec.">
<link rel="icon" type="image/svg+xml" href="favicon.svg">
<style>
${read('src/style.css')}</style>
</head>
<body>
<noscript><p style="padding:24px">This interactive course needs JavaScript. You can read <a href="https://doc.rust-lang.org/book/">the official Rust book</a> without it.</p></noscript>
<script type="application/json" id="course-data">${data}</script>
<script>${script}</script>
</body>
</html>
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = buildPage();
  writeFileSync(path.join(root, 'index.html'), html);
  writeFileSync(path.join(root, 'favicon.svg'), favicon);
  console.log(`index.html: ${Math.round(Buffer.byteLength(html) / 1024)} KB`);
}
