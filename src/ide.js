import { esc, highlight } from './highlight.js';
import { inline } from './markdown.js';

/** Bring the editor on the current page to life. Returns a function that shuts it down. */
export function startIde({ post }) {
  const page = new AbortController();
  const $ = (id) => document.getElementById(id);
  const box = $('editor');
  const input = $('code');
  const lesson = box.dataset.lesson;
  const buttons = [$('run'), $('check')].filter(Boolean);

  /* Editor: a transparent textarea over highlighted text */
  let errorLines = new Set();
  function paint() {
    const n = input.value.split('\n').length;
    $('paint').innerHTML = `${highlight(input.value)}\n`;
    $('gutter').innerHTML = Array.from({ length: n }, (_, i) => `<span${errorLines.has(i + 1) ? ' class="bad"' : ''}>${i + 1}</span>`).join('');
  }

  let saveTimer = null;
  function saveSoon() {
    clearTimeout(saveTimer);
    $('saved').textContent = '';
    saveTimer = setTimeout(saveNow, 700);
  }
  async function saveNow() {
    clearTimeout(saveTimer);
    saveTimer = null;
    try {
      await post('draft', { lesson, code: input.value }, { keepalive: true });
      if (!page.signal.aborted) $('saved').textContent = 'Saved';
    } catch { if (!page.signal.aborted) $('saved').textContent = 'Not saved'; }
  }
  addEventListener('pagehide', () => { if (saveTimer) saveNow(); }, { signal: page.signal });

  input.addEventListener('input', () => { errorLines = new Set(); paint(); saveSoon(); });

  // execCommand keeps the browser's own undo history working.
  function insert(text) {
    if (!document.execCommand('insertText', false, text)) {
      input.setRangeText(text, input.selectionStart, input.selectionEnd, 'end');
      input.dispatchEvent(new Event('input'));
    }
  }
  function replaceAll(text) {
    input.focus();
    input.select();
    insert(text);
    input.setSelectionRange(0, 0);
    box.scrollTo(0, 0);
  }
  /** Rewrite every line the selection touches. */
  function editLines(fn) {
    const { value, selectionStart: a, selectionEnd: b } = input;
    const from = value.lastIndexOf('\n', a - 1) + 1;
    let to = value.indexOf('\n', b > a && value[b - 1] === '\n' ? b - 1 : b);
    if (to < 0) to = value.length;
    const before = value.slice(from, to);
    const after = fn(before.split('\n')).join('\n');
    if (after === before) return;
    input.setSelectionRange(from, to);
    insert(after);
    if (a === b) {
      const at = Math.max(from, a + after.length - before.length);
      input.setSelectionRange(at, at);
    } else input.setSelectionRange(from, from + after.length);
  }

  const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"' };
  let leaving = false;
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    const { value, selectionStart: a, selectionEnd: b } = input;
    const cmd = e.metaKey || e.ctrlKey;
    if (e.key === 'Escape') { leaving = true; return; }
    if (e.key === 'Tab') {
      if (leaving) return; // Escape, then Tab moves focus on
      e.preventDefault();
      if (e.shiftKey) editLines((ls) => ls.map((l) => l.replace(/^ {1,4}/, '')));
      else if (a !== b) editLines((ls) => ls.map((l) => (l ? `    ${l}` : l)));
      else insert('    ');
    } else if (cmd && e.key === '/') {
      e.preventDefault();
      editLines((ls) => {
        const off = ls.filter((l) => l.trim()).every((l) => /^\s*\/\//.test(l));
        return ls.map((l) => (off ? l.replace(/^(\s*)\/\/ ?/, '$1') : l.trim() ? l.replace(/^(\s*)/, '$1// ') : l));
      });
    } else if (e.key === 'Enter' && !cmd) {
      e.preventDefault();
      const line = value.slice(value.lastIndexOf('\n', a - 1) + 1, a);
      const pad = line.match(/^\s*/)[0];
      const opens = /[{([]\s*$/.test(line);
      if (opens && /^[})\]]/.test(value.slice(b))) {
        insert(`\n${pad}    \n${pad}`);
        input.setSelectionRange(a + pad.length + 5, a + pad.length + 5);
      } else insert(`\n${pad}${opens ? '    ' : ''}`);
    } else if (!cmd && !e.altKey && a === b && value[a] === e.key && /[)\]}"]/.test(e.key)) {
      e.preventDefault(); // type over a bracket that was added for you
      input.setSelectionRange(a + 1, a + 1);
    } else if (!cmd && PAIRS[e.key] && (a !== b || /^($|[\s)\]},;])/.test(value.slice(a)))) {
      if (e.key === '"' && a === b && /[\w"\\]/.test(value[a - 1] ?? '')) return;
      e.preventDefault();
      const inner = value.slice(a, b);
      insert(e.key + inner + PAIRS[e.key]);
      input.setSelectionRange(a + 1, a + 1 + inner.length);
    } else if (e.key === 'Backspace' && a === b && a > 0 && PAIRS[value[a - 1]] === value[a]) {
      e.preventDefault();
      input.setSelectionRange(a - 1, a + 1);
      document.execCommand('delete');
    }
    leaving = false;
  });
  input.addEventListener('blur', () => { leaving = false; });

  function goTo(line) {
    const at = input.value.split('\n').slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0);
    input.focus();
    input.setSelectionRange(at, at);
    const height = parseFloat(getComputedStyle(input).lineHeight);
    box.scrollTop = Math.max(0, (line - 4) * height);
  }

  /* Results */
  const diagnostics = (list) => list.map((d) => `<div class="diag ${d.level}">
  <p>${d.level === 'error' ? 'Error' : 'Warning'}${d.line ? ` on <button type="button" class="text" data-line="${d.line}">line ${d.line}</button>` : ''}${d.code ? ` <button type="button" class="text" data-explain="${d.code}">What is ${d.code}?</button>` : ''}</p>
  <pre tabindex="0">${esc(d.rendered)}</pre></div>`).join('');

  function programOutput(run) {
    let html = '';
    if (run.stage === 'run') {
      html += `<h3>Output</h3>${run.stdout ? `<pre class="out" tabindex="0">${esc(run.stdout)}</pre>` : '<p class="idle">The program printed nothing.</p>'}`;
      if (run.stderr.trim()) html += `<pre class="err" tabindex="0">${esc(run.stderr.trim())}</pre>`;
      if (run.note) html += `<p class="note">${esc(run.note)}</p>`;
    }
    return html + diagnostics(run.diagnostics);
  }
  const checkItem = (c) => `<li class="${c.ok ? 'ok' : 'no'}"><span class="flag">${c.ok ? 'Passed' : 'Not yet'}</span><div>${inline(c.label)}
  ${c.detail ? `<pre tabindex="0">${esc(c.detail)}</pre>` : ''}${c.expected !== undefined ? `<div class="compare"><div>Expected<pre tabindex="0">${esc(c.expected)}</pre></div><div>Yours<pre tabindex="0">${esc(c.actual || '(nothing)')}</pre></div></div>` : ''}</div></li>`;

  function showErrors(run) {
    errorLines = new Set(run.diagnostics.filter((d) => d.level === 'error' && d.line).map((d) => d.line));
    paint();
  }

  let busy = false;
  async function execute(kind) {
    if (busy) return;
    busy = true;
    // Not `disabled`, which would take the keyboard focus away.
    buttons.forEach((b) => b.setAttribute('aria-disabled', 'true'));
    $('status').textContent = kind === 'check' ? 'Checking…' : 'Compiling…';
    const code = input.value;
    try {
      const data = await post(kind, { lesson, code });
      if (page.signal.aborted) return; // the learner has moved to another lesson
      const run = data.run ?? data;
      // Screen readers read this line out, so it has to say how a check went.
      $('status').textContent = run.stage === 'compile' ? 'Did not compile' : kind === 'check' ? (data.passed ? 'Passed' : 'Not there yet') : run.elapsedMs !== undefined ? `Finished in ${(run.elapsedMs / 1000).toFixed(1)} s` : 'Stopped';
      let html = '';
      if (kind === 'check') {
        html = `<p class="verdict ${data.passed ? 'ok' : 'no'}">${data.passed ? `Lesson complete. <a href="${esc($('next').getAttribute('href'))}">Go to the next step</a>` : 'Not there yet. Here is what to look at:'}</p>
  <ul class="checks">${data.checks.map(checkItem).join('')}</ul>`;
        if (data.passed) {
          $('next').classList.remove('ghost');
          const m = document.querySelector('.menu [aria-current] .mark');
          if (m && !m.classList.contains('done')) {
            m.classList.add('done');
            m.innerHTML = '<svg class="tick" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9"/></svg><span class="sr">Done</span>';
          }
        }
      }
      $('result').innerHTML = html + programOutput(run);
      $('result').scrollTop = 0;
      if (input.value === code) showErrors(run);
    } catch (e) {
      if (page.signal.aborted) return;
      $('status').textContent = 'Could not run';
      $('result').innerHTML = `<p class="note">${esc(e.message)}</p>`;
    } finally {
      busy = false;
      buttons.forEach((b) => b.removeAttribute('aria-disabled'));
    }
  }
  $('run').addEventListener('click', () => execute('run'));
  $('check')?.addEventListener('click', () => execute('check'));
  addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !$('dialog').open) {
      e.preventDefault();
      execute(e.shiftKey && $('check') ? 'check' : 'run');
    }
  }, { signal: page.signal });

  /* Dialog: solutions, resets and error explanations */
  function openDialog(title, html, action) {
    $('dialog-title').textContent = title;
    $('dialog-body').innerHTML = html;
    $('dialog-actions').replaceChildren();
    if (action) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'button'; b.textContent = action.label;
      b.addEventListener('click', () => { $('dialog').close(); action.run(); });
      $('dialog-actions').append(b);
    }
    $('dialog').showModal();
  }

  $('result').addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (b?.dataset.line) goTo(Number(b.dataset.line));
    if (b?.dataset.explain) openDialog(`Error ${b.dataset.explain}`, (await post('explain', { code: b.dataset.explain })).html);
  });
  $('reset').addEventListener('click', () => openDialog('Start over?', '<p>This replaces your code with the original. You can still undo it in the editor.</p>', {
    label: 'Replace my code',
    run: async () => replaceAll((await post('reset', { lesson })).code),
  }));
  $('solution')?.addEventListener('click', async () => {
    const { code } = await post('solution', { lesson });
    openDialog('One possible solution', `<pre class="code" tabindex="0"><code>${highlight(code)}</code></pre>`, { label: 'Use this code', run: () => replaceAll(code) });
  });
  paint();
  return () => { if (saveTimer) saveNow(); page.abort(); };
}
