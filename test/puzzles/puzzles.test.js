// Every puzzle, with the real Rust compiler: the solution passes and the untouched starter doesn't.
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
const failed = (r) => r.checks.filter((c) => !c.ok).map((c) => `${c.label}: ${c.detail || c.actual || ''}`).join('\n');

// The stand-in limits how many compilers run at once.
describe('puzzles', { concurrency: true }, () => {
  for (const lesson of course.lessons) {
    test(`${lesson.id}: the solution passes, without warnings`, async () => {
      const r = await check(lesson, lesson.solution);
      assert.ok(r.passed, failed(r));
      assert.deepEqual(r.run.diagnostics.map((d) => d.message), []);
    });
    test(`${lesson.id}: the starter does not pass, and says why`, async () => {
      const r = await check(lesson, lesson.starter);
      assert.equal(r.passed, false);
      if (r.run.stage === 'compile') assert.ok(r.run.diagnostics.some((d) => d.level === 'error' && d.line), 'the error has no line');
      assert.notEqual(failed(r), '');
    });
  }
});
