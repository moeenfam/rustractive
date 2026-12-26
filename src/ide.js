import { esc, highlight } from './highlight.js';
import { inline } from './markdown.js';
import { MAIN, assemble, joinFiles, splitFiles } from './files.js';

/** Bring the editor on the current page to life. Returns a function that shuts it down. */
export function startIde({ post }) {
  const page = new AbortController();
  const $ = (id) => document.getElementById(id);
  const box = $('editor');
  let input = $('code'); // each file that opens gets a new one
  const lesson = box.dataset.lesson;
  const buttons = [$('run'), $('check')].filter(Boolean);

  /* Files: a lesson with one file has no list, and works the same way */
  const project = box.dataset.project;
  let files = project === undefined ? new Map([[MAIN, input.value]]) : splitFiles(project);
  let open = MAIN;
  const places = new Map(); // where the learner was in each file
  /** All the code, as it is saved and sent. */
  function allCode() {
    files.set(open, input.value);
    return joinFiles(files);
  }
  function openFile(name) {
    places.set(open, [input.selectionStart, input.selectionEnd, box.scrollTop]);
    open = name;
    // The browser's undo history belongs to the text field. In the same field, undo would put the code of one file into another.
    const field = input.cloneNode();
    field.value = files.get(name);
    input.replaceWith(field);
    input = field;
    const [from, to, top] = places.get(name) ?? [0, 0, 0];
    input.setSelectionRange(from, to);
    paint();
    box.scrollTo(0, top);
  }
  function changeFile(name) {
    if (name === open) return;
    allCode(); // keeps what was typed in the file that closes
    openFile(name);
  }
  let listed = '';
  function listFiles() {
    if (project === undefined) return;
    const { used } = assemble(allCode());
    const wrong = new Set(errors.map((e) => e.file));
    $('file').textContent = open;
    input.setAttribute('aria-label', `Rust code, ${open}`);
    $('files').parentElement.classList.toggle('on-main', open === MAIN);
    const html = [...files.keys()].sort((a, b) => (b === MAIN) - (a === MAIN) || (a < b ? -1 : 1)).map((name) => `<li><button type="button" data-file="${esc(name)}"${name === open ? ' aria-current="true"' : ''}>${esc(name)}${
      wrong.has(name) ? '<span class="bad">error</span>' : used.has(name) ? '' : '<span>not used yet</span>'}</button></li>`).join('');
    if (html === listed) return; // redrawing would take the keyboard focus away
    listed = html;
    const focused = document.activeElement?.dataset.file;
    $('files').innerHTML = html;
    const current = $('files').querySelector('[aria-current]');
    if (focused) ($('files').querySelector(`[data-file="${focused}"]`) ?? current).focus({ preventScroll: true });
    // Not scrollIntoView, which could move the whole page.
    const list = $('files');
    if (current.offsetTop < list.scrollTop || current.offsetTop + current.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = current.offsetTop;
    if (current.offsetLeft < list.scrollLeft || current.offsetLeft + current.offsetWidth > list.scrollLeft + list.clientWidth) list.scrollLeft = current.offsetLeft;
  }

  /* Editor: a transparent textarea over highlighted text */
  let errors = []; // { file, line }
  function paint() {
    const errorLines = new Set(errors.filter((e) => (e.file ?? MAIN) === open).map((e) => e.line));
    listFiles();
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
      await post('draft', { lesson, code: allCode() }, { keepalive: true });
      if (!page.signal.aborted) $('saved').textContent = 'Saved';
    } catch { if (!page.signal.aborted) $('saved').textContent = 'Not saved'; }
  }
  addEventListener('pagehide', () => { if (saveTimer) saveNow(); }, { signal: page.signal });

  box.addEventListener('input', () => { errors = []; paint(); saveSoon(); });

  // execCommand keeps the browser's own undo history working.
  function insert(text) {
    if (!document.execCommand('insertText', false, text)) {
      input.setRangeText(text, input.selectionStart, input.selectionEnd, 'end');
      input.dispatchEvent(new Event('input', { bubbles: true }));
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
  box.addEventListener('keydown', (e) => {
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
  box.addEventListener('focusout', () => { leaving = false; });

  function goTo(line, file = MAIN) {
    if (!files.has(file)) return; // it was deleted since
    changeFile(file);
    const at = input.value.split('\n').slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0);
    input.focus();
    input.setSelectionRange(at, at);
    const height = parseFloat(getComputedStyle(input).lineHeight);
    box.scrollTop = Math.max(0, (line - 4) * height);
  }

  /* Results */
  const diagnostics = (list) => list.map((d) => `<div class="diag ${d.level}">
  <p>${d.level === 'error' ? 'Error' : 'Warning'}${d.line ? ` on <button type="button" class="text" data-line="${d.line}"${d.file ? ` data-in="${esc(d.file)}"` : ''}>line ${d.line}${d.file ? ` of ${esc(d.file)}` : ''}</button>` : ''}${d.code ? ` <button type="button" class="text" data-explain="${d.code}">What is ${d.code}?</button>` : ''}</p>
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
    errors = run.diagnostics.filter((d) => d.level === 'error' && d.line);
    paint();
  }

  let busy = false;
  async function execute(kind) {
    if (busy) return;
    busy = true;
    // Not `disabled`, which would take the keyboard focus away.
    buttons.forEach((b) => b.setAttribute('aria-disabled', 'true'));
    $('status').textContent = kind === 'check' ? 'Checking…' : 'Compiling…';
    const code = allCode();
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
      if (allCode() === code) showErrors(run);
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
    if (b?.dataset.line) goTo(Number(b.dataset.line), b.dataset.in);
    if (b?.dataset.explain) openDialog(`Error ${b.dataset.explain}`, (await post('explain', { code: b.dataset.explain })).html);
  });
  /** Puts other code in place of all of the learner's. With several files, the browser can't undo that. */
  function replaceProject(code) {
    const next = splitFiles(code);
    if (files.size === 1 && next.size === 1) { replaceAll(code); return; }
    files = next;
    errors = [];
    places.clear();
    openFile(MAIN);
    places.clear();
    saveSoon();
    input.focus();
  }
  const LOSES_FILES = "<p>This replaces all your files. You can't undo it.</p>";
  $('reset').addEventListener('click', () => {
    const one = files.size === 1 && (project === undefined || lesson === 'playground');
    openDialog('Start over?', one ? '<p>This replaces your code with the original. You can still undo it in the editor.</p>' : LOSES_FILES, {
      label: 'Replace my code',
      run: async () => replaceProject((await post('reset', { lesson })).code),
    });
  });
  $('solution')?.addEventListener('click', async () => {
    const { code } = await post('solution', { lesson });
    openDialog('One possible solution', [...splitFiles(code)].map(([name, text]) => `${project === undefined ? '' : `<h3 class="file">${esc(name)}</h3>`}<pre class="code" tabindex="0"><code>${highlight(text)}</code></pre>`).join('') + (project === undefined ? '' : LOSES_FILES),
      { label: 'Use this code', run: () => replaceProject(code) });
  });

  /* The list of files */
  /** The other name that a module's file can have: legs.rs or legs/mod.rs. */
  const twin = (name) => (name.endsWith('/mod.rs') ? name.replace(/\/mod\.rs$/, '.rs') : name.replace(/\.rs$/, '/mod.rs'));
  /** Asks for a file name, and explains what is wrong with it. */
  function askName(title, button, value, use) {
    openDialog(title, `<form id="name-form"><label for="file-name">Name of the file</label>
  <input id="file-name" value="${esc(value)}" placeholder="battery.rs" spellcheck="false" autocapitalize="off" autocomplete="off" aria-describedby="name-problem">
  <button class="button">${button}</button></form><p id="name-problem" role="alert"></p>`);
    const field = $('file-name');
    field.focus();
    field.setSelectionRange(0, value.replace(/\.rs$/, '').length);
    $('name-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = `${field.value.trim().replace(/^src\//, '').replace(/\.rs$/, '')}.rs`;
      const problem = !/^([a-z_][a-z0-9_]*\/)*[a-z_][a-z0-9_]*\.rs$/.test(name) ? 'Use small letters, numbers and _, and start with a letter. For example: battery.rs'
        : files.has(name) && name !== value ? `There is already a file called ${name}.`
          : files.has(twin(name)) && twin(name) !== value ? `This would be the same module as ${twin(name)}. Keep one of the two.` : '';
      $('name-problem').textContent = problem;
      if (problem) return;
      $('dialog').close();
      use(name);
      saveSoon();
      input.focus();
    });
  }
  if (project !== undefined) {
    $('files').addEventListener('click', (e) => {
      const name = e.target.closest('button')?.dataset.file;
      if (name) changeFile(name);
    });
    $('new-file').addEventListener('click', () => askName('New file', 'Create', '', (name) => {
      files.set(name, '');
      changeFile(name);
    }));
    $('rename-file').addEventListener('click', () => askName(`Rename ${open}`, 'Rename', open, (name) => {
      files.delete(open);
      for (const link of $('result').querySelectorAll('[data-in]')) if (link.dataset.in === open) link.dataset.in = name;
      open = name;
      errors = [];
      paint();
    }));
    $('delete-file').addEventListener('click', () => openDialog(`Delete ${open}?`, "<p>You can't undo this.</p>", {
      label: 'Delete the file',
      run: () => {
        const gone = open;
        errors = [];
        openFile(MAIN);
        files.delete(gone);
        places.delete(gone);
        paint();
        saveSoon();
        input.focus();
      },
    }));
  }
  paint();
  return () => { if (saveTimer) saveNow(); page.abort(); };
}
