// Projects with several files. The Playground takes one file, so the others are put inside it, and
// what the compiler says is turned back to the learner's own files and lines.
// A project is saved as one text, in which a line such as `//- src/legs.rs` starts the next file.
export const MAIN = 'main.rs';
const MARK = /^\/\/- src\/((?!main\.rs$)[\w/]+\.rs)$/;

/** The files in a saved text, by name. Text without any marks is just main.rs. */
export function splitFiles(code) {
  const files = new Map([[MAIN, []]]);
  let lines = files.get(MAIN);
  for (const line of code.split('\n')) {
    const mark = line.match(MARK);
    if (mark) files.set(mark[1], lines = []);
    else lines.push(line);
  }
  return new Map([...files].map(([name, text]) => [name, text.join('\n')]));
}

export function joinFiles(files) {
  // A line that looks like a mark would split the file, so it gets a space in front.
  const text = (name) => files.get(name).replace(/^(?=\/\/- src\/[\w/]+\.rs$)/gm, ' ');
  const others = [...files.keys()].filter((name) => name !== MAIN).sort();
  return [text(MAIN), ...others.map((name) => `//- src/${name}\n${text(name)}`)].join('\n');
}

// Rust allows a comment inside a comment. Three levels are plenty.
let comment = String.raw`/\*(?:(?!/\*|\*/)[\s\S])*\*/`;
for (let i = 0; i < 2; i++) comment = String.raw`/\*(?:(?!/\*|\*/)[\s\S]|${comment})*\*/`;
/** Finds text, characters and comments, in which nothing counts as code. */
export const NOT_CODE = new RegExp(String.raw`\b(?:b|c)?r(#*)"[\s\S]*?"\1|"(?:\\[\s\S]|[^"\\])*"|'(?:\\u\{[^}]*\}|\\x..|\\.|[^'\\])'|${comment}|//[^\n]*`, 'gu');
const onlyCode = (text) => text.replace(NOT_CODE, (m) => m.replace(/[^\n]/g, ' '));

/** Whether every bracket, text and comment in a file also ends there. */
function isWhole(code) {
  if (/"|\/\*/.test(code)) return false; // what is left of a text or comment without an end
  const open = [];
  for (const [b] of code.matchAll(/[()[\]{}]/g)) {
    if ('([{'.includes(b)) open.push(b);
    else if (open.pop() !== { ')': '(', ']': '[', '}': '{' }[b]) return false;
  }
  return !open.length;
}

/**
 * Makes one file of a project: `mod legs;` becomes `mod legs { ... }`, as the compiler does itself.
 * Returns that text, the files that are part of the program, and ways to get back to the learner's files.
 * Without `tests`, it leaves out files that are only for tests, which the compiler doesn't read either.
 */
export function assemble(code, { tests = true } = {}) {
  const files = splitFiles(code);
  if (files.size === 1) return { flat: code, used: new Set([MAIN]), at: (line) => ({ line }), place: (line) => `line ${line}`, rename: (text) => text, relocate: (text) => text };
  const used = new Set();
  let flat = '';
  let origin = []; // for each line of `flat`, where it comes from
  let broken = null;
  function add(name, dir) {
    const text = files.get(name);
    const clean = onlyCode(text);
    used.add(name);
    if (!isWhole(clean)) broken ??= name;
    let line = 1;
    let from = 0;
    const inside = []; // the names of the modules around this place, or null for other brackets
    const copy = (to) => {
      for (const c of text.slice(from, to)) if (c === '\n') origin.push({ file: name, line: ++line });
      flat += text.slice(from, to);
      from = to;
    };
    origin.push({ file: name, line });
    for (const m of clean.matchAll(/\bmod\s+(\w+)\s*([;{])|[{}]/g)) {
      if (m[0] === '}') { inside.pop(); continue; }
      if (m[2] !== ';') { inside.push(m[1] ?? null); continue; }
      const own = [dir, ...inside.map((n) => `${n}/`), m[1]].join('');
      const child = [`${own}.rs`, `${own}/mod.rs`].find((f) => f !== MAIN && files.has(f));
      if (!child || inside.includes(null)) continue; // the compiler explains that this file is missing
      if (!tests && /#\[cfg\(test\)\]\s*(?:pub\s+)?$/.test(clean.slice(0, m.index))) continue;
      copy(m.index + m[0].length - 1);
      if (used.has(child)) { // the compiler explains that this module exists twice
        flat += ' {}';
        from++;
        continue;
      }
      origin.at(-1).opens = true;
      flat += ' {\n';
      add(child, `${own}/`);
      flat += '\n}';
      origin.push({ file: name, line, closes: true });
      from++; // the semicolon
    }
    copy(text.length);
  }
  add(MAIN, '');
  if (broken) {
    // A missing bracket would confuse all files after it. On its own, the compiler finds it in the right place.
    flat = files.get(broken);
    origin = flat.split('\n').map((_, i) => ({ file: broken, line: i + 1 }));
  }
  const at = (line) => origin[line - 1] ?? { file: MAIN, line };
  const rename = (text) => text.replace(/\bmain\.rs:(\d+)/g, (_, n) => `${at(Number(n)).file}:${at(Number(n)).line}`);
  /** For messages of the compiler, which also show numbered lines of code. */
  function relocate(text) {
    let here = null;
    let hidden = false;
    return text.split('\n').flatMap((l) => {
      const shown = l.match(/^( *\d+ *)([|+~-].*)$/); // a line of code with its number, on either side of its column
      if (!shown) {
        const arrow = l.match(/^ *(?:-->|:::) main\.rs:(\d+)/);
        if (arrow) here = at(Number(arrow[1])).file;
        if (hidden && /^ +\| .*[-^]/.test(l)) return []; // points at a line that isn't shown
        return rename(l);
      }
      const { file, line, opens, closes } = at(parseInt(shown[1], 10));
      hidden = Boolean(closes) && shown[2].trim() === '| }';
      if (hidden) return []; // a bracket that the learner never wrote
      const width = shown[1].length;
      const number = shown[1][0] === ' ' ? `${String(line).padStart(width - 1)} ` : String(line).padEnd(width);
      const row = number + (opens ? shown[2].replace(/ \{$/, ';') : shown[2]);
      if (file === here) return row;
      here = file;
      return [`${' '.repeat(width - 1)}::: ${file}:${line}`, row];
    }).join('\n');
  }
  return { flat, used, at, place: (line) => `line ${at(line).line} of ${at(line).file}`, rename, relocate };
}

/** The other name that a module's file can have: legs.rs or legs/mod.rs. */
const twin = (name) => (name.endsWith('/mod.rs') ? name.replace(/\/mod\.rs$/, '.rs') : name.replace(/\.rs$/, '/mod.rs'));

/** What the editor needs to know about projects with several files. */
export const project = {
  main: MAIN,
  folder: 'src',
  example: 'battery.rs',
  split: splitFiles,
  join: joinFiles,
  used: (code) => assemble(code).used,
  /** Completes the name that a learner typed, and says what is wrong with it. `current` is the file's name until now. */
  checkName(typed, { files, current }) {
    const name = `${typed.trim().replace(/^src\//, '').replace(/\.rs$/, '')}.rs`;
    const problem = !/^([a-z_][a-z0-9_]*\/)*[a-z_][a-z0-9_]*\.rs$/.test(name) ? 'Use small letters, numbers and _, and start with a letter. For example: battery.rs'
      : files.has(name) && name !== current ? `There is already a file called ${name}.`
        : files.has(twin(name)) && twin(name) !== current ? `This would be the same module as ${twin(name)}. Keep one of the two.` : '';
    return { name, problem };
  },
};
