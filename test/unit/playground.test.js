import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterEach, describe, test } from 'node:test';
import { API, runRust, shareRuns } from '../../src/playground.js';
import { CASES } from '../fixtures/record.js';

const replies = JSON.parse(readFileSync(new URL('../fixtures/replies.json', import.meta.url), 'utf8'));
const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

let sent;
const answer = (status, body) => {
  globalThis.fetch = async (url, options) => {
    sent = { url, ...options, body: JSON.parse(options.body) };
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });
  };
};
function replay(name) {
  const [code, tests = null] = CASES[name];
  answer(replies[name].status, replies[name].body);
  return runRust(code, { tests });
}

describe('reading real Playground replies', () => {
  test('a program that works', async () => {
    const r = await replay('hello');
    assert.deepEqual([r.stage, r.ok, r.stdout, r.stderr, r.note, r.diagnostics], ['run', true, 'hi\n', '', '', []]);
    assert.equal(typeof r.elapsedMs, 'number');
    assert.equal(sent.url, API);
    assert.equal(sent.body.edition, '2024');
    assert.equal(sent.body.tests, false);
  });
  test('compile errors keep their code, line and explanation', async () => {
    const r = await replay('two errors');
    assert.deepEqual([r.stage, r.ok], ['compile', false]);
    assert.deepEqual(r.diagnostics.map((d) => [d.level, d.code, d.line, d.column]), [['error', 'E0425', 4, 20], ['error', 'E0308', 2, 18]]);
    assert.match(r.diagnostics[1].rendered, /--> main\.rs:2:18/);
    assert.doesNotMatch(r.diagnostics[1].rendered, /For more information|could not compile/);
  });
  test('a syntax error has no code', async () => {
    const [d] = (await replay('syntax error')).diagnostics;
    assert.deepEqual([d.code, d.line], [null, 2]);
  });
  test('a warning does not stop the program', async () => {
    const r = await replay('warning');
    assert.deepEqual([r.ok, r.stdout, r.diagnostics.length, r.diagnostics[0].level], [true, 'ok\n', 1, 'warning']);
  });
  test('a panic keeps what was printed before it', async () => {
    const r = await replay('panic');
    assert.deepEqual([r.stage, r.ok, r.stdout], ['run', false, 'before\n']);
    assert.match(r.stderr, /panicked at main\.rs:4:21/);
  });
  test('a program that prints compiler-like text is not mistaken for the compiler', async () => {
    const r = await replay('misleading stderr');
    assert.deepEqual([r.ok, r.diagnostics, r.stderr], [true, [], 'error: fake\n    Finished `x`\n']);
  });
  test('an endless loop and a busy Playground look the same, so the note covers both', async () => {
    const r = await replay('endless loop');
    assert.deepEqual([r.stage, r.ok], ['run', false]);
    assert.match(r.note, /loop that never ends.*Playground is busy/);
  });
  test('too much output', async () => {
    assert.match((await replay('too much output')).note, /printed far too much/);
  });
  test('hidden tests are added after the code', async () => {
    assert.equal((await replay('tests pass')).ok, true);
    assert.equal(sent.body.tests, true);
    assert.match(sent.body.code, /mod course_checks \{[\s\S]*fn doubles/);
  });
  test('an error inside the hidden tests has no line in the learner\'s code', async () => {
    const r = await replay('tests do not compile');
    assert.equal(r.stage, 'compile');
    assert.equal(r.diagnostics[0].line, null);
  });
});

describe('when the Playground cannot help', () => {
  test('no connection', async () => {
    globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
    await assert.rejects(runRust('fn main() {}'), /Could not reach the Rust Playground.*Your code is still here/);
  });
  test('too many requests', async () => {
    answer(429, 'slow down');
    await assert.rejects(runRust('fn main() {}'), /too many requests/);
  });
  test('an unknown failure', async () => {
    answer(502, '<html>Bad gateway</html>');
    await assert.rejects(runRust('fn main() {}'), /could not run this just now/);
  });
  test('a reply in an unknown shape', async () => {
    answer(200, { hello: 1 });
    await assert.rejects(runRust('fn main() {}'), /could not run this just now/);
  });
  test('a build failure without a readable message still shows something', async () => {
    answer(200, { success: false, stdout: '', stderr: 'the linker fell over' });
    const r = await runRust('fn main() {}');
    assert.deepEqual([r.stage, r.diagnostics[0].level, r.diagnostics[0].rendered], ['compile', 'error', 'the linker fell over']);
  });
});

describe('sharing a Run with the next Check', () => {
  const setup = (ok = true) => {
    const calls = [];
    return { calls, runs: shareRuns(async (code, options) => { calls.push([code, options?.tests ?? null]); return { ok }; }) };
  };
  test('Check reuses the same code once', async () => {
    const { calls, runs } = setup();
    await runs.run('a');
    await runs.forCheck('a');
    assert.equal(calls.length, 1);
    await runs.forCheck('a');
    assert.equal(calls.length, 2);
  });
  test('changed code runs again', async () => {
    const { calls, runs } = setup();
    await runs.run('a');
    await runs.forCheck('b');
    await runs.forCheck('a');
    assert.deepEqual(calls.map((c) => c[0]), ['a', 'b', 'a']);
  });
  test('a failed run is never reused', async () => {
    const { calls, runs } = setup(false);
    await runs.run('a');
    await runs.forCheck('a');
    assert.equal(calls.length, 2);
  });
  test('hidden tests always run', async () => {
    const { calls, runs } = setup();
    await runs.run('a');
    await runs.forCheck('a', { tests: 't' });
    assert.deepEqual(calls, [['a', null], ['a', 't']]);
  });
});
