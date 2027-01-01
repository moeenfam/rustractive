// Everything that makes this the Rust course. The page itself comes from Active Course Maker, whose README explains the settings.
import { defineCourse } from 'active-course-maker';
import { makeChecker } from './src/check.js';
import { project } from './src/files.js';
import { highlight } from './src/highlight.js';
import { crab, favicon } from './src/logo.js';
import { runRust, shareRuns } from './src/playground.js';
import { search } from './src/search.js';

const runs = shareRuns(runRust);
const checkLesson = makeChecker(runs.forCheck);

const link = (url, text) => `<a href="${url}" target="_blank" rel="noreferrer">${text}</a>`;
const counting = ` ${link('https://www.goatcounter.com/', 'GoatCounter')} counts visits, chapters started and finished, uploaded progress files and times the Playground fails. It uses no cookies and never receives your code. Like any website, it sees your IP address and browser details. It uses them for totals, such as visits per country, and says it never saves your IP address (${link('https://www.goatcounter.com/privacy', 'its privacy page')}).`;

export default defineCourse({
  id: 'rustractive', // progress is saved under this name, so changing it would lose everyone's progress
  name: 'Rustractive',
  title: 'Rustractive: learn Rust by solving puzzles',
  description: (course) => `A free, interactive Rust course in your browser: ${course.lessons.length} short puzzles with instant feedback, from Hello World to building your own Vec.`,
  // After changing these texts, the logo or the colours: npm run picture
  share: { url: 'https://moeenfam.github.io/rustractive/', text: 'A free, interactive course in your browser' },
  // Each chapter is also a normal page, for search engines.
  pages: {
    search,
    footer: '<p><a href="https://github.com/moeenfam/rustractive/issues">Report a mistake</a>. Free under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" rel="license">CC BY-NC-SA 4.0</a>. This is an independent course, not affiliated with the Rust project or the Rust Foundation.</p>',
    css: 'h1 { color: var(--link); }',
    facts: {
      isAccessibleForFree: true,
      license: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
      about: { '@type': 'ComputerLanguage', name: 'Rust', url: 'https://www.rust-lang.org' },
      provider: { '@type': 'Person', name: 'moeenfam', url: 'https://github.com/moeenfam' },
    },
  },
  logo: crab,
  favicon,
  theme: {
    bg: 'light-dark(#fff, #0c3237)',
    ink: 'light-dark(#10292d, #e6f1f1)',
    soft: 'light-dark(#4a6367, #a3bfc1)',
    line: 'light-dark(#d3dfe0, #2a5a60)',
    tint: 'light-dark(#eaf4f4, #15454b)',
    link: 'light-dark(#0b5c63, #7fd6d6)',
    backdrop: 'rgb(4 24 27 / .6)',
    accent: '#ff7a55',
    accentHover: '#ff9272',
    onAccent: '#2b0d04',
    hover: 'rgb(127 180 180 / .2)',
    number: 'light-dark(#d9482a, var(--accent))',
    hero: 'linear-gradient(#0d6a71, #0a5058)',
    track: '#06393f',
    bar: '#0b5c63',
    deep: '#061f23',
    deepBar: '#0b3338',
    deepTint: '#14454b',
    deepBox: '#0d363b',
    deepLine: '#1f4a50',
    deepSoft: '#a3bfc1',
    code: '#e2eeee',
    codeDetail: '#cfe0e0',
    gutter: '#7d9ea1',
    selection: 'rgb(127 214 214 / .32)',
    tComment: '#86a8ab',
    tString: '#ffc58f',
    tKeyword: '#ff9c80',
    tType: '#7fe0d3',
    tFunction: '#9fd0ff',
    tNumber: '#f5dc84',
    tAttribute: '#d7b8ff',
  },
  home: {
    heading: 'Learn Rust by solving puzzles',
    intro: (course) => `${course.lessons.length} short lessons, each with a puzzle to solve in code. Your code is compiled and run by the real Rust compiler, and checked as you go.`,
    sourcesTitle: 'More places to learn Rust',
    sourcesIntro: 'These free resources are worth your time, alongside this course or after it.',
    note: ({ counted }) => `Free to use, with no account. When you press Run or Check, your code is sent to the ${link('https://play.rust-lang.org/', 'Rust Playground')}, which compiles and runs it. Your progress is saved only in this browser.${counted ? counting : ''} You may share and adapt the course with credit, but not commercially, under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="license noreferrer">CC BY-NC-SA 4.0</a>. This is an independent course, not affiliated with the Rust project or the Rust Foundation.`,
  },
  texts: {
    ready: 'Rust Playground',
    running: 'Compiling…',
    idle: 'Press Run to see what your code prints, or Check to test it against the task.',
    idlePlayground: 'Press Run to compile and run your code.',
    noscript: 'This interactive course needs JavaScript. You can read <a href="https://doc.rust-lang.org/book/">the official Rust book</a> without it.',
  },

  languages: { rs: { file: 'main.rs', label: 'Rust code', comment: '//', indent: 4 } },
  highlight,
  project,
  playground: { language: 'rs', starter: `// Write any Rust you like. The standard library is available.
fn main() {
    let words = ["fearless", "fast", "friendly"];

    for (i, word) in words.iter().enumerate() {
        println!("{}. {word}", i + 1);
    }
}
` },

  // A puzzle can have a tests.rs, with hidden tests that are added below the learner's code.
  addToLesson(lesson, files) {
    const tests = files.tests?.trimEnd() ?? null;
    if (lesson.output === null && !tests) throw new Error(`Lesson ${lesson.id} has nothing to check`);
    return { tests };
  },
  run: ({ code }) => runs.run(code),
  check: ({ lesson, code }) => checkLesson(lesson, code),
  explain: (code) => `<p>Rust has an official explanation of this error, with examples.</p><p>${link(`https://doc.rust-lang.org/error_codes/${code}.html`, `Read about ${code}`)}</p>`,

  /**
   * GoatCounter counts visits to the published course. `code` is the site's name at goatcounter.com, spelled this way
   * there. To count your own version, change `code`, `host` and `path`. Without `counter`, nothing is counted.
   */
  counter: { code: 'rustroactive', host: 'moeenfam.github.io', path: '/rustractive', failure: 'playground-unavailable' },
  security: { connect: ['https://play.rust-lang.org'] },
});
