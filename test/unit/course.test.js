// The real course: its content, the pages made from it, and the built file.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { buildPage } from 'active-course-maker/build';
import { EMPTY, counterUrl, createViews, makeStore } from 'active-course-maker/internal';
import { crab, favicon } from '../../src/logo.js';
import { course, root, settings, source } from '../support/course.js';

const { errorView, homeView, lessonView, playgroundView, quizView } = createViews(settings);

const read = (f) => readFileSync(path.join(root, f), 'utf8');
const count = (s, re) => (s.match(re) ?? []).length;

describe('content', () => {
  test('no two steps share an address', () => assert.equal(new Set(course.steps.map((s) => s.id)).size, course.steps.length));
  test('every puzzle folder belongs to a lesson and has the expected files', () => {
    for (const [id, files] of Object.entries(source.puzzles)) {
      assert.ok(course.byId.has(id), `puzzles/${id} has no lesson`);
      assert.deepEqual(Object.keys(files).filter((f) => !['language', 'starter', 'solution', 'tests'].includes(f)), [], id);
    }
  });
  test('every chapter has a recap and links to read more', () => {
    for (const c of course.chapters) assert.ok(c.recap && c.sources.length, c.slug);
    for (const slug of Object.keys(source.sources.chapters)) assert.ok(course.chapters.some((c) => c.slug === slug), `sources.json: ${slug}`);
  });
  test('every quiz question has a choice and an explanation', () => {
    for (const c of course.chapters) for (const q of c.quiz) assert.ok(q.options.length > 1 && q.why, `${c.slug}: ${q.text}`);
  });
  test('the parts start at real chapters, and the home page shows them in order', () => {
    const starts = source.sources.parts.map((p) => course.chapters.findIndex((c) => c.slug === p.first));
    assert.equal(starts[0], 0);
    assert.ok(starts.every((n, i) => i === 0 || n > starts[i - 1]), String(starts));
    const { body } = homeView({ course, store: makeStore(structuredClone(EMPTY), () => {}) });
    for (const p of source.sources.parts) assert.match(body, new RegExp(`<h2>${p.title}</h2>[^\\n]*\\n<section class="chapter" id="chapter-${p.first}"`));
  });
  test('the README states the real numbers', () => {
    const quizzes = course.chapters.filter((c) => c.quiz.length).length;
    assert.ok(read('README.md').includes(`${course.chapters.length} chapters, ${course.lessons.length} puzzles and ${quizzes} quizzes`));
  });
});

describe('pages', () => {
  const store = makeStore(structuredClone(EMPTY), () => {});
  const context = { course, store };
  const known = new Set(['/', '/playground', ...course.steps.map((s) => s.url), ...course.chapters.map((c) => `/#${c.slug}`)]);
  const pages = new Set(course.chapters.map((c) => `${c.slug}/`)); // the chapters as normal pages
  /** Internal links work, ids are unique, and nothing was left unfilled. */
  function sound({ title, body }) {
    for (const [, to] of body.matchAll(/href="#([^"]*)"/g)) assert.ok(known.has(to), `${title}: broken link ${to}`);
    for (const [, to] of body.matchAll(/href="([^#"][^"]*)"/g)) assert.ok(to.startsWith('https://') || pages.has(to), `${title}: broken link ${to}`);
    for (const [dialog] of body.matchAll(/<dialog[^>]*>/g)) assert.match(dialog, /aria-labelledby=/, `${title}: a dialog without a name`);
    for (const [, id] of body.matchAll(/aria-(?:labelledby|describedby)="([^"]*)"/g)) assert.ok(body.includes(` id="${id}"`), `${title}: no ${id}`);
    const ids = [...body.matchAll(/ id="([^"]*)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, `${title}: repeated id`);
    assert.equal(count(body, /<h1[ >]/g), 1, `${title}: one main heading`);
    assert.doesNotMatch(body, /undefined(?! behaviour)|\[object|NaN/, title);
  }
  test('every lesson', () => { for (const lesson of course.lessons) sound(lessonView({ ...context, lesson })); });
  test('every quiz', () => { for (const chapter of course.chapters.filter((c) => c.quiz.length)) sound(quizView({ ...context, chapter })); });
  test('playground and error page', () => { sound(playgroundView(context)); sound(errorView('Page not found')); });
  test('home before, during and after the course', () => {
    const fresh = homeView(context);
    sound(fresh);
    assert.match(fresh.body, /Start the course/);
    assert.doesNotMatch(fresh.body, /id="(forget|download)"|<progress/);
    assert.match(fresh.body, /id="upload"/);
    const going = makeStore(structuredClone(EMPTY), () => {});
    going.visit(course.steps[2].id);
    going.finish(course.steps[0].id);
    const some = homeView({ ...context, store: going });
    sound(some);
    assert.match(some.body, new RegExp(`href="#${course.steps[2].url}">Continue`));
    assert.match(some.body, /erases your 1 finished step and/);
    for (const s of course.steps) going.finish(s.id);
    const all = homeView({ ...context, store: going });
    sound(all);
    assert.match(all.body, /You have finished the whole course/);
  });
  test('code from before a puzzle had several files comes with a note', () => {
    const lesson = course.byId.get('how-rust-works/many-files');
    const old = makeStore({ ...structuredClone(EMPTY), drafts: { [lesson.id]: 'fn main() {}' } }, () => {});
    assert.match(lessonView({ ...context, store: old, lesson }).body, /press Reset/);
    assert.doesNotMatch(lessonView({ ...context, lesson }).body, /press Reset/);
  });
  test('a puzzle with one file keeps a line that looks like the start of another', () => {
    const mine = makeStore({ ...structuredClone(EMPTY), drafts: { [course.lessons[0].id]: 'a\n//- src/x.rs\nlast' } }, () => {});
    assert.match(lessonView({ ...context, store: mine, lesson: course.lessons[0] }).body, /<textarea[^>]*>\na\n\/\/- src\/x\.rs\nlast</);
  });
  test('saved code is shown safely', () => {
    const mine = makeStore({ ...structuredClone(EMPTY), drafts: { [course.lessons[0].id]: '</textarea><script>alert(1)</script>' } }, () => {});
    assert.doesNotMatch(lessonView({ ...context, store: mine, lesson: course.lessons[0] }).body, /<script/);
  });
});

describe('the built page', async () => {
  const html = await buildPage(root);
  test('its icon shows the same crab as the home page', () => {
    assert.ok(html.includes('href="favicon.svg"'));
    const claws = favicon.match(/<g fill="url\(#shell\)">[\s\S]*?<\/g>/)[0];
    assert.ok(crab.includes(claws));
  });
  test('allows only its own script, the Playground and the visit counter', () => {
    const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
    const policy = html.match(/Content-Security-Policy" content="([^"]*)"/)[1];
    assert.ok(policy.includes(`script-src 'sha256-${createHash('sha256').update(script).digest('base64')}'`));
    assert.match(policy, /default-src 'none'/);
    assert.match(policy, /connect-src https:\/\/play\.rust-lang\.org;/);
    assert.equal(policy.match(/img-src ([^;]*);/)[1], settings.counter ? `'self' ${counterUrl(settings.counter)}` : "'self'");
  });
  test('loads nothing but its icon', () => {
    const head = html.slice(0, html.indexOf('</head>'));
    // Browsers don't load a canonical link, and don't run the facts for search engines.
    assert.equal(head.match(/<script(?! type="application\/ld\+json">)|<link(?! rel="canonical")[^>]*href="(?!favicon\.svg")|@import|url\(/), null);
    assert.equal(html.match(/<script[^>]* src=/), null);
  });
});

test('progress is saved where it always was', () => assert.deepEqual([settings.id, settings.storageKey], ['rustractive', 'rustractive-progress']));
test('the name in the counter is only the first part of an address', () => assert.match(settings.counter.code, /^[a-z0-9][a-z0-9-]*$/));
test('the note mentions the counter only where visits are counted', () => {
  assert.match(settings.home.note({ counted: true }), /GoatCounter/);
  assert.doesNotMatch(settings.home.note({ counted: false }), /GoatCounter/);
});
test('explains an error by its code', () => assert.match(settings.explain('E0382'), /error_codes\/E0382\.html/));
test('a lesson needs a way to be checked', () => {
  assert.throws(() => settings.addToLesson({ id: 'a/b', output: null }, {}), /nothing to check/);
  assert.deepEqual(settings.addToLesson({ id: 'a/b', output: null }, { tests: 'x\n' }), { tests: 'x' });
});
