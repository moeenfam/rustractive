// The built index.html, used the way a learner uses it: real Chrome, real clicks and keys,
// and the real Rust compiler. No request leaves this computer.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { FILE, LIVE, SITE, launch } from '../support/chrome.js';
import { COUNTER } from '../../src/counter.js';
import { course } from '../support/course.js';
import { report, summarize } from '../support/coverage.js';

const KEY = 'rustractive-progress';
const [first, second] = course.lessons;
const at = (id) => `${SITE}#/learn/${id}`;
const works = (stdout = 'ok\n') => async () => ({ status: 200, body: { success: true, stdout, stderr: '    Finished `dev` profile\n     Running `x`\n' } });

let chrome;
before(async () => { chrome = await launch(); });
after(async () => {
  await chrome?.close();
  // The other files are measured by the unit tests, which can reach their rare cases.
  const screens = ['src/ide.js', 'src/main.js', 'src/quiz-page.js'];
  const percent = report(summarize(chrome.coverage).filter((f) => screens.includes(f.file)));
  assert.ok(percent >= 95, `Only ${percent.toFixed(1)}% of the page's own code was run in Chrome`);
});

/** A test with its own page. It also fails on any page error or unexpected request. */
const on = (name, options, fn) => test(name, async () => {
  const page = await chrome.open(options);
  try { await fn(page); } finally {
    assert.deepEqual(await page.close(), []);
  }
});
const saved = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);

describe('the list of files', () => {
  const files = (page) => page.evaluate(() => [...document.querySelectorAll('#files button')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()));
  const name = async (page, text) => {
    await page.evaluate((t) => { document.getElementById('file-name').value = t; }, text);
    await page.click('#name-form button');
  };
  on('solves a puzzle with several files', { url: at('how-rust-works/many-files') }, async (page) => {
    assert.deepEqual(await files(page), ['main.rs', 'legs.rs']);
    await page.click('[data-file="legs.rs"]');
    assert.match(await page.code(), /^fn step/);
    await page.write('pub fn step(position: i32) -> i32 {\n    position + 1\n}\n');
    await page.click('#new-file');
    await name(page, 'Battery!');
    assert.match(await page.text('#name-problem'), /Use small letters/);
    await name(page, 'legs');
    assert.match(await page.text('#name-problem'), /already a file/);
    await name(page, 'battery');
    assert.equal(await page.text('#file'), 'battery.rs');
    assert.deepEqual(await files(page), ['main.rs', 'battery.rs not used yet', 'legs.rs']);
    await page.write('pub fn drain(charge: u32) -> u32 {\n    charge.saturating_sub(5) + ""\n}\n');
    await page.click('[data-file="main.rs"]');
    const main = await page.code();
    await page.write(`mod battery;\n${main}`);
    assert.deepEqual(await files(page), ['main.rs', 'battery.rs', 'legs.rs']);

    await page.go('#run');
    assert.match(await page.text('#result'), /line 2 of battery\.rs[\s\S]*battery\.rs:2:/);
    assert.deepEqual(await files(page), ['main.rs', 'battery.rs error', 'legs.rs']);
    await page.click('[data-in="battery.rs"]');
    assert.equal(await page.text('#file'), 'battery.rs');
    assert.equal(await page.text('.gutter .bad'), '2');
    await page.write('pub fn drain(charge: u32) -> u32 {\n    charge.saturating_sub(5)\n}\n');
    await page.go('#check');
    assert.match(await page.text('.verdict'), /Lesson complete/);

    await page.reload(at('how-rust-works/many-files'));
    assert.deepEqual(await files(page), ['main.rs', 'battery.rs', 'legs.rs']);
    await page.click('#reset');
    assert.match(await page.text('#dialog-body'), /all your files/);
    await page.click('#dialog-actions button');
    await page.until(() => document.querySelectorAll('#files button').length === 2);
    await page.click('#solution');
    await page.until(() => document.getElementById('dialog').open);
    assert.match(await page.text('#dialog-body'), /main\.rs[\s\S]*battery\.rs[\s\S]*legs\.rs/);
    await page.click('#dialog-actions button');
    assert.deepEqual(await files(page), ['main.rs', 'battery.rs', 'legs.rs']);
  });
  on('renames and deletes files in the playground', { url: `${SITE}#/playground` }, async (page) => {
    const shown = (id) => page.evaluate((i) => document.getElementById(i).offsetParent !== null, id);
    assert.equal(await shown('delete-file'), false);
    await page.click('#new-file');
    await name(page, 'src/one.rs');
    await page.write('pub fn f() {}');
    await page.click('#rename-file');
    await name(page, 'two');
    assert.deepEqual(await files(page), ['main.rs', 'two.rs not used yet']);
    assert.equal(await page.code(), 'pub fn f() {}');
    await page.click('#delete-file');
    await page.click('#dialog-actions button');
    assert.deepEqual(await files(page), ['main.rs']);
    assert.match(await page.code(), /fearless/);
  });
  const focused = (page) => page.evaluate(() => document.activeElement.id || document.activeElement.dataset.file);
  /** Loads the page again, and gives what was saved. */
  const again = async (page) => {
    await page.reload(`${SITE}#/playground`);
    const all = {};
    for (const f of await page.evaluate(() => [...document.querySelectorAll('#files button')].map((b) => b.dataset.file))) {
      await page.click(`[data-file="${f}"]`);
      all[f] = await page.code();
    }
    return all;
  };
  on('saves every change to the files, and keeps the focus where it belongs', { url: `${SITE}#/playground` }, async (page) => {
    await page.write('mod one;\nfn main() {}');
    await page.click('#new-file');
    await name(page, 'one');
    assert.equal(await focused(page), 'code');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Rust code, one.rs');
    await page.click('#new-file');
    await name(page, 'one/mod');
    assert.match(await page.text('#name-problem'), /same module as one\.rs/);
    await page.press('Escape');
    assert.deepEqual(await again(page), { 'main.rs': 'mod one;\nfn main() {}', 'one.rs': '' });
    assert.equal(await focused(page), 'one.rs');
    await page.click('#rename-file');
    await name(page, 'two');
    assert.equal(await focused(page), 'code');
    assert.deepEqual(Object.keys(await again(page)), ['main.rs', 'two.rs']);
    await page.click('#delete-file');
    await page.click('#dialog-actions button');
    assert.equal(await focused(page), 'code');
    assert.deepEqual(Object.keys(await again(page)), ['main.rs']);
    await page.click('#new-file');
    await name(page, 'three');
    await page.click('#reset');
    await page.click('#dialog-actions button');
    await page.until(() => document.querySelectorAll('#files button').length === 1);
    assert.match((await again(page))['main.rs'], /fearless/);
  });
  on('undo never brings code from one file into another', { url: at('how-rust-works/many-files') }, async (page) => {
    const main = await page.code();
    await page.click('[data-file="legs.rs"]');
    await page.write('pub fn step() {}');
    await page.click('[data-file="main.rs"]');
    const undo = () => page.evaluate(() => { document.getElementById('code').focus(); document.execCommand('undo'); });
    await undo();
    assert.equal(await page.code(), main);
    await page.click('[data-file="legs.rs"]');
    assert.equal(await page.code(), 'pub fn step() {}');
    await page.write('changed');
    await undo();
    assert.equal(await page.code(), 'pub fn step() {}');
  });
  on('a link in the results opens the file it is about', { url: `${SITE}#/playground` }, async (page) => {
    await page.write('fn main() {\n    nope();\n}');
    await page.go('#run');
    await page.click('#new-file');
    await name(page, 'one');
    await page.click('[data-line="2"]');
    assert.equal(await page.text('#file'), 'main.rs');
    await page.write('mod one;\nfn main() {}');
    await page.click('[data-file="one.rs"]');
    await page.write('nope!();');
    await page.go('#run');
    await page.click('#rename-file');
    await name(page, 'two');
    await page.click('[data-file="main.rs"]');
    await page.click('[data-in]');
    assert.equal(await page.text('#file'), 'two.rs');
    await page.click('#delete-file');
    await page.click('#dialog-actions button');
    await page.click('[data-in]');
    assert.equal(await page.text('#file'), 'main.rs');
  });
  on('leaves room for the code on a phone, however many files there are', { url: `${SITE}#/playground`, width: 390, height: 664 }, async (page) => {
    for (let i = 0; i < 9; i++) { await page.click('#new-file'); await name(page, `file_${i}`); }
    assert.ok(await page.evaluate(() => document.getElementById('editor').clientHeight) >= 120);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 390);
    await page.click('[data-file="main.rs"]');
    assert.match(await page.code(), /fearless/);
  });
});

describe('a learner', () => {
  on('solves the first puzzle and comes back later', {}, async (page) => {
    assert.match(await page.text('h1'), /Learn Rust by\s+solving puzzles/);
    assert.equal(await page.evaluate(() => document.getElementById('forget')), null);
    await page.click('.actions a');
    await page.until((t) => document.title.startsWith(t), first.title);
    assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H1');

    await page.go('#check');
    assert.match(await page.text('.verdict'), /Not there yet/);
    assert.match(await page.text('.checks'), /Expected\s+Hello, Rust!\s+Yours\s+\(nothing\)/);

    await page.write('fn main() {\n}');
    await page.evaluate(() => document.getElementById('code').setSelectionRange(11, 11));
    await page.type('\nprintln!("Hello, Rust!");');
    assert.equal(await page.code(), 'fn main() {\n    println!("Hello, Rust!");\n}');
    await page.go('#run');
    assert.match(await page.text('#result'), /Output\s+Hello, Rust!/);
    await page.go('#check');
    assert.match(await page.text('.verdict'), /Lesson complete/);
    assert.ok(await page.evaluate(() => document.querySelector('.menu [aria-current] .mark.done') && !document.getElementById('next').classList.contains('ghost')));
    await page.click('.verdict a');
    await page.until((t) => document.title.startsWith(t), second.title);

    await page.reload(SITE);
    assert.match(await page.text('.meter'), new RegExp(`1 of ${course.steps.length} steps done`));
    assert.match(await page.text('.where'), new RegExp(second.title));
    await page.visit(`#/learn/${first.id}`);
    assert.match(await page.code(), /Hello, Rust!/);
  });

  on('closes the list of lessons by pressing elsewhere or with Escape', { url: at(first.id) }, async (page) => {
    const isOpen = () => page.evaluate(() => document.querySelector('.menu').open);
    await page.click('.menu summary');
    assert.equal(await isOpen(), true);
    await page.click('#code');
    assert.equal(await isOpen(), false);
    await page.click('.menu summary');
    await page.press('Escape');
    assert.equal(await isOpen(), false);
    assert.equal(await page.evaluate(() => document.activeElement.tagName), 'SUMMARY');
    await page.click('.menu summary');
    await page.click('.menu li:nth-child(2) a');
    await page.until((t) => document.title.startsWith(t), second.title);
  });

  on('gets help with a compile error', { url: at(second.id) }, async (page) => {
    await page.write('fn main() {\n    println!("a");\n    let x: i32 = "text";\n}\n');
    await page.go('#run');
    assert.equal(await page.text('#status'), 'Did not compile');
    assert.equal(await page.text('.gutter .bad'), '3');
    await page.click('[data-line="3"]');
    assert.equal(await page.evaluate(() => document.getElementById('code').selectionStart), 'fn main() {\n    println!("a");\n'.length);
    await page.click('[data-explain]');
    assert.equal(await page.text('#dialog-title'), 'Error E0308');
    assert.equal(await page.evaluate(() => document.querySelector('#dialog-body a').href), 'https://doc.rust-lang.org/error_codes/E0308.html');
    await page.press('Escape');
    await page.until(() => !document.getElementById('dialog').open);
    await page.go('#check');
    assert.match(await page.text('.checks'), /Not yet\s+Code compiles\s+mismatched types/);
    await page.click('#code');
    await page.type(' ');
    assert.equal(await page.text('.gutter .bad'), null);
  });

  on('sees what a hidden test tried', { url: at('structs/methods') }, async (page) => {
    const wrong = course.byId.get('structs/methods').solution.replace(/self\.capacity - self\.\w+/, 'self.capacity');
    await page.write(wrong);
    await page.go('#check');
    assert.match(await page.text('.checks'), /Tried: .*free\(\)\s+Expected: 5\s+Got: +9/);
  });

  on('sees a crash and its output', { url: `${SITE}#/playground` }, async (page) => {
    await page.write('fn main() {\n    println!("before");\n    panic!("oh no");\n}');
    await page.go('#run');
    assert.match(await page.text('#result'), /before[\s\S]*oh no/);
    assert.equal(await page.evaluate(() => document.getElementById('check')), null);
  });

  on('uses the solution, then starts over', { url: at(first.id) }, async (page) => {
    const starter = await page.code();
    await page.click('#solution');
    assert.equal(await page.text('#dialog-title'), 'One possible solution');
    await page.click('#dialog-actions button');
    assert.equal(await page.code(), first.solution);
    await page.until(() => document.getElementById('saved').textContent === 'Saved');
    assert.equal((await saved(page)).drafts[first.id], first.solution);
    await page.click('#reset');
    await page.click('#dialog form button'); // Close keeps the code
    assert.equal(await page.code(), first.solution);
    await page.click('#reset');
    await page.click('#dialog-actions button');
    await page.until((s) => document.getElementById('code').value === s, starter);
  });

  on('moves on before the answer arrives', { url: at(first.id) }, async (page) => {
    let answer;
    page.playground = () => new Promise((r) => { answer = r; });
    await page.write('fn main() { /* draft */ }');
    await page.click('#run');
    await page.until(() => document.getElementById('run').hasAttribute('aria-disabled'));
    await page.visit(`#/learn/${second.id}`);
    answer((await works('late\n')()));
    await new Promise((r) => { setTimeout(r, 200); });
    assert.doesNotMatch(await page.text('#result'), /late/);
    assert.match((await saved(page)).drafts[first.id], /draft/); // unsaved typing was kept on the way out
  });

  on('keeps typing while Check is running', { url: at(first.id) }, async (page) => {
    const answers = [];
    page.playground = () => new Promise((r) => { answers.push(r); });
    await page.write('fn main() { /* old */ }');
    await page.click('#check');
    await page.until(() => document.getElementById('run').hasAttribute('aria-disabled'));
    await page.write('fn main() { /* newer */ }');
    await page.until(() => document.getElementById('saved').textContent === 'Saved');
    page.playground = works('Hello, Rust!\n');
    for (const answer of answers) answer(await works('Hello, Rust!\n')());
    await page.until(() => document.querySelector('.verdict'));
    const now = await saved(page);
    assert.match(now.drafts[first.id], /newer/);
    assert.ok(now.done[first.id]);
  });

  on('sees no old error marks on newer code', { url: at(first.id) }, async (page) => {
    let answer;
    page.playground = () => new Promise((r) => { answer = r; });
    await page.write('fn main() { oops }');
    await page.click('#run');
    await page.until(() => document.getElementById('run').hasAttribute('aria-disabled'));
    await page.write('fn main() {}');
    for (const end = Date.now() + 5000; !answer && Date.now() < end;) await new Promise((r) => { setTimeout(r, 25); });
    answer({ status: 200, body: { success: false, stdout: '', stderr: 'error[E0425]: cannot find value `oops` in this scope\n --> src/main.rs:1:13\n' } });
    await page.until(() => document.querySelector('.diag'));
    assert.equal(await page.text('.gutter .bad'), null);
  });

  on('hears the result and keeps the keyboard focus', { url: at(first.id), playground: works('Hello, Rust!\n') }, async (page) => {
    await page.evaluate(() => document.getElementById('check').focus());
    await page.press('Enter');
    await page.until(() => document.querySelector('.verdict'));
    assert.equal(await page.text('#status'), 'Passed');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'check');
    page.playground = works('wrong\n');
    await page.go('#check');
    assert.equal(await page.text('#status'), 'Not there yet');
  });

  on('closes the page right after typing', { url: `${SITE}#/playground` }, async (page) => {
    const original = await page.code();
    await page.write('fn main() { /* just typed */ }');
    await page.reload(`${SITE}#/playground`);
    assert.match(await page.code(), /just typed/);
    await page.click('#reset');
    await page.click('#dialog-actions button');
    await page.until((s) => document.getElementById('code').value === s, original);
  });

  on('sees a warning next to the output', { url: `${SITE}#/playground` }, async (page) => {
    await page.write('fn main() { let spare = 1; println!("fine"); }');
    await page.go('#run');
    assert.match(await page.text('#result'), /fine[\s\S]*Warning on line 1/);
    await page.click('[data-line="1"]');
    assert.equal(await page.evaluate(() => document.getElementById('code').selectionStart), 0);
  });

  on('takes a quiz', { url: at(`${course.chapters[0].slug}/quiz`) }, async (page) => {
    const { quiz } = course.chapters[0];
    const pick = async (right) => {
      for (const [i, q] of quiz.entries()) {
        const j = right ? q.answer : (q.answer + (i ? 0 : 1)) % q.options.length; // first try: only question 1 is wrong
        await page.click(`fieldset[data-q="${i}"] input[value="${j}"]`);
      }
      await page.click('#quiz button');
    };
    await pick(false);
    await page.until(() => document.getElementById('score').textContent);
    assert.equal(await page.text('#score'), `${quiz.length - 1} of ${quiz.length} correct`);
    assert.match(await page.text('fieldset.no .why'), /Not quite/);
    await pick(true);
    await page.until(() => /All correct/.test(document.getElementById('score').textContent));
    assert.ok((await saved(page)).done[`${course.chapters[0].slug}/quiz`]);
  });

  on('erases all progress, after confirming', { url: at(first.id), playground: works('Hello, Rust!\n') }, async (page) => {
    await page.go('#check');
    await page.visit('#/');
    await page.click('#forget');
    assert.match(await page.text('#forget-dialog'), /1 finished step /);
    await page.click('#forget-dialog form button');
    assert.ok((await saved(page)).done[first.id]);
    await page.click('#forget');
    await page.click('#forget-yes');
    await page.until(() => !document.getElementById('forget'));
    assert.equal(await saved(page), null);
    assert.match(await page.text('.actions a'), /Start the course/);
  });
});

describe('progress in a file', () => {
  const [one, two, three] = course.lessons;
  const saves = (state) => `() => { localStorage.getItem('${KEY}') ?? localStorage.setItem('${KEY}', ${JSON.stringify(JSON.stringify(state))}); }`;
  const told = (page, text) => page.until((t) => document.getElementById('moved').textContent.includes(t), text);
  const mine = { done: { [one.id]: '2026-01-01T00:00:00.000Z' }, drafts: { [one.id]: 'mine', [two.id]: 'also mine' }, last: two.id };

  on('moves to an empty browser', { before: saves(mine) }, async (from) => {
    const file = await from.download('#download');
    assert.match(file, /rustractive-progress-\d{4}-\d\d-\d\d\.json$/);
    const to = await chrome.open();
    await to.click('#move-in');
    assert.equal(await to.evaluate(() => document.activeElement.id), 'upload');
    await to.choose('#upload', file);
    await told(to, `Progress added. You have now finished 1 of ${course.steps.length} steps.`);
    assert.deepEqual(await saved(to), mine);
    assert.match(await to.text('.where'), new RegExp(two.title));
    await to.visit(`#/learn/${two.id}`);
    assert.equal(await to.code(), 'also mine');
    assert.deepEqual(await to.close(), []);
  });

  on('is added to what is already there, after asking', { before: saves(mine) }, async (page) => {
    const file = await page.download('#download');
    const text = JSON.parse(readFileSync(file, 'utf8'));
    writeFileSync(file, JSON.stringify({ ...text, done: { [three.id]: '2026-02-02' }, drafts: { [one.id]: 'theirs', [three.id]: 'new' }, last: three.id }));
    await page.choose('#upload', file);
    await page.until(() => document.getElementById('upload-dialog').open);
    assert.match(await page.text('#upload-about'), /has 1 finished step, saved on .* different code in 1 place, and it will replace/);
    await page.click('#upload-dialog form button'); // Cancel changes nothing
    assert.deepEqual(await saved(page), mine);
    await page.choose('#upload', file);
    await page.until(() => document.getElementById('upload-dialog').open);
    await page.click('#upload-yes');
    await told(page, 'You have now finished 2 of');
    const now = await saved(page);
    assert.deepEqual(Object.keys(now.done).sort(), [one.id, three.id].sort());
    assert.deepEqual([now.drafts, now.last], [{ [one.id]: 'theirs', [two.id]: 'also mine', [three.id]: 'new' }, three.id]);
  });

  const folder = mkdtempSync(path.join(tmpdir(), 'rustractive-progress-'));
  after(() => rmSync(folder, { recursive: true }));
  /** A file from another browser, without a date. */
  const theirs = () => {
    const file = path.join(folder, 'theirs.json');
    writeFileSync(file, JSON.stringify({ app: 'rustractive', version: 1, done: { [three.id]: '2026-02-02' }, drafts: { [one.id]: 'theirs' } }));
    return file;
  };
  on('asks first when another tab has saved code since', {}, async (page) => {
    await page.evaluate((k, s) => localStorage.setItem(k, s), KEY, JSON.stringify(mine)); // as another tab would
    await page.choose('#upload', theirs());
    await page.until(() => document.getElementById('upload-dialog').open);
    assert.match(await page.text('#upload-about'), /has 1 finished step\. Everything .* different code in 1 place/);
    assert.deepEqual(await saved(page), mine);
  });
  on('changes nothing if the learner leaves while it is read', { before: saves(mine) }, async (page) => {
    await page.evaluate(() => {
      const read = File.prototype.text;
      File.prototype.text = async function text() { await new Promise((r) => { window.finishReading = r; }); window.wasRead = true; return read.call(this); };
    });
    await page.choose('#upload', theirs());
    await page.until(() => window.finishReading);
    await page.visit(`#/learn/${one.id}`);
    await page.evaluate(() => window.finishReading());
    await page.until(() => window.wasRead);
    await new Promise((r) => { setTimeout(r, 200); });
    assert.equal(await page.code(), 'mine');
    assert.deepEqual((await saved(page)).drafts, mine.drafts);
  });
  on('gives the same count as the progress bar, whatever else is saved', { before: saves({ done: { 'old/lesson': '2026-01-01' }, drafts: {}, last: null }) }, async (page) => {
    await page.choose('#upload', theirs());
    await page.click('#upload-yes');
    await told(page, 'You have now finished 1 of');
    assert.match(await page.text('.meter'), /1 of/);
  });
  on('says so when it cannot be read', { before: saves(mine) }, async (page) => {
    await page.evaluate(() => { File.prototype.text = async () => { throw new DOMException('technical'); }; });
    await page.choose('#upload', theirs());
    await told(page, 'Could not read this file. Try choosing it again.');
  });
  on('fits a phone, with its questions open', { before: saves(mine), width: 320, height: 640 }, async (page) => {
    const fits = (selector) => page.evaluate((s) => [...document.querySelectorAll(`${s}, ${s} *`)].every((el) => {
      const r = el.getBoundingClientRect();
      return r.left >= 0 && r.right <= innerWidth && el.scrollWidth <= Math.max(el.clientWidth, innerWidth);
    }), selector);
    assert.ok(await fits('#your-progress'));
    await page.click('#forget');
    assert.ok(await fits('#forget-dialog'));
    await page.press('Escape');
    await page.choose('#upload', theirs());
    await page.until(() => document.getElementById('upload-dialog').open);
    assert.ok(await fits('#upload-dialog'));
  });

  on('is refused when it is something else, or cannot be saved', { before: saves(mine) }, async (page) => {
    const file = await page.download('#download');
    const good = readFileSync(file, 'utf8');
    writeFileSync(file, '<b>hello</b>');
    await page.choose('#upload', file);
    await told(page, "isn't a Rustractive progress file");
    assert.deepEqual(await saved(page), mine);
    writeFileSync(file, good);
    await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; });
    await page.choose('#upload', file);
    await page.until(() => document.getElementById('upload-dialog').open);
    await page.click('#upload-yes');
    await told(page, 'Could not save the progress');
  });
});

describe('the editor', () => {
  const edit = async (page, code, from, to = from) => {
    await page.write(code);
    await page.evaluate((a, b) => document.getElementById('code').setSelectionRange(a, b), from, to);
  };
  const url = `${SITE}#/playground`;
  on('indents', { url }, async (page) => {
    await edit(page, 'a\nb', 0);
    await page.press('Tab');
    assert.equal(await page.code(), '    a\nb');
    await page.press('Shift+Tab');
    assert.equal(await page.code(), 'a\nb');
    await page.press('Shift+Tab'); // nothing left to remove
    assert.equal(await page.code(), 'a\nb');
    await edit(page, 'a\n\nb', 0, 4);
    await page.press('Tab');
    assert.equal(await page.code(), '    a\n\n    b');
  });
  on('adds, skips and removes matching brackets', { url }, async (page) => {
    await edit(page, '', 0);
    await page.type('f(');
    assert.equal(await page.code(), 'f()');
    await page.type(')');
    assert.equal(await page.code(), 'f()');
    await page.type('{');
    await page.press('Enter');
    assert.equal(await page.code(), 'f(){\n    \n}');
    await edit(page, 'if x {', 6);
    await page.press('Enter');
    assert.equal(await page.code(), 'if x {\n    ');
    await edit(page, '', 0);
    await page.press('[', 'Backspace');
    assert.equal(await page.code(), '');
    await edit(page, 'word', 0, 4);
    await page.type('"');
    assert.equal(await page.code(), '"word"');
    await edit(page, 'it', 2);
    await page.type('"'); // a closing quote stays single
    assert.equal(await page.code(), 'it"');
  });
  on('turns lines into comments and back', { url }, async (page) => {
    await edit(page, '  a\n\nb', 0, 6);
    await page.press('Control+/');
    assert.equal(await page.code(), '  // a\n\n// b');
    await page.press('Control+/');
    assert.equal(await page.code(), '  a\n\nb');
  });
  on('lets the keyboard leave', { url }, async (page) => {
    await edit(page, 'a', 0);
    await page.press('Escape', 'Tab');
    assert.equal(await page.code(), 'a');
    assert.notEqual(await page.evaluate(() => document.activeElement.id), 'code');
  });
  on('runs and checks with shortcuts', { url: at(first.id), playground: works() }, async (page) => {
    await page.click('#code');
    await page.press('Control+Enter');
    await page.until(() => /Output/.test(document.getElementById('result').innerText));
    assert.equal(await page.text('.verdict'), null);
    await page.press('Control+Shift+Enter');
    await page.until(() => document.querySelector('.verdict'));
  });
  on('ignores shortcuts while a question is open', { url: at(first.id), playground: works() }, async (page) => {
    await page.click('#reset');
    await page.press('Control+Enter');
    await page.press('Escape');
    await page.until(() => !document.getElementById('dialog').open);
    await page.press('Control+Enter');
    await page.until(() => /Output/.test(document.getElementById('result').innerText));
    assert.equal(page.requests.length, 1);
  });
  on('ignores a second press while busy', { url, playground: works() }, async (page) => {
    await page.click('#code');
    await page.press('Control+Enter', 'Control+Enter');
    await page.until(() => /Output/.test(document.getElementById('result').innerText));
    assert.equal(page.requests.length, 1);
  });
});

describe('the Playground', () => {
  on('gets one request less when Check follows Run', { url: at('structs/methods') }, async (page) => {
    await page.write(course.byId.get('structs/methods').solution);
    const used = async (button) => { const n = page.requests.length; await page.go(button); return page.requests.length - n; };
    assert.deepEqual([await used('#run'), await used('#check'), await used('#check')], [1, 1, 2]);
    assert.match(await page.text('.verdict'), /Lesson complete/);
  });
  on('may be busy, full or away, and the code survives', { url: at(first.id) }, async (page) => {
    page.expectNetworkErrors = true;
    await page.write('fn main() { println!("mine"); }');
    const cases = [
      [async () => ({ status: 500, body: { error: 'The operation timed out: deadline has elapsed' } }), /never ends, or the Rust Playground is busy/],
      [async () => ({ status: 429, body: 'no' }), /too many requests/],
      [async () => ({ status: 503, body: 'no' }), /could not run this just now/],
      [async () => null, /Could not reach the Rust Playground/],
    ];
    for (const [playground, message] of cases) {
      page.playground = playground;
      for (const button of ['#run', '#check']) {
        await page.go(button);
        assert.match(await page.text('#result'), message);
      }
    }
    page.playground = works('mine\n');
    await page.go('#run');
    assert.match(await page.text('#result'), /mine/);
    assert.match(await page.code(), /mine/);
  });
});

describe('the page', () => {
  on('works when the file is opened directly', { url: `${FILE}#/learn/${first.id}` }, async (page) => {
    await page.write(first.solution);
    await page.go('#check');
    assert.match(await page.text('.verdict'), /Lesson complete/);
    await page.reload(FILE);
    assert.match(await page.text('.meter'), /1 of/);
  });
  for (const [where, url] of [['the site', SITE], ['the file', FILE]]) {
    on(`can load its icon from ${where}`, { url }, async (page) => {
      assert.ok(await page.evaluate(async () => {
        const icon = new Image();
        icon.src = document.querySelector('link[rel=icon]').href;
        await icon.decode();
        return icon.naturalWidth > 0;
      }));
    });
  }
  on('survives damaged saved progress', { before: () => { localStorage.setItem('rustractive-progress', '{broken'); } }, async (page) => {
    assert.match(await page.text('.actions a'), /Start the course/);
  });
  on('ignores a saved draft that is not text', { url: at(first.id), before: () => { localStorage.setItem('rustractive-progress', '{"drafts":{"hello-rust/hello":5,"playground":{}}}'.replace('hello-rust/hello', location.hash.slice(8))); } }, async (page) => {
    assert.equal(await page.code(), first.starter);
  });
  on('still works when the browser refuses to save', { url: at(first.id), playground: works('Hello, Rust!\n'), before: () => { Storage.prototype.setItem = () => { throw new Error('full'); }; } }, async (page) => {
    await page.write('fn main() {}');
    await page.until(() => document.getElementById('saved').textContent === 'Not saved');
    await page.go('#check');
    assert.match(await page.text('.verdict'), /Lesson complete/);
  });
  on('handles unknown addresses and links to a chapter', {}, async (page) => {
    for (const bad of ['#/nope', '#/learn/nope/nope', '#/learn/ownership']) {
      await page.visit(bad);
      assert.equal(await page.text('h1'), 'Page not found');
    }
    await page.visit('#/#lifetimes');
    assert.ok(await page.evaluate(() => Math.abs(document.getElementById('lifetimes').getBoundingClientRect().top) < 40));
  });
  on('keeps its Back button clear of the line numbers on a phone', { url: at('structs/methods'), width: 375, height: 750 }, async (page) => {
    const covered = await page.evaluate(() => {
      const back = document.querySelector('.foot a');
      const found = [];
      for (let y = 0; y < document.documentElement.scrollHeight; y += 20) {
        scrollTo(0, y);
        const r = back.getBoundingClientRect();
        if (r.bottom <= innerHeight && !back.contains(document.elementFromPoint(r.x + 4, r.y + r.height / 2))) found.push(y);
      }
      return found;
    });
    assert.deepEqual(covered, []);
  });
  on('fits a phone on every page', { width: 375, height: 750 }, async (page) => {
    for (const url of ['/', '/playground', ...course.steps.map((s) => s.url)]) {
      await page.visit(`#${url}`);
      const [title, wide] = await page.evaluate(() => [document.title, document.documentElement.scrollWidth]);
      assert.ok(wide <= 375, `${title} is ${wide} px wide`);
    }
  });
});

describe('the visit counter', () => {
  // With no site code, the published page must count nothing.
  const expected = COUNTER ? 1 : 0;
  const events = (page) => page.visits.map((v) => new URL(v.url).searchParams).filter((q) => q.get('e')).map((q) => q.get('p'));
  /** Chrome may send a count a moment after the page has changed. Waits for all of them, and a little longer for one too many. */
  const arrived = async (list, length) => {
    for (const end = Date.now() + 5000; list().length < length && Date.now() < end;) await sleep(25);
    await sleep(100);
  };
  const visited = async (page, n) => { await arrived(() => page.visits, n); assert.equal(page.visits.length, n); };
  const counted = async (page, ...names) => {
    const want = COUNTER ? names : [];
    await arrived(() => events(page), want.length);
    assert.deepEqual(events(page), want);
  };
  on('counts one visit to the published course, and says so', { url: LIVE }, async (page) => {
    await page.visit(`#/learn/${first.id}`);
    await page.visit('#/');
    await visited(page, expected);
    assert.equal((await page.text('body')).includes('GoatCounter'), Boolean(COUNTER));
    for (const { url, headers } of page.visits) {
      assert.match(url, /\/count\?p=%2Frustractive&rnd=\d+$/);
      assert.equal(headers.Referer, undefined);
    }
  });
  const [chapter] = course.chapters;
  const steps = course.steps.filter((s) => s.id.startsWith(`${chapter.slug}/`));
  const nearly = { app: 'rustractive', version: 1, done: Object.fromEntries(steps.slice(0, -1).map((s) => [s.id, '2026-12-25T10:00:00.000Z'])), drafts: {}, last: null };
  on('counts restored progress, and a chapter once, when its last step is finished', { url: LIVE }, async (page) => {
    const folder = mkdtempSync(path.join(tmpdir(), 'rustractive-count-'));
    try {
      const file = path.join(folder, 'progress.json');
      writeFileSync(file, JSON.stringify(nearly));
      await page.choose('#upload', file);
      await page.until(() => /Progress added/.test(document.getElementById('moved').textContent));
      await counted(page, 'progress-restored');
      await page.visit(`#${steps.at(-1).url}`);
      for (let time = 0; time < 2; time++) {
        for (const [i, q] of chapter.quiz.entries()) await page.click(`fieldset[data-q="${i}"] input[value="${q.answer}"]`);
        await page.click('#quiz button');
        await page.until(() => /All correct/.test(document.getElementById('score').textContent));
        await page.visit('#/');
        await page.visit(`#${steps.at(-1).url}`);
      }
      await counted(page, 'progress-restored', `chapter-finished/${chapter.slug}`);
    } finally { rmSync(folder, { recursive: true }); }
  });
  on('counts a chapter as started once, at the first change to its code', { url: `${LIVE}#/learn/${first.id}` }, async (page) => {
    await counted(page); // only looking is not starting
    for (const lesson of [first, second]) {
      await page.visit(`#/learn/${lesson.id}`);
      await page.write('fn main() { /* secret */ }');
      await page.until(() => document.getElementById('saved').textContent === 'Saved');
    }
    await page.visit('#/playground'); // belongs to no chapter
    await page.write('fn main() { /* secret */ }');
    await page.until(() => document.getElementById('saved').textContent === 'Saved');
    await page.click('#reset');
    await page.click('#dialog-actions button');
    await page.until(() => /fearless/.test(document.getElementById('code').value));
    await counted(page, `chapter-started/${chapter.slug}`);
    assert.ok(page.visits.every((v) => !v.url.includes('secret')));
  });
  on('does not count a chapter again after Reset', { url: `${LIVE}#/learn/${first.id}` }, async (page) => {
    const wait = () => page.until(() => document.getElementById('saved').textContent === 'Saved');
    await page.write('fn main() {}');
    await wait();
    await page.click('#reset');
    await page.click('#dialog-actions button');
    await page.until((s) => document.getElementById('code').value === s, first.starter);
    await wait();
    await counted(page, `chapter-started/${chapter.slug}`);
  });
  on('waits until a page loaded in advance is shown', { url: LIVE, before: () => { Object.defineProperty(document, 'prerendering', { get: () => true }); } }, async (page) => {
    await page.visit('#/');
    await visited(page, 0);
    const shown = Date.now();
    await page.evaluate(() => document.dispatchEvent(new Event('prerenderingchange')));
    await page.visit(`#/learn/${first.id}`);
    await visited(page, expected);
    // Each count carries the time it was made, so one sent too early shows even if it arrives late.
    for (const { url } of page.visits) assert.ok(Number(new URL(url).searchParams.get('rnd')) >= shown);
  });
  on('does not blame the Playground when the learner leaves', { url: `${LIVE}#/learn/${first.id}` }, async (page) => {
    page.expectNetworkErrors = true;
    page.playground = async () => null;
    await page.evaluate(() => dispatchEvent(new Event('pagehide')));
    await page.go('#run');
    await counted(page);
    await page.evaluate(() => dispatchEvent(new Event('pageshow'))); // back again
    await page.go('#run');
    await counted(page, 'playground-unavailable');
  });
  on('does not hold up the page when the counter never answers', { url: SITE }, async (page) => {
    page.stallCounter = true;
    await page.reload(LIVE); // waits for the page to finish loading
    assert.equal(await page.evaluate(() => document.readyState), 'complete');
  });
  on('counts a failing Playground once per press, but not code that does not compile', { url: `${LIVE}#/learn/structs/methods` }, async (page) => {
    await page.go('#check');
    page.playground = async () => ({ status: 429, body: 'no' });
    page.expectNetworkErrors = true;
    await counted(page, 'chapter-started/structs');
    await page.go('#check'); // sends two requests
    await page.until(() => /too many requests/.test(document.getElementById('result').innerText));
    await counted(page, 'chapter-started/structs', 'playground-unavailable');
    await page.go('#run');
    await counted(page, 'chapter-started/structs', 'playground-unavailable', 'playground-unavailable');
  });
  on('does not count any other address', { url: SITE }, async (page) => {
    await page.visit(`#/learn/${first.id}`);
    await visited(page, 0);
    await page.visit('#/');
    assert.doesNotMatch(await page.text('body'), /GoatCounter/);
  });
  test('a blocked counter changes nothing for the learner', async () => {
    const page = await chrome.open({ url: SITE });
    page.expectNetworkErrors = true;
    page.blockCounter = true;
    await page.reload(`${LIVE}#/learn/${first.id}`);
    await page.write(first.solution);
    await page.go('#check');
    assert.match(await page.text('.verdict'), /Lesson complete/);
    await visited(page, 2 * expected); // the visit, and the chapter started
    assert.deepEqual(await page.close(), []);
  });
});

test('a crash of Chrome stops the tests instead of hanging them', async () => {
  const other = await launch();
  const page = await other.open();
  const waiting = assert.rejects(page.evaluate(() => new Promise(() => {})), /Chrome stopped/);
  other.crash();
  await waiting;
  await assert.rejects(page.text('h1'), /Chrome stopped/);
  await other.close();
});

on('the whole course can be finished from start to end', {}, async (page) => {
  await page.click('.actions a');
  for (const step of course.steps) {
    await page.until((h, t) => location.hash === h && document.title.startsWith(`${t} |`), `#${step.url}`, step.title);
    const lesson = course.byId.get(step.id);
    if (lesson) {
      await page.click('#solution');
      await page.click('#dialog-actions button');
      await page.go('#check');
      assert.match(await page.text('.verdict') ?? '', /Lesson complete/, step.id);
    } else {
      const { quiz } = course.chapters.find((c) => step.id === `${c.slug}/quiz`);
      for (const [i, q] of quiz.entries()) await page.click(`fieldset[data-q="${i}"] input[value="${q.answer}"]`);
      await page.click('#quiz button');
      await page.until(() => /All correct/.test(document.getElementById('score').textContent));
    }
    await page.click('#next');
  }
  await page.until(() => document.querySelector('.meter'));
  assert.match(await page.text('.where'), /finished the whole course/);
});
