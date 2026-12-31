import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { highlight } from '../../src/highlight.js';

const plain = (html) => html.replace(/<[^>]*>/g, '').replace(/&(lt|gt|quot|#39|amp);/g, (_, n) => ({ lt: '<', gt: '>', quot: '"', '#39': "'", amp: '&' }[n]));

describe('highlight', () => {
  test('escapes HTML everywhere', () => {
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
