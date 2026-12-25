// Starts the site: reads the course from the page, draws the screen named in the address, saves progress.
import { parseCourse } from './parse.js';
import { makeChecker } from './check.js';
import { gradeQuiz } from './quiz.js';
import { EMPTY, makeStore } from './state.js';
import { PLAYGROUND, errorView, homeView, lessonView, playgroundView, quizView } from './views.js';
import { startIde } from './ide.js';
import { startQuiz } from './quiz-page.js';
import { runRust, shareRuns } from './playground.js';
import { packProgress, readProgress } from './transfer.js';

const KEY = 'rustractive-progress';
const { files, sources, puzzles } = JSON.parse(document.getElementById('course-data').textContent);
const course = parseCourse(files, sources, puzzles);
const runs = shareRuns(runRust);
const checkLesson = makeChecker(runs.forCheck);

function readSaved() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY)) ?? {};
    const drafts = Object.fromEntries(Object.entries(s.drafts ?? {}).filter(([, code]) => typeof code === 'string'));
    return { done: { ...s.done }, drafts, last: typeof s.last === 'string' ? s.last : null };
  } catch { return structuredClone(EMPTY); }
}
const lessonOf = (id) => course.byId.get(id);
let store = makeStore(readSaved(), write);
function write(state) { localStorage.setItem(KEY, JSON.stringify(state)); }
// Another tab may have moved on, so start from what is saved now.
const fresh = () => { store = makeStore(readSaved(), write); return store; };
const quietly = (fn) => { try { fn(); } catch { /* storage is full or switched off */ } };

const api = {
  run: ({ code }) => runs.run(code),
  async check({ lesson, code }) {
    // Save before waiting: by the time the answer arrives, the learner may have newer code.
    quietly(() => fresh().saveDraft(lesson, code));
    const result = await checkLesson(lessonOf(lesson), code);
    if (result.passed) quietly(() => fresh().finish(lesson));
    return result;
  },
  draft({ lesson, code }) { fresh().saveDraft(lesson, code); return { saved: true }; },
  reset({ lesson }) { quietly(() => fresh().dropDraft(lesson)); return { code: lesson === 'playground' ? PLAYGROUND : lessonOf(lesson).starter }; },
  solution: ({ lesson }) => ({ code: lessonOf(lesson).solution }),
  quiz({ chapter, answers }) {
    const result = gradeQuiz(course.chapters.find((c) => c.slug === chapter), answers);
    if (result.passed) quietly(() => fresh().finish(`${chapter}/quiz`));
    return result;
  },
  explain: ({ code }) => ({ html: `<p>Rust has an official explanation of this error, with examples.</p><p><a href="https://doc.rust-lang.org/error_codes/${code}.html" target="_blank" rel="noreferrer">Read about ${code}</a></p>` }),
};
const post = async (name, body) => api[name](body);

const site = {
  version: 'Rust Playground',
  note: 'Free to use, with no account. When you press Run or Check, your code is sent to the <a href="https://play.rust-lang.org/" target="_blank" rel="noreferrer">Rust Playground</a>, which compiles and runs it. Your progress is saved only in this browser. You may share and adapt the course with credit, but not commercially, under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="license noreferrer">CC BY-NC-SA 4.0</a>. This is an independent course, not affiliated with the Rust project or the Rust Foundation.',
};

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function download() {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([packProgress(fresh().all)], { type: 'application/json' }));
  link.download = `rustractive-progress-${new Date().toLocaleDateString('sv')}.json`; // Swedish dates read 2026-12-25
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

/** Uses a progress file, after asking if there is already progress here. */
async function upload(file) {
  const tell = (text) => { document.getElementById('moved').textContent = text; };
  const dialog = document.getElementById('upload-dialog');
  const text = await file.text().catch(() => null);
  if (!dialog.isConnected) return; // the learner has left the page, so nothing should change
  let found;
  try {
    if (text === null) throw new Error('Could not read this file. Try choosing it again.');
    found = readProgress(text, course);
  } catch (e) { tell(e.message); return; }
  const add = () => {
    try { fresh().merge(found); } catch { tell('Could not save the progress. This browser may be out of space, or not allow saving.'); return; }
    show();
    document.getElementById('upload').focus();
    const done = course.steps.filter((s) => store.isDone(s.id)).length;
    // Screen readers only notice a change to text that was already on the page.
    const status = document.getElementById('moved');
    setTimeout(() => { status.textContent = `Progress added. You have now finished ${done} of ${plural(course.steps.length, 'step')}.`; }, 100);
  };
  // Look at what is saved now: another tab may have added progress since this page was drawn.
  if (fresh().isEmpty) { add(); return; }
  const replaced = Object.entries(found.drafts).filter(([id, code]) => (fresh().draft(id) ?? code) !== code).length;
  const date = found.saved ? `, saved on ${found.saved.toLocaleDateString('en-GB', { dateStyle: 'long' })}` : '';
  document.getElementById('upload-about').textContent = `This file has ${plural(Object.keys(found.done).length, 'finished step')}${date}. Everything you have finished here stays finished.${
    replaced ? ` The file has different code in ${plural(replaced, 'place')}, and it will replace the code you have here.` : ''}`;
  document.getElementById('upload-yes').onclick = () => { dialog.close(); add(); };
  dialog.showModal();
}

/** The home page's buttons for moving progress to another browser, and for erasing it. */
function startHome() {
  const input = document.getElementById('upload-file');
  document.getElementById('download')?.addEventListener('click', download);
  document.getElementById('upload').addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const [file] = input.files;
    if (file) await upload(file);
    input.value = ''; // so that the same file can be chosen again
  });
  document.getElementById('move-in')?.addEventListener('click', () => {
    document.getElementById('your-progress').scrollIntoView();
    document.getElementById('upload').focus({ preventScroll: true });
  });
  const dialog = document.getElementById('forget-dialog');
  document.getElementById('forget')?.addEventListener('click', () => dialog.showModal());
  document.getElementById('forget-yes')?.addEventListener('click', () => {
    dialog.close();
    quietly(() => localStorage.removeItem(KEY));
    show();
  });
}

let stop = null;
let first = true;
function show() {
  stop?.();
  stop = null;
  fresh();
  const [route, anchor] = (location.hash.slice(1) || '/').split('#');
  const parts = route.split('/').filter(Boolean);
  const chapter = course.chapters.find((c) => c.slug === parts[1]);
  const context = { course, store, site, version: site.version };
  let view;
  let start;
  if (!parts.length) { view = homeView(context); start = startHome; }
  else if (route === '/playground') { view = playgroundView(context); start = startIde; }
  else if (parts[0] === 'learn' && parts.length === 3 && parts[2] === 'quiz' && chapter?.quiz.length) { view = quizView({ ...context, chapter }); start = startQuiz; }
  else if (parts[0] === 'learn' && parts.length === 3 && lessonOf(`${parts[1]}/${parts[2]}`)) { view = lessonView({ ...context, lesson: lessonOf(`${parts[1]}/${parts[2]}`) }); start = startIde; }
  else view = errorView('Page not found');
  if (parts[0] === 'learn' && start) quietly(() => store.visit(`${parts[1]}/${parts[2]}`));
  document.title = view.title;
  document.body.className = view.cls;
  document.body.innerHTML = view.body;
  scrollTo(0, 0);
  if (anchor) document.getElementById(anchor)?.scrollIntoView();
  if (start) stop = start({ post });
  // A page load would tell screen readers where they are, so a drawn page has to as well.
  if (!first && !anchor) {
    const title = document.querySelector('h1');
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
  first = false;
}
addEventListener('hashchange', show);
show();
