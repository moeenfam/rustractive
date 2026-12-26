// What is counted, and what the counter is told.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COUNTER, HOST, counterUrl, imageUrl, isCounted } from '../../src/counter.js';

test('counts only the published course, and only with a site code', () => {
  assert.equal(isCounted(HOST, 'demo'), true);
  for (const host of ['', 'localhost', '127.0.0.1', 'someone.github.io', `${HOST}.example.com`]) assert.equal(isCounted(host, 'demo'), false);
  assert.equal(isCounted(HOST, ''), false);
  assert.equal(counterUrl(''), null);
});
test('tells visits and events apart', () => {
  assert.equal(imageUrl(undefined, 7, 'demo'), 'https://demo.goatcounter.com/count?p=%2Frustractive&rnd=7');
  assert.equal(imageUrl('chapter-finished/traits', 7, 'demo'), 'https://demo.goatcounter.com/count?p=chapter-finished%2Ftraits&e=true&rnd=7');
});
test('the site code is only the first part of the address', () => assert.match(COUNTER, /^([a-z0-9][a-z0-9-]*)?$/));
