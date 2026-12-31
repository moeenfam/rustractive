// Progress is saved by the names of the steps, so a renamed step would be lost for everyone who finished it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { readProgress } from 'active-course-maker/internal';
import { MAIN, splitFiles } from '../../src/files.js';
import { course, root, settings } from '../support/course.js';

const steps = JSON.parse(readFileSync(path.join(root, 'test/fixtures/steps.json'), 'utf8'));
const DAY = '2026-12-01T00:00:00.000Z';
const read = (state) => readProgress(JSON.stringify({ app: 'rustractive', version: 1, saved: DAY, ...state }), course, settings);

describe('progress from an older course', () => {
  test('keeps every step that was ever published', () => {
    const now = new Set(course.steps.map((s) => s.id));
    assert.deepEqual(steps.filter((id) => !now.has(id)), [], 'these steps were renamed or removed, so learners would lose them');
    assert.deepEqual([...now].filter((id) => !steps.includes(id)), [], 'add these new steps to test/fixtures/steps.json');
  });
  test('comes back when the course has grown since', () => {
    const before = steps.slice(0, 70);
    const got = read({ done: Object.fromEntries(before.map((id) => [id, DAY])), drafts: {}, last: before.at(-1) });
    assert.deepEqual(Object.keys(got.done).sort(), [...before].sort());
    assert.equal(got.last, before.at(-1));
  });
  test('brings back code from when a puzzle had one file, and code with several', () => {
    const id = 'how-rust-works/many-files';
    const one = 'mod legs { }\nfn main() {}\n';
    assert.deepEqual([...splitFiles(read({ drafts: { [id]: one } }).drafts[id])], [[MAIN, one]]);
    const { solution } = course.byId.get(id);
    assert.deepEqual([...splitFiles(read({ drafts: { [id]: solution } }).drafts[id]).keys()], ['main.rs', 'battery.rs', 'legs.rs']);
  });
});
