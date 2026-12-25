// The smaller modules: highlighting, Markdown, quizzes, saved progress and the lesson format.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { esc, highlight } from '../../src/highlight.js';
import { inline, markdown } from '../../src/markdown.js';
import { parseCourse } from '../../src/parse.js';
import { gradeQuiz } from '../../src/quiz.js';
import { EMPTY, makeStore } from '../../src/state.js';

const plain = (html) => html.replace(/<[^>]*>/g, '').replace(/&(lt|gt|quot|#39|amp);/g, (_, n) => ({ lt: '<', gt: '>', quot: '"', '#39': "'", amp: '&' }[n]));

describe('highlight', () => {
  test('escapes HTML everywhere', () => {
    assert.equal(esc(`<a href="x">'&`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;');
    assert.doesNotMatch(highlight('let x = "<script>"; // <img>\n<b>'), /<(?!\/?span)/);
  });
  test('names each kind of word', () => {
    const html = highlight('fn go(x: &\'a u8) -> Tank { println!("hi"); 1_000u64 } // end\n#[test]');
    for (const [cls, text] of [['keyword', 'fn'], ['fn', 'go'], ['lifetime', '&#39;a'], ['type', 'u8'], ['type', 'Tank'], ['macro', 'println!'], ['string', '&quot;hi&quot;'], ['number', '1_000u64'], ['comment', '// end'], ['attr', '#[test]']]) {
      assert.ok(html.includes(`<span class="t-${cls}">${text}</span>`), `${text} should be ${cls}`);
    }
  });
  test('never changes the code, even when it is unfinished', () => {
    for (const code of ['"open', '/* open', "'x' 'y", 'r#"raw"# b"b"', 'a != b', '🦀 é', '']) assert.equal(plain(highlight(code)), code);
  });
});

describe('markdown', () => {
  test('inline styles', () => {
    assert.equal(inline('**a** *b* `c<d`'), '<strong>a</strong> <em>b</em> <code>c&lt;d</code>');
    assert.match(inline('[Rust](https://rust-lang.org)'), /<a href="https:\/\/rust-lang\.org" target="_blank" rel="noreferrer">Rust<\/a>/);
  });
  test('unsafe links and HTML stay text', () => {
    assert.doesNotMatch(inline('[x](javascript:alert(1)) <img src=x>'), /<a|<img/);
  });
  test('blocks', () => {
    assert.equal(markdown('# Title\n\none\ntwo\n- a\n  more\n- b\n\nend'), '<h3>Title</h3>\n<p>one two</p>\n<ul><li>a more</li><li>b</li></ul>\n<p>end</p>');
    assert.match(markdown('```rust\nfn main() {}\n```'), /t-keyword/);
    assert.equal(markdown('```text\nfn <x>\n```'), '<pre class="code" tabindex="0"><code>fn &lt;x&gt;</code></pre>');
  });
});

test('a quiz explains right answers and gives nothing away for wrong ones', () => {
  const chapter = { quiz: [{ answer: 1, why: 'Because `x`' }, { answer: 0, why: 'Second' }] };
  assert.deepEqual(gradeQuiz(chapter, [1, 2]), { passed: false, results: [{ correct: true, why: 'Because <code>x</code>' }, { correct: false, why: '' }] });
  assert.equal(gradeQuiz(chapter, [1, 0]).passed, true);
});

describe('saved progress', () => {
  const open = () => { const saves = []; return { saves, store: makeStore(structuredClone(EMPTY), (s) => saves.push(structuredClone(s))) }; };
  test('starts empty and saves each change', () => {
    const { store, saves } = open();
    assert.equal(store.isEmpty, true);
    store.visit('a/b');
    store.visit('a/b');
    assert.equal(saves.length, 1);
    store.saveDraft('a/b', 'code');
    store.finish('a/b');
    assert.deepEqual([store.isEmpty, store.last, store.draft('a/b'), store.isDone('a/b')], [false, 'a/b', 'code', true]);
    store.dropDraft('a/b');
    assert.deepEqual([store.draft('a/b'), store.isDone('a/b')], [null, true]);
  });
  test('finishing twice keeps the first date', () => {
    const { store, saves } = open();
    store.finish('a');
    const first = saves[0].done.a;
    store.finish('a');
    assert.equal(saves[1].done.a, first);
  });
  test('built-in names are not mistaken for progress', () => {
    const { store } = open();
    assert.deepEqual([store.isDone('constructor'), store.draft('toString')], [false, null]);
  });
});

describe('lesson format', () => {
  const sources = { general: [], chapters: {} };
  const code = { 'one/first': { starter: 'a\n', solution: 'b\n', tests: '#[test] fn t() {}\n' } };
  const text = '# One\nSummary\n\n## first | First\nProse\n```text\n## not a lesson\n```\n\n### Task\n- Do it\n\n### Require\n!x+ => No x\ny => Has y\n\n## Recap\n- r\n\n## Quiz\n? Q\nmore\n( ) no\n(x) yes\n= why\n';
  const parse = (t = text, c = code) => parseCourse([{ file: '01-one.md', text: t }], sources, c);
  test('reads a chapter', () => {
    const { chapters: [c], steps, byId } = parse();
    const l = byId.get('one/first');
    assert.deepEqual([c.title, c.summary, c.slug, c.number, c.recap], ['One', 'Summary', 'one', 1, '- r']);
    assert.deepEqual([l.title, l.starter, l.tests, l.output, l.hint], ['First', 'a\n', '#[test] fn t() {}', null, '']);
    assert.match(l.prose, /## not a lesson/);
    assert.deepEqual(l.require.map((r) => [r.forbid, r.regex.source, r.message]), [[true, 'x+', 'No x'], [false, 'y', 'Has y']]);
    assert.deepEqual(c.quiz, [{ text: 'Q\nmore', options: ['no', 'yes'], answer: 1, why: 'why' }]);
    assert.deepEqual(steps.map((s) => s.url), ['/learn/one/first', '/learn/one/quiz']);
  });
  test('refuses incomplete lessons', () => {
    assert.throws(() => parse(text, {}), /one\/first is incomplete/);
    assert.throws(() => parse(text, { 'one/first': { starter: 'a', solution: 'b' } }), /nothing to check/);
    assert.throws(() => parse(text.replace('(x)', '( )')), /no answer/);
  });
});
