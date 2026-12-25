// Grades a lesson: source rules, printed output, then hidden Rust tests.
// It is given the function that runs code, so another runner can take the Playground's place.

/** The learner's code with the lesson's hidden tests added after it. */
export const withTests = (code, tests) => `${code}\n#[cfg(test)]\nmod course_checks {\n#[allow(unused_imports)]\nuse super::*;\n${tests}\n}\n`;

const norm = (s) => s.replace(/\r/g, '').split('\n').map((l) => l.trimEnd()).join('\n').trim();
// Rust allows a comment inside a comment. Three levels are plenty.
let comment = String.raw`/\*(?:(?!/\*|\*/)[\s\S])*\*/`;
for (let i = 0; i < 2; i++) comment = String.raw`/\*(?:(?!/\*|\*/)[\s\S]|${comment})*\*/`;
const PARTS = new RegExp(String.raw`\b(?:b|c)?r(#*)"[\s\S]*?"\1|"(?:\\[\s\S]|[^"\\])*"|'(?:\\.|[^'\\])'|${comment}|//[^\n]*`, 'g');

/** The code without its comments, and with its text blanked out unless `text` is true. */
const stripComments = (s, text) => s
  .replace(PARTS, (m) => (m[0] === '/' ? ' ' : text ? m : '""'));
const label = (name) => {
  const words = name.split('::').pop().replaceAll('_', ' ');
  return words[0].toUpperCase() + words.slice(1);
};

/** Split Rust source on a separator, ignoring any inside brackets, strings or characters. */
function splitTop(text, separator) {
  const parts = [''];
  let depth = 0;
  for (const [t] of text.matchAll(/"(?:\\[\s\S]|[^"\\])*"|'(?:\\.|[^'\\])'|[\s\S]/g)) {
    if ('([{'.includes(t)) depth++;
    if (')]}'.includes(t)) depth--;
    if (depth < 0) break; // the bracket that closes the whole expression
    if (t === separator && depth === 0) parts.push('');
    else parts[parts.length - 1] += t;
  }
  return parts.map((p) => p.trim()).filter(Boolean);
}

/** Turn a panic into: what was tried, what was expected, what the code gave. */
export function explainFailure(raw, source, userLines) {
  const m = raw.match(/panicked at (?:src\/)?main\.rs:(\d+):(\d+):\n([\s\S]*)/);
  if (!m) return raw.trim();
  const line = Number(m[1]);
  const message = m[3].replace(/^note: run with .*$/gm, '').trim();
  if (line <= userLines) {
    // Either the learner's own test failed, or their code panicked while being checked.
    return `${/^assertion/.test(message) ? 'Your test' : 'Your code'} stopped on line ${line}:\n${message}`;
  }
  const lines = source.split('\n');
  const before = lines.slice(0, line - 1).join('\n') + '\n' + [...lines[line - 1]].slice(0, m[2] - 1).join('');
  const call = source.slice(before.length).match(/^(assert(?:_eq)?)!\(/);
  if (!call) return message;
  const args = splitTop(source.slice(before.length + call[0].length), ',');
  const body = before.slice(before.indexOf('{', before.lastIndexOf('#[test]')) + 1);
  const setup = splitTop(body, ';').filter((s) => !s.startsWith('assert')).map((s) => `${s};`);
  const tried = [...setup, args[0]].join('\n          ');
  if (call[1] === 'assert') {
    // assert!(!f(x)) reads better as: f(x), expected false.
    const negated = args[0].startsWith('!');
    return `Tried:    ${[...setup, args[0].slice(negated ? 1 : 0)].join('\n          ')}\nExpected: ${!negated}\nGot:      ${negated}`;
  }
  const values = message.match(/\n {2}left: ([\s\S]*?)\n right: ([\s\S]*)$/);
  return values ? `Tried:    ${tried}\nExpected: ${values[2]}\nGot:      ${values[1]}` : message;
}

function parseTests(stdout, source, userLines) {
  const details = {};
  for (const m of stdout.matchAll(/^---- (\S+) stdout ----\n([\s\S]*?)(?=^---- |^failures:$)/gm)) {
    details[m[1]] = explainFailure(m[2], source, userLines);
  }
  return [...stdout.matchAll(/^test (\S+)(?: - should panic)? \.\.\. (ok|FAILED)/gm)]
    .map(([, name, r]) => ({ name, label: label(name), ok: r === 'ok', detail: details[name] ?? '' }));
}

/** The hidden tests that never gave a result, for example because the program was cut short. */
function unfinished(tests, results) {
  const finished = new Set(results.map((t) => t.name));
  return [...tests.matchAll(/#\[test\][^{]*?\bfn\s+(\w+)/g)].map((m) => m[1]).filter((name) => !finished.has(`course_checks::${name}`));
}

export const makeChecker = (runRust) => async function checkLesson(lesson, code) {
  const [run, tested] = await Promise.all([
    runRust(code),
    lesson.tests ? runRust(code, { tests: lesson.tests }) : null,
  ]);
  const checks = [];
  const compiled = run.stage === 'run';
  checks.push({
    label: 'Code compiles', ok: compiled,
    detail: compiled ? '' : run.diagnostics.find((d) => d.level === 'error')?.message ?? '',
  });
  if (!compiled) return { passed: false, checks, run };

  for (const r of lesson.require) {
    // Text that only mentions a forbidden word doesn't use it.
    const hit = r.regex.test(stripComments(code, !r.forbid));
    checks.push({ label: r.message, ok: r.forbid ? !hit : hit, detail: '' });
  }
  if (!run.ok) {
    checks.push({ label: 'Program finishes without crashing', ok: false, detail: run.note || run.stderr.trim() });
  } else if (lesson.output !== null) {
    const ok = norm(run.stdout) === norm(lesson.output);
    checks.push({
      label: 'Prints the expected output', ok, detail: '',
      ...(ok ? {} : { expected: norm(lesson.output), actual: norm(run.stdout) }),
    });
  }
  if (tested) {
    if (tested.stage === 'compile') {
      // The program itself compiled, so an error on a line of the learner's is in a test they wrote.
      const errors = tested.diagnostics.filter((d) => d.level === 'error');
      const own = errors.find((d) => d.line);
      checks.push(own
        ? { label: 'Your tests compile', ok: false, detail: `Line ${own.line}: ${own.message}` }
        : { label: 'Names and types match the instructions', ok: false, detail: errors[0]?.message ?? '' });
    } else {
      const results = parseTests(tested.stdout, withTests(code, lesson.tests), code.split('\n').length);
      checks.push(...results.map(({ name, ...shown }) => shown));
      const missing = unfinished(lesson.tests, results);
      if (tested.note || missing.length || (!tested.ok && results.every((t) => t.ok))) {
        const stopped = missing.length ? `Your code ended the program before these were done: ${missing.map(label).join(', ')}` : '';
        checks.push({ label: 'Tests finish', ok: false, detail: tested.note || [stopped, tested.stderr.replace(/^error: test failed[\s\S]*/m, '').trim()].filter(Boolean).join('\n\n') });
      }
    }
  }
  return { passed: checks.every((c) => c.ok), checks, run };
};
