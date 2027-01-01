// What search engines show. The library tests the pages themselves.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { buildPage, loadCourse } from 'active-course-maker/build';

const root = path.join(import.meta.dirname, '../..');
const { settings, course } = await loadCourse(root);

test('every chapter has a title and a description of a good length, and no two are the same', () => {
  assert.deepEqual(Object.keys(settings.pages.search), course.chapters.map((c) => c.slug));
  const all = [[settings.title, settings.description(course)], ...Object.values(settings.pages.search)];
  for (const [title, description] of all) {
    assert.ok(title.length <= 55 && title.includes('Rust'), title);
    assert.ok(description.length >= 100 && description.length <= 165, `${description.length}: ${description}`);
  }
  assert.equal(new Set(all.flat()).size, all.length * 2);
});
test('the installed library makes the pages', async () => {
  const html = await buildPage(root); // an older version would leave them out without a message
  assert.ok(html.includes(`<link rel="canonical" href="${settings.share.url}">`));
  for (const c of course.chapters) assert.ok(html.includes(`<a href="${c.slug}/">`), c.slug);
});
