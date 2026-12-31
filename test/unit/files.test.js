// Projects with several files: saved as one text, sent as one file, and explained per file.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { MAIN, assemble, joinFiles, project as rules, splitFiles } from '../../src/files.js';

const project = (files) => joinFiles(new Map(Object.entries(files)));

describe('a saved project', () => {
  test('comes back exactly, with main.rs first', () => {
    const files = { 'main.rs': 'mod b;\n\n', 'b.rs': '', 'a/c.rs': '\nfn x() {}' };
    const text = project(files);
    assert.deepEqual(Object.fromEntries(splitFiles(text)), files);
    assert.equal([...splitFiles(text).keys()][0], MAIN);
  });
  test('with one file is just its code', () => {
    assert.equal(project({ 'main.rs': 'fn main() {}\n' }), 'fn main() {}\n');
    assert.equal(splitFiles('').get(MAIN), '');
  });
  test('is not split by code that looks like a mark', () => {
    const files = splitFiles(project({ 'main.rs': '//- src/x.rs\nfn main() {}' }));
    assert.deepEqual([...files], [[MAIN, ' //- src/x.rs\nfn main() {}']]);
  });
});

describe('one file made of many', () => {
  test('puts each module in its place, also inside folders', () => {
    const { flat, used, at } = assemble(project({
      'main.rs': 'mod a; // first\nfn main() {}', 'a.rs': 'pub mod b;\nfn f() {}', 'a/b.rs': 'fn g() {}', 'c/mod.rs': '', 'extra.rs': '',
    }));
    assert.equal(flat, 'mod a {\npub mod b {\nfn g() {}\n}\nfn f() {}\n} // first\nfn main() {}');
    assert.deepEqual([...used], ['main.rs', 'a.rs', 'a/b.rs']);
    assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map((n) => `${at(n).file}:${at(n).line}`), ['main.rs:1', 'a.rs:1', 'a/b.rs:1', 'a.rs:1', 'a.rs:2', 'main.rs:1', 'main.rs:2']);
  });
  test('finds mod.rs, and leaves out what is not code or has no file', () => {
    const { flat, used } = assemble(project({ 'main.rs': '// mod c;\nconst T: &str = "mod c;";\nmod gone;\nmod in_here { mod c; }\nmod c;', 'c/mod.rs': '// c' }));
    assert.equal(flat, '// mod c;\nconst T: &str = "mod c;";\nmod gone;\nmod in_here { mod c; }\nmod c {\n// c\n}');
    assert.deepEqual([...used], ['main.rs', 'c/mod.rs']);
  });
  test('sends a file with a missing bracket on its own', () => {
    const { flat, place } = assemble(project({ 'main.rs': 'mod a;\nfn main() {}', 'a.rs': "const C: char = '{';\nfn f() {\n" }));
    assert.equal(flat, "const C: char = '{';\nfn f() {\n");
    assert.equal(place(2), 'line 2 of a.rs');
  });
  test('sends a file with an unfinished text or comment on its own too', () => {
    for (const bad of ['fn f() { println!("hi); }', '/* fn f() {}']) assert.equal(assemble(project({ 'main.rs': 'mod a;\nfn main() {}', 'a.rs': bad })).flat, bad);
    for (const good of ["const C: [char; 3] = ['🦀','{','\\u{7b}'];", "const Q: char = '\"';", "fn f<'a>(x: &'a str) -> &'a str { x }"]) {
      assert.match(assemble(project({ 'main.rs': 'mod a;\nfn main() {}', 'a.rs': good })).flat, /fn main/, good);
    }
  });
  test('adds each file once, so a small project cannot become huge', () => {
    assert.equal(assemble(project({ 'main.rs': 'mod a; mod a;\nmod main;', 'a.rs': '' })).flat, 'mod a {\n\n} mod a {}\nmod main;');
  });
  test('looks in the folder of an inline module', () => {
    assert.equal(assemble(project({ 'main.rs': 'mod a { pub mod b; }\nfn f() { mod b; }', 'a/b.rs': 'x', 'b.rs': '' })).flat, 'mod a { pub mod b {\nx\n} }\nfn f() { mod b; }');
  });
  test('leaves test files out of a normal run', () => {
    const code = project({ 'main.rs': '#[cfg(test)]\nmod tests;\nfn main() {}', 'tests.rs': 'fn broken( {' });
    assert.match(assemble(code, { tests: false }).flat, /fn main/);
    assert.equal(assemble(code).flat, 'fn broken( {');
  });
  test('hides the bracket it adds, and leaves what a program prints alone', () => {
    const { relocate, rename } = assemble(project({ 'main.rs': 'mod a;', 'a.rs': 'use x' }));
    assert.equal(relocate(' --> main.rs:2:6\n  |\n2 | use x\n  |      ^ help\n3 | }\n  | - unexpected token'), ' --> a.rs:1:6\n  |\n1 | use x\n  |      ^ help');
    assert.equal(rename('3 + 4 = 7'), '3 + 4 = 7');
  });
  test('gives messages the names and lines of the learner', () => {
    const { relocate } = assemble(project({ 'main.rs': 'mod a;\n\nfn main() { a::f(); }', 'a.rs': '\n\nfn f() {}' }));
    assert.equal(relocate(' --> main.rs:7:16\n  |\n7 | fn main() { a::f(); }\n1 | mod a {\n4 | fn f() {}\n  | ^^^'),
      ' --> main.rs:3:16\n  |\n3 | fn main() { a::f(); }\n1 | mod a;\n ::: a.rs:3\n3 | fn f() {}\n  | ^^^');
    assert.equal(relocate('  --> main.rs:4:1\n   |\n 4 | fn f() {}'), '  --> a.rs:3:1\n   |\n 3 | fn f() {}');
    assert.equal(relocate("thread 'main' panicked at main.rs:4:1:"), "thread 'main' panicked at a.rs:3:1:");
  });
});

test('a new file needs a name that Rust accepts and that is still free', () => {
  const files = new Map([[MAIN, ''], ['legs.rs', ''], ['arm/mod.rs', '']]);
  const name = (typed, current = '') => rules.checkName(typed, { files, current });
  assert.deepEqual(name(' src/battery.rs '), { name: 'battery.rs', problem: '' });
  assert.deepEqual(name('body/head'), { name: 'body/head.rs', problem: '' });
  assert.match(name('My File').problem, /small letters/);
  assert.match(name('legs').problem, /already a file/);
  assert.match(name('arm').problem, /same module as arm\/mod\.rs/);
  assert.equal(name('legs', 'legs.rs').problem, '');
  assert.deepEqual([...rules.used('mod legs;\n//- src/legs.rs\n//- src/other.rs\n')], [MAIN, 'legs.rs']);
});
