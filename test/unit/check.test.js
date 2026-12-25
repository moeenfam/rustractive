import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { explainFailure, makeChecker, withTests } from '../../src/check.js';

const lesson = (more = {}) => ({ require: [], output: null, tests: null, ...more });
const ran = (stdout = '', more = {}) => ({ stage: 'run', ok: true, stdout, stderr: '', note: '', diagnostics: [], ...more });
const broken = (message) => ({ stage: 'compile', ok: false, stdout: '', stderr: '', note: '', diagnostics: [{ level: 'warning', message: 'w' }, { level: 'error', message }] });
/** A checker whose runner gives `run` for the program and `tested` for the hidden tests. */
const check = (l, code, run, tested) => makeChecker(async (_code, o) => (o?.tests ? tested : run))(l, code);
const named = (r, label) => r.checks.find((c) => c.label === label);

describe('grading', () => {
  test('stops at the first problem when the code does not compile', async () => {
    const r = await check(lesson({ output: 'x' }), 'code', broken('bad type'));
    assert.deepEqual([r.passed, r.checks.length, r.checks[0].detail], [false, 1, 'bad type']);
  });
  test('compares output, forgiving spaces at the ends of lines', async () => {
    assert.equal((await check(lesson({ output: 'a\nb' }), '', ran('a  \r\nb\n\n'))).passed, true);
    const r = await check(lesson({ output: 'a\nb' }), '', ran('a\nB'));
    assert.equal(r.passed, false);
    assert.deepEqual([named(r, 'Prints the expected output').expected, named(r, 'Prints the expected output').actual], ['a\nb', 'a\nB']);
  });
  test('a crash fails, and shows why', async () => {
    const r = await check(lesson({ output: 'a' }), '', ran('a', { ok: false, stderr: 'panicked\n' }));
    assert.equal(named(r, 'Program finishes without crashing').detail, 'panicked');
    assert.equal(r.passed, false);
  });
  test('rules can demand or forbid something, and ignore comments', async () => {
    const need = lesson({ require: [{ regex: /\bmut\b/, message: 'Uses mut' }] });
    assert.equal((await check(need, 'let mut x = 1;', ran())).passed, true);
    assert.equal((await check(need, '// let mut x\n/* mut */ let x = 1;', ran())).passed, false);
    assert.equal((await check(need, 'let s = "// not a comment"; let mut x = 1;', ran())).passed, true);
    const ban = lesson({ require: [{ regex: /clone/, forbid: true, message: 'No clone' }] });
    assert.equal((await check(ban, 'x.clone()', ran())).passed, false);
    assert.equal((await check(ban, 'x // no clone', ran())).passed, true);
    assert.equal((await check(ban, "let q = '\"'; // no clone", ran())).passed, true);
    assert.equal((await check(ban, "let q = '\\''; x.clone()", ran())).passed, false);
    assert.equal((await check(ban, 'let s = "no clone"; let r = r#"a "clone" b"#;', ran())).passed, true);
    assert.equal((await check(ban, '/* a /* b /* c */ */ clone */ x', ran())).passed, true);
    assert.equal((await check(ban, '/* a /* b */ c */ x.clone() /* d */', ran())).passed, false);
    assert.equal((await check(ban, 'let r = r#"a " b"#; x.clone()', ran())).passed, false);
  });
  test('hidden tests that do not compile mean a name or type is wrong', async () => {
    const r = await check(lesson({ tests: 't' }), '', ran(), broken('no function `f`'));
    assert.equal(named(r, 'Names and types match the instructions').detail, 'no function `f`');
  });
  test('a mistake in the learner\'s own test gives its line', async () => {
    const tested = { ...broken('x'), diagnostics: [{ level: 'error', message: 'no function `g`', line: 7 }] };
    const r = await check(lesson({ tests: 't' }), '', ran(), tested);
    assert.equal(named(r, 'Your tests compile').detail, 'Line 7: no function `g`');
    assert.equal(r.passed, false);
  });
  test('hidden tests become readable checks', async () => {
    const out = 'test course_checks::zero_is_fine ... ok\ntest course_checks::overflow_panics - should panic ... ok\ntest course_checks::adds ... FAILED\n';
    const r = await check(lesson({ tests: 't' }), '', ran(), ran(out, { ok: false }));
    assert.deepEqual(r.checks.slice(1).map((c) => [c.label, c.ok]), [['Zero is fine', true], ['Overflow panics', true], ['Adds', false]]);
    assert.equal(r.passed, false);
  });
  test('hidden tests that never finish are reported', async () => {
    const slow = await check(lesson({ tests: 't' }), '', ran(), ran('', { ok: false, note: 'too slow' }));
    assert.equal(named(slow, 'Tests finish').detail, 'too slow');
    const aborted = await check(lesson({ tests: 't' }), '', ran(), ran('', { ok: false, stderr: 'stack overflow' }));
    assert.equal(named(aborted, 'Tests finish').detail, 'stack overflow');
  });
  test('a hidden test without a result is never a pass', async () => {
    const two = lesson({ tests: '#[test] fn adds() { a(); }\n#[test]\n#[should_panic] fn zero_is_fine() { b(); }' });
    const adds = 'test course_checks::adds ... ok\n';
    const crashed = await check(two, '', ran(), ran(adds, { ok: false, stderr: 'stack overflow\nerror: test failed, to rerun pass `--bin playground`\n\nCaused by:\n  more' }));
    assert.equal(crashed.passed, false);
    assert.match(named(crashed, 'Tests finish').detail, /before these were done: Zero is fine\n\nstack overflow$/);
    assert.equal((await check(two, '', ran(), ran(adds))).passed, false); // the code called exit(0)
    assert.equal((await check(two, '', ran(), ran(`${adds}test course_checks::zero_is_fine - should panic ... ok\n`))).passed, true);
  });
});

describe('explaining a failed test', () => {
  const code = 'fn f(n: i32) -> i32 { n }\nfn main() {}';
  const userLines = 2;
  /** What Rust prints when the assert at `find` fails. */
  function explain(tests, find, message) {
    const source = withTests(code, tests);
    const at = source.indexOf(find);
    const line = source.slice(0, at).split('\n').length;
    const column = at - source.lastIndexOf('\n', at - 1);
    return explainFailure(`\nthread 't' panicked at src/main.rs:${line}:${column}:\n${message}\nnote: run with \`RUST_BACKTRACE=1\`\n`, source, userLines);
  }
  const differ = (left, right) => `assertion \`left == right\` failed\n  left: ${left}\n right: ${right}`;

  test('assert_eq shows what was tried, expected and returned', () => {
    assert.equal(explain('#[test] fn a() { assert_eq!(f(1), 2); }', 'assert_eq', differ(1, 2)), 'Tried:    f(1)\nExpected: 2\nGot:      1');
  });
  test('commas inside brackets, strings and characters do not confuse it', () => {
    assert.match(explain('#[test] fn a() { assert_eq!(g((1, 2), "a,b", \',\'), 2); }', 'assert_eq', differ(1, 2)), /Tried: {4}g\(\(1, 2\), "a,b", ','\)\n/);
  });
  test('setup lines are shown, earlier asserts are not', () => {
    const text = explain('#[test] fn a() { let x = f(3); assert_eq!(x, 3); assert_eq!(x + 1, 9); }', 'assert_eq!(x + 1', differ(4, 9));
    assert.equal(text, 'Tried:    let x = f(3);\n          x + 1\nExpected: 9\nGot:      4');
  });
  test('assert reads as true or false', () => {
    assert.equal(explain('#[test] fn a() { assert!(ok(1)); }', 'assert!', 'assertion failed: ok(1)'), 'Tried:    ok(1)\nExpected: true\nGot:      false');
    assert.equal(explain('#[test] fn a() { assert!(!ok(1)); }', 'assert!', 'assertion failed: !ok(1)'), 'Tried:    ok(1)\nExpected: false\nGot:      true');
  });
  test('other panics inside a test keep their message', () => {
    assert.equal(explain('#[test] fn a() { f(1).unwrap(); }', 'f(1)', 'called unwrap on None'), 'called unwrap on None');
    assert.equal(explain('#[test] fn a() { assert_eq!(f(1), 2); }', 'assert_eq', 'odd message'), 'odd message');
  });
  test('a panic in the learner\'s own code gives their line', () => {
    const at = (m) => explainFailure(`thread 't' panicked at src/main.rs:1:5:\n${m}`, withTests(code, ''), userLines);
    assert.equal(at('boom'), 'Your code stopped on line 1:\nboom');
    assert.equal(at('assertion failed: x'), 'Your test stopped on line 1:\nassertion failed: x');
  });
  test('text without a panic is passed on', () => assert.equal(explainFailure(' hm \n', '', 1), 'hm'));
});
