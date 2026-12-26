// Answers that differ from the solution: good ones must pass, and wrong ones must fail for the right reason.
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { makeChecker } from '../../src/check.js';
import { runRust } from '../../src/playground.js';
import { course } from '../support/course.js';
import { fakeFetch } from '../support/playground.js';

const realFetch = globalThis.fetch;
before(() => { globalThis.fetch = fakeFetch; });
after(() => { globalThis.fetch = realFetch; });
const check = makeChecker(runRust);

/** The solution with one part replaced. */
function answer(id, from, to) {
  const lesson = course.byId.get(id);
  const code = lesson.solution.replace(from, () => to);
  assert.notEqual(code, lesson.solution, 'the solution no longer contains this part');
  return [lesson, code];
}

const GOOD = [
  ['ownership/moving', /(\w+)\.clone\(\)/, 'String::clone(&original)'],
  ['ownership/borrowing', 'fn main() {', "// no clone needed\nfn main() {\n    let _quote = '\"'; // no clone"],
  ['ownership/borrowing', 'fn main() {', 'fn main() {\n    let _note = "no clone needed";'],
  ['variables-and-types/let-and-mut', /lives -= 1|lives = lives - 1/, 'lives = (lives - 1)'],
  ['modules-and-tests/modules', /use climate::Thermostat;([\s\S]*)Thermostat::new/, 'fn main() {\n    let t = climate::Thermostat::new'],
  ['modules-and-tests/writing-tests', /(fn main[\s\S]*?\n}\n)([\s\S]*)/, '#[test]\nfn centuries() { assert!(!is_leap_year(1900)); }\n#[test]\nfn fourth() { assert!(is_leap_year(2000)); }\n\nfn main() {\n    println!("1900: {}", is_leap_year(1900));\n    println!("2024: {}", is_leap_year(2024));\n}\n'],
  ['closures-and-iterators/consuming-iterators', 'prices.iter().zip(quantities)', 'std::iter::zip(prices, quantities)'],
  ['error-handling/question-mark', /let width: u32 = [\s\S]*?Ok\(.*\)/, 'let width = width.parse::<u32>();\n    let height: u32 = height.parse().map_err(|e| Box::new(e) as Box<dyn Error>)?;\n    Ok(width? * height)'],
  ['how-rust-works/compiling', '    minutes *', '    if minutes == 0 { return 0; }\n    minutes *'],
  ['how-rust-works/inside-a-file', 'use std::', 'use core::'],
  ['concurrency/threads', /fn parallel_sums[\s\S]*?\n}\n/, 'fn start(l: Vec<i32>) -> thread::JoinHandle<i32> { thread::spawn(move || l.iter().sum()) }\nfn finish(h: thread::JoinHandle<i32>) -> i32 { h.join().unwrap() }\nfn parallel_sums(lists: Vec<Vec<i32>>) -> Vec<i32> {\n    let handles: Vec<_> = lists.into_iter().map(start).collect();\n    handles.into_iter().map(finish).collect()\n}\n'],
  ['concurrency/threads', /let mut sums[\s\S]*?\n    sums\n/, 'handles.into_iter().map(|h| h.join().unwrap()).collect()\n'],
  ['concurrency/threads', /let mut handles[\s\S]*?\n    sums\n/, 'let handles: Vec<_> = lists.into_iter().map(|l| thread::spawn(move || l.iter().sum::<i32>())).collect();\n    handles.into_iter().map(|h| h.join().unwrap()).collect()\n'],
  ['how-rust-works/many-files', /^[\s\S]*$/, 'mod legs { pub fn step(position: i32) -> i32 { position + 1 } }\nmod battery { pub fn drain(charge: u32) -> u32 { charge.saturating_sub(5) } }\nfn main() { println!("At {}, with {}% left", legs::step(4), battery::drain(100)); }'], // one file, as saved before there were more
];

const WRONG = [
  ['how-rust-works/many-files', 'mod battery;\n', '', 'Code compiles'],
  ['how-rust-works/many-files', 'pub fn step', 'fn step', 'Code compiles'],
  ['functions-and-flow/loops', /fn countdown_steps[\s\S]*?\n}/, 'fn countdown_steps(n: u32) -> u32 { if n == 1 { 1 } else { 1 + countdown_steps(n / 2) } }', 'Tests finish'],
  ['functions-and-flow/if-expressions', /age < 4 \{\s*0/, 'age < 4 { std::process::exit(0)', 'Tests finish'],
  ['modules-and-tests/writing-tests', 'assert!(!is_leap_year(1900))', 'assert!(!is_leapyear(1900))', 'Your tests compile'],
  ['modules-and-tests/writing-tests', /(fn main[\s\S]*?\n}\n)([\s\S]*)/, '#[test]\nfn other() { assert!(!is_leap_year(2023)); }\n#[test]\nfn fourth() { assert!(is_leap_year(2000)); }\n\nfn main() {\n    println!("1900: {}", is_leap_year(1900));\n    println!("2024: {}", is_leap_year(2024));\n}\n', 'Tests 1900'],
  ['ownership/borrowing', 'chars().count()', 'len()', 'Counts letters not bytes'],
  ['error-handling/custom-errors', 'chars().count()', 'len()', 'Counts characters not bytes'],
  ['closures-and-iterators/consuming-iterators', 'chars().count()', 'len()', 'Longest word counts characters'],
  ['error-handling/question-mark', 'height.parse()?', 'height.parse().unwrap_or(0)', 'Uses `?` for each side as well'],
  ['concurrency/channels', /thread::spawn\([\s\S]*?\}\);/, 'tx.send(id * 10).unwrap();', 'Starts threads'],
  ['concurrency/shared-state', /let counter[\s\S]*?\n    total\n/, 'threads * times\n', 'Starts threads'],
  ['concurrency/threads', /let mut handles[\s\S]*?\n    sums\n/, 'lists.into_iter().map(|l| thread::spawn(move || l.iter().sum::<i32>()).join().unwrap()).collect()\n', 'Starts every thread before waiting for one'],
  ['concurrency/threads', /let mut handles[\s\S]*?\n    sums\n/, 'let mut sums = Vec::new();\n    for list in lists {\n        let h = thread::spawn(move || list.iter().sum::<i32>());\n        sums.push(h.join().unwrap());\n    }\n    sums\n', 'Starts every thread before waiting for one'],
  ...['list.into_iter().sum::<i32>()', '{ let mut total = 0; for n in list { total += (n + (0)); } total }'].map((body) => ['concurrency/threads', /let mut handles[\s\S]*?\n    sums\n/,
    `let mut sums = Vec::new();\n    for list in lists { let h = thread::spawn(move || ${body}); sums.push(h.join().unwrap()); }\n    sums\n`, 'Starts every thread before waiting for one']),
];

describe('other answers', { concurrency: true }, () => {
  for (const [i, [id, from, to]] of GOOD.entries()) {
    test(`good ${i + 1}: ${id}`, async () => {
      const r = await check(...answer(id, from, to));
      assert.deepEqual(r.checks.filter((c) => !c.ok), []);
    });
  }
  for (const [i, [id, from, to, label]] of WRONG.entries()) {
    test(`wrong ${i + 1}: ${id}`, async () => {
      const r = await check(...answer(id, from, to));
      assert.equal(r.passed, false);
      assert.ok(r.checks.some((c) => c.label === label && !c.ok), JSON.stringify(r.checks));
    });
  }
});
