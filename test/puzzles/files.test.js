// Projects with several files say the same as the real compiler does with real separate files.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { makeChecker } from '../../src/check.js';
import { joinFiles } from '../../src/files.js';
import { runRust } from '../../src/playground.js';
import { fakeFetch } from '../support/playground.js';

const realFetch = globalThis.fetch;
before(() => { globalThis.fetch = fakeFetch; });
after(() => { globalThis.fetch = realFetch; });
const project = (files) => joinFiles(new Map(Object.entries(files)));

/** The first error of the real compiler, as `file:line message`. */
async function rustc(files) {
  const dir = mkdtempSync(path.join(tmpdir(), 'rustractive-files-'));
  try {
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
      writeFileSync(path.join(dir, name), text);
    }
    const out = await new Promise((done) => {
      execFile('rustc', ['--edition', '2024', '--emit=metadata', '--error-format=json', '--out-dir', dir, 'main.rs'], { cwd: dir }, (_, _out, err) => done(err));
    });
    const error = out.split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l)).find((d) => d.level === 'error');
    const span = error?.spans.find((s) => s.is_primary);
    return error ? `${span.file_name}:${span.line_start} ${error.message}` : 'fine';
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const MAIN = 'mod a;\n\nfn main() {\n    a::f();\n}\n';
const CASES = {
  'a program that works': { 'main.rs': MAIN, 'a.rs': 'pub fn f() {}\n' },
  'a private function': { 'main.rs': MAIN, 'a.rs': 'fn f() {}\n' },
  'a wrong type in the second file': { 'main.rs': MAIN, 'a.rs': '//! About\n\npub fn f() {\n    let _x: i32 = "";\n}\n' },
  'a missing quote': { 'main.rs': 'mod a;\nfn main() {\n    a::f();\n    println!("hi");\n}\n', 'a.rs': 'pub fn f() {\n    println!("hi);\n}\n' },
  'a comment without an end': { 'main.rs': MAIN, 'a.rs': 'pub fn f() {}\n/* oops\n' },
  'a missing bracket': { 'main.rs': MAIN, 'a.rs': 'pub fn f() {\n' },
  'a bracket too many': { 'main.rs': MAIN, 'a.rs': 'pub fn f() {}\n}\n' },
  'a missing semicolon at the end': { 'main.rs': MAIN, 'a.rs': 'pub fn f() {}\nuse std::fmt' },
  'a missing semicolon after mod': { 'main.rs': 'mod a\n\nfn main() {}\n', 'a.rs': '' },
  'a file that is not loaded': { 'main.rs': 'fn main() {\n    a::f();\n}\n', 'a.rs': 'pub fn f() {}\n' },
  'a module twice': { 'main.rs': `mod a;\n${MAIN}`, 'a.rs': 'pub fn f() {}\n' },
  'a folder': { 'main.rs': MAIN, 'a.rs': 'mod b;\npub fn f() { b::g(); nope(); }\n', 'a/b.rs': 'pub fn g() {}\n' },
  'a file inside an inline module': { 'main.rs': 'mod a { pub mod b; }\nfn main() { a::b::g(); }\n', 'a/b.rs': 'pub fn g() {}\n' },
  'brackets that are characters': { 'main.rs': MAIN, 'a.rs': "pub fn f() {\n    let _c = ['🦀','{'];\n    let _d = '\\u{7b}';\n}\n" },
  'a broken file that is only for tests': { 'main.rs': '#[cfg(test)]\nmod tests;\nfn main() {}\n', 'tests.rs': 'fn x( {\n' },
};

describe('several files', { concurrency: true }, () => {
  for (const [name, files] of Object.entries(CASES)) {
    test(name, async () => {
      const [real, run] = await Promise.all([rustc(files), runRust(project(files))]);
      const error = run.diagnostics.find((d) => d.level === 'error');
      const ours = error ? `${error.file ?? 'main.rs'}:${error.line} ${error.message}` : 'fine';
      // In the joined file, a bracket follows where the learner's file ends, so only the place is the same.
      if (name === 'a missing semicolon at the end') assert.equal(ours.split(' ')[0], real.split(' ')[0]);
      else assert.equal(ours, real);
    });
  }
  test('a crash and failed tests name the right file and line', async () => {
    const check = makeChecker(runRust);
    const lesson = { require: [], output: null, tests: '#[test] fn works() { a::f(); }' };
    const detail = async (a, label) => (await check(lesson, project({ 'main.rs': 'mod a;\nfn main() {}\n', 'a.rs': a }))).checks.find((c) => c.label === label).detail;
    const own = (body) => `pub fn f() {}\n#[test]\nfn mine() {\n    ${body}\n}\n`;
    const details = await Promise.all([
      detail('pub fn f() {\n    panic!("no");\n}\n', 'Works'), detail(own('assert_eq!(1, 2);'), 'Mine'), detail(own('nope();'), 'Your tests compile'),
    ]);
    assert.match(details[0], /^Your code stopped on line 2 of a\.rs/);
    assert.match(details[1], /^Your test stopped on line 4 of a\.rs/);
    assert.match(details[2], /^Line 4 of a\.rs: /);
  });
  test('what a program prints stays as it is, except the place of a crash', async () => {
    const run = await runRust(project({ 'main.rs': MAIN, 'a.rs': 'pub fn f() {\n    eprintln!("3 + 4 = 7");\n    panic!("no");\n}\n' }));
    assert.match(run.stderr, /^3 \+ 4 = 7$/m);
    assert.match(run.stderr, /panicked at a\.rs:3:5/);
  });
});
