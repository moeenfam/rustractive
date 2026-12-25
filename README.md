# Rustractive 🦀

**Learn Rust by solving puzzles.**

A free, interactive Rust course in a single HTML page: 16 chapters, 55 puzzles and 15 quizzes. There
is nothing to install and no account.

Open `index.html` in a browser to use it. You need an internet connection to run code.

## How it works

`index.html` holds the whole course. When a learner presses Run or Check, the page sends their code to
the official [Rust Playground](https://play.rust-lang.org/), which compiles and runs it in its own
sandbox. The course has no server of its own.

Progress and drafts are saved in the learner's browser. To continue in another
browser, press Download progress on the home page, then Upload progress in the other one. The file is
added to what is already there. Clearing the browser's site data erases everything, and so does Reset
progress.

The Playground is a free service run by others. If it is down or limits requests, lessons can still be
read but code can't run. `src/playground.js` is the only file that knows about it, so another way of
running code can replace it.

## Change the course

| Folder | Contents |
| --- | --- |
| `puzzles/` | The Rust code, in real `.rs` files: `puzzles/<chapter>/<lesson>/` |
| `course/` | The text of the lessons, one Markdown file per chapter, in order |
| `src/` | The page itself |
| `test/` | The tests |

Edit the files in these folders, never `index.html` or `favicon.svg`, then rebuild them. You need Node 22.8+ and no npm
packages:

```bash
npm run build
```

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

A `## Recap` section holds the chapter's key points, shown above its quiz. A `## Quiz` section uses
`? question`, `( ) wrong`, `(x) right` and `= explanation`. `course/sources.json` lists the outside
resources.

## Test it

The tests need Node 22.8+, Rust and Chrome, and no npm packages. They never contact the Playground: a
stand-in in `test/support/playground.js` runs the Rust compiler on your computer instead.

```bash
npm test
```

| Command | What it proves |
| --- | --- |
| `npm run test:unit` | Grading, parsing and page content are right, and `index.html` is up to date. Fails below 95% coverage |
| `npm run test:puzzles` | Every solution passes, every untouched starter fails, and the stand-in answers like the real Playground |
| `npm run test:browser` | The built page works in Chrome, from the first click to the finished course. Fails below 95% coverage, or if the page contacts anything unexpected |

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
