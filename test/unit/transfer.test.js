// The progress file: what goes in comes out, and nothing else gets in.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { EMPTY, makeStore } from '../../src/state.js';
import { packProgress, readProgress } from '../../src/transfer.js';

const course = { lessons: [{ id: 'a/one' }, { id: 'a/two' }], steps: [{ id: 'a/one' }, { id: 'a/two' }, { id: 'a/quiz' }] };
const NOW = new Date('2026-12-25T10:00:00.000Z');
const DAY = '2026-01-02T03:04:05.000Z';
const read = (file) => readProgress(typeof file === 'string' ? file : JSON.stringify({ app: 'rustractive', version: 1, ...file }), course, NOW);

describe('a progress file', () => {
  test('brings everything back', () => {
    const state = { done: { 'a/one': DAY, 'a/quiz': DAY }, drafts: { 'a/one': 'fn main() {} // é 🦀', playground: '' }, last: 'a/two' };
    assert.deepEqual(readProgress(packProgress(state, NOW), course), { ...state, saved: NOW });
  });
  test('must be one of ours', () => {
    for (const bad of ['', 'not json', 'null', '3', '[]', '{}', '{"app":"other","version":1}']) assert.throws(() => read(bad), /isn't a Rustractive progress file/, bad);
    for (const version of [2, 1.5, 'x', undefined]) assert.throws(() => read({ version }), /newer version/);
  });
  test('must hold some progress', () => {
    for (const empty of [{}, { done: null, drafts: 'x' }, { done: { 'gone/lesson': DAY }, last: 'gone/lesson' }]) assert.throws(() => read(empty), /no progress in it/);
  });
  test('only gives what belongs to the course', () => {
    const got = read('{"app":"rustractive","version":1,"saved":"?","done":{"a/one":"nonsense","a/two":5,"x/y":"2026","__proto__":{"a/quiz":"2026"}},"drafts":{"a/one":7,"a/two":"ok","__proto__":"x","a/quiz":"x"},"last":{}}');
    assert.deepEqual(got, { done: { 'a/one': NOW.toISOString(), 'a/two': NOW.toISOString() }, drafts: { 'a/two': 'ok' }, last: null, saved: null });
  });
});

describe('adding progress', () => {
  test('keeps what was finished here, with the earliest date, and takes the code of the file', () => {
    const saves = [];
    const store = makeStore({ done: { 'a/one': '2026-02-01', 'a/two': '2026-02-01' }, drafts: { 'a/one': 'here', 'a/two': 'mine' }, last: 'a/one' }, (s) => saves.push(s));
    store.merge({ done: { 'a/one': '2026-01-01', 'a/two': '2026-03-01', 'a/quiz': '2026-03-01' }, drafts: { 'a/one': 'file' }, last: null });
    assert.deepEqual(store.all, { done: { 'a/one': '2026-01-01', 'a/two': '2026-02-01', 'a/quiz': '2026-03-01' }, drafts: { 'a/one': 'file', 'a/two': 'mine' }, last: 'a/one' });
    store.merge({ done: {}, drafts: {}, last: 'a/two' });
    assert.equal(store.last, 'a/two');
    assert.equal(saves.length, 2);
  });
  test('a copy of the progress can be changed without changing the progress', () => {
    const store = makeStore(structuredClone(EMPTY), () => {});
    store.all.done.x = 'y';
    assert.equal(store.isEmpty, true);
  });
});
