# Rustractive 🦀

**Learn Rust by solving puzzles.**

A free, interactive Rust course in the browser: 27 chapters, 91 puzzles and 25 quizzes, from
the first program to building your own `Vec`. There is nothing to install and no account.

**[Start the course](https://moeenfam.github.io/rustractive/)**. You need an internet connection to run code.

## How it works

The build puts the whole course in one HTML page. Each chapter is also a normal page without the editor, so that search
engines can find it. When a learner presses Run or Check, the page sends their code to
the official [Rust Playground](https://play.rust-lang.org/), which compiles and runs it in its own
sandbox. The course has no server of its own.

Progress and drafts are saved in the learner's browser. To continue in another
browser, press Download progress on the home page, then Upload progress in the other one. The file is
added to what is already there. Clearing the browser's site data erases everything, and so does Reset
progress.

The published course uses [GoatCounter](https://www.goatcounter.com/) to count the things below. Each is one
invisible image: no cookies, no outside script, and never the learner's code or what is in their progress
file. Like any web request, it does show GoatCounter the visitor's IP address and browser details. GoatCounter
[says](https://www.goatcounter.com/privacy) it uses them for totals, such as visits per country, and never saves
the IP address.

| Counted as | When |
| --- | --- |
| `/rustractive` | The course is opened |
| `chapter-started/<chapter>` | A learner first changes, resets or checks code in a chapter, or passes its quiz |
| `chapter-finished/<chapter>` | The last missing step of a chapter is done |
| `progress-restored` | A progress file is added. The chapters in it are not counted again |
| `playground-unavailable` | Run or Check fails because the Playground is down or refuses the request |

By default GoatCounter counts the same thing from the same visitor once in 8 hours, so these are closer to numbers
of people than of clicks. Chapters are counted again in another browser, or after Reset progress. Some
things are missed: learners who are offline or block the counter, and chapters in browsers that refuse to
save progress. A run that takes too long is not counted as a Playground failure.

The pages without the editor are not counted, and neither are local copies and versions published elsewhere. To count your own version, change
`counter` in `course.config.js`. Without it, nothing is counted.

The Playground is a free service run by others. If it is down or limits requests, lessons can still be
read but code can't run. `src/playground.js` is the only file that knows about it, so another way of
running code can replace it.

## Change the course

| Folder | Contents |
| --- | --- |
| `puzzles/` | The Rust code, in real `.rs` files: `puzzles/<chapter>/<lesson>/` |
| `course/` | The text of the lessons, one Markdown file per chapter, in order |
| `course.config.js` | Name, texts, colours, and how code is checked |
| `src/` | What only a Rust course needs: the Playground, grading, projects with several files, colours for Rust code, and the texts for search engines in `search.js` |
| `test/` | The tests |

Everything else, such as the editor, the quizzes and saved progress, comes from the library
[Active Course Maker](https://github.com/moeenfam/active-course-maker). You need Node 22.12+:

```bash
npm install
```

This serves the course while you work on it, and reloads the page after every change:

```bash
npm run dev
```

And this writes the finished course to `dist/`:

```bash
npm run build
```

`npm run picture` draws `public/share.png`, the picture that social media show with a link to the course. Run it after changing the logo, the colours or the texts in `share`.

A chapter starts with `# Title` and a summary. Each lesson is `## slug | Title`, followed by the text
and these sections in the Markdown file:

| Section | Contents |
| --- | --- |
| `### Task` | Bullet list of what to do |
| `### Output` | Exact expected output (optional if there are tests) |
| `### Require` | One `regex => label` per line. Start with `!` to forbid something |
| `### Hint` | Optional hint |

Its code goes in `puzzles/<chapter>/<lesson>/`, where both names are the slugs:

| File | Contents |
| --- | --- |
| `starter.rs` | What the learner starts with. Many of these don't compile, on purpose |
| `solution.rs` | One correct answer. You can run it with `rustc solution.rs && ./solution` |
| `tests.rs` | `#[test]` functions, added below the learner's code. Each name becomes a label the learner sees |

A puzzle can also have several files. Then `starter` and `solution` are folders, each with a `main.rs`,
and the learner gets a list of files. The Playground takes one file, so `src/files.js` puts `mod legs;`
and the file `legs.rs` together before the code is sent, and turns line numbers back afterwards.

A `## Recap` section holds the chapter's key points, shown above its quiz. A `## Quiz` section uses
`? question`, `( ) wrong`, `(x) right` and `= explanation`. `course/sources.json` lists the outside
resources, and the parts that the home page divides the chapters into.

## Test it

The tests need Node 22.12+, Rust and Chrome. They never contact the Playground: a
stand-in in `test/support/playground.js` runs the Rust compiler on your computer instead.

```bash
npm test
```

| Command | What it proves |
| --- | --- |
| `npm run test:unit` | Grading, page content and the built file are right. Fails below 95% coverage |
| `npm run test:puzzles` | Every solution passes, every untouched starter fails, and the stand-in answers like the real Playground |
| `npm run test:browser` | The built page works in Chrome, from the first click to the finished course. Fails below 92% coverage, or if the page contacts anything unexpected |

GitHub Actions runs all three on every push to `main` and every pull request. It uses a fixed Rust version, so
a new Rust release can't break the tests by surprise. To move to a newer one, change `RUSTUP_TOOLCHAIN` in
`.github/workflows/test.yml`.

Two commands do use the real Playground, and are only run by hand. `npm run verify` tries every solution
there. `npm run record` saves fresh sample replies in `test/fixtures/`, in case the Playground changes.

## Licence

© 2026 Rustractive contributors

Rustractive is shared under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). You are free
to use, copy, change and share it, as long as you:

- give credit to Rustractive, link to the licence, and say if you changed anything
- don't use it commercially
- share your own version under the same licence

This is a summary. The full terms are in [LICENSE](LICENSE).

## Credits

The lessons are original, and follow the general order of the free official book,
[The Rust Programming Language](https://doc.rust-lang.org/book/). Code runs on the
[Rust Playground](https://github.com/rust-lang/rust-playground). This is an independent project, not
affiliated with the Rust project or the Rust Foundation.

Made proudly with the help of [Claude Code](https://claude.com/claude-code). 🧡
