// The stand-in must answer like the real Playground did when its replies were recorded.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, describe, test } from 'node:test';
import { runRust } from '../../src/playground.js';
import { CASES } from '../fixtures/record.js';
import { fakeFetch } from '../support/playground.js';

const replies = JSON.parse(readFileSync(new URL('../fixtures/replies.json', import.meta.url), 'utf8'));
const realFetch = globalThis.fetch;
after(() => { globalThis.fetch = realFetch; });

/** What matters to the page. Wording may change between Rust versions, and thread ids always do. */
const essence = (r) => ({
  stage: r.stage, ok: r.ok, note: r.note,
  stdout: r.stdout.replace(/\(\d+\) panicked/g, 'panicked').split('\n').filter((l) => !/^test result/.test(l)).sort(),
  stderr: r.stderr.replace(/\(\d+\) panicked/g, 'panicked'),
  diagnostics: r.diagnostics.map((d) => [d.level, d.code, d.line, d.column]),
});

describe('the stand-in answers like the real Playground', { concurrency: true }, () => {
  for (const [name, [code, tests = null]] of Object.entries(CASES)) {
    test(name, async () => {
      const ask = (fetch) => { globalThis.fetch = fetch; return runRust(code, { tests }); }; // fetch is called before the first await
      const real = ask(async () => new Response(JSON.stringify(replies[name].body), { status: replies[name].status }));
      const ours = ask(fakeFetch);
      assert.deepEqual(essence(await ours), essence(await real));
    });
  }
});
