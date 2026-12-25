// Rust syntax highlighting.
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const KEYWORDS = new Set(('as async await break const continue crate dyn else enum extern fn for if impl in let loop '
  + 'match mod move mut pub ref return self Self static struct super trait type unsafe use where while true false').split(' '));
const PRIMS = new Set('bool char str u8 u16 u32 u64 u128 usize i8 i16 i32 i64 i128 isize f32 f64'.split(' '));

const TOKEN = new RegExp([
  /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))/,
  /(?<string>b?r(?<h>#*)"[\s\S]*?(?:"\k<h>|$)|b?"(?:\\[\s\S]|[^"\\])*(?:"|$)|b?'(?:\\(?:u\{[^}]*\}|x[0-9a-fA-F]{2}|.)|[^'\\\n])')/,
  /(?<lifetime>'[A-Za-z_]\w*)/,
  /(?<attr>#!?\[[^\]\n]*\]?)/,
  /(?<number>\b\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?(?:[iuf](?:8|16|32|64|128|size))?\b)/,
  /(?<macro>\b[a-z_]\w*!(?!=))/,
  /(?<fn>\b[a-z_]\w*(?=\s*(?:::<[^>\n]*>)?\())/,
  /(?<word>\b[A-Za-z_]\w*)/,
].map((r) => r.source).join('|'), 'g');

export function highlight(code) {
  let html = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    const g = m.groups;
    let cls = ['comment', 'string', 'lifetime', 'attr', 'number', 'macro', 'fn'].find((k) => g[k] !== undefined);
    if (!cls || cls === 'fn') {
      if (KEYWORDS.has(m[0])) cls = 'keyword';
      else if (PRIMS.has(m[0]) || /^[A-Z]/.test(m[0])) cls = 'type';
    }
    html += esc(code.slice(last, m.index)) + (cls ? `<span class="t-${cls}">${esc(m[0])}</span>` : esc(m[0]));
    last = m.index + m[0].length;
  }
  return html + esc(code.slice(last));
}
