# Working with Cargo
Use code written by others: how versions work, how Cargo picks them, and the tools that come with it.

## versions | What a version number promises
Your project lists the crates it needs in `Cargo.toml`. They are called its **dependencies**. `cargo add rand` writes such a line for you:

```text
[dependencies]
rand = "0.9.1"
regex = "1.11"
```

A version has three numbers, `major.minor.patch`:

- **patch** goes up when something is repaired
- **minor** goes up when something is added, and old code still works
- **major** goes up when old code may stop working

So `"1.2.3"` doesn't mean exactly that version. It means "1.2.3, or anything newer that shouldn't break my code":

```text
"1.2.3"   allows 1.2.4 and 1.9.0, but not 2.0.0
"0.2.3"   allows 0.2.9, but not 0.3.0
"0.0.3"   allows only 0.0.3
```

Versions that start with 0 are stricter, because a young crate still changes a lot. The rule behind all three lines: **the first number that isn't 0 must stay the same.**

You can't edit a real `Cargo.toml` in this editor. In this chapter you'll write small versions of Cargo's own rules instead, which is the best way to remember them.

### Task
- Complete `allows`, which says whether a project that asks for `wanted` may use `found`
- Older versions than `wanted` are never allowed
- Versions are tuples, so you can compare them with `<`

### Output
```
1.2.3 -> 1.9.0: true
1.2.3 -> 2.0.0: false
0.2.3 -> 0.3.0: false
```

### Hint
Check `found < wanted` first. Then there are three cases: `wanted.0 > 0`, `wanted.1 > 0`, and everything else.

## choosing-versions | How Cargo chooses, and Cargo.lock
Two crates in your project may need the same third crate. Cargo looks for the newest version that suits both, so that it only has to build one. If there is none, because one needs `1.x` and the other `2.x`, your program gets both versions.

The result is written to `Cargo.lock`, with the exact version of every crate. From then on, everyone who builds your project gets the same ones, even if newer versions have come out.

- `cargo update` looks for newer versions within the rules, and rewrites `Cargo.lock`
- `cargo tree` shows which crate needs which
- To move to a new major version, change `Cargo.toml` yourself and read what has changed

Put `Cargo.lock` in Git along with your code. The folder `target/` doesn't belong there.

### Task
- Complete `newest_for_all`: return the newest version in `available` that every version in `wanted` allows, or `None`
- The list isn't sorted. `allows` from the last lesson is there to use

### Output
```
Some((1, 4, 2))
None
```

### Hint
Keep a `let mut best = None;`. For each version, check `wanted.iter().all(|w| allows(*w, *v))`. An `Option` can be compared too, and `None` counts as smaller than any `Some`.

## features-and-tools | Features, builds and tools
Many crates have parts you can switch on, called **features**. You only build what you use:

```text
[dependencies]
serde = { version = "1", features = ["derive"] }

[dev-dependencies]
tempfile = "3"
```

A feature can switch on others. Crates under `dev-dependencies` are used for your tests only, and people who use your crate don't get them.

There are two kinds of build. `cargo build` is made quickly and has extra checks. `cargo build --release` takes longer to make and runs much faster. Always measure speed with `--release`.

These tools are part of a normal installation:

- `cargo fmt` lays out your code in the usual style
- `cargo clippy` gives advice, like an experienced colleague reading along
- `cargo doc --open` turns `///` comments into a website

And when your project grows:

- A **workspace** keeps several crates together, with one `Cargo.lock`
- `cargo audit` warns about crates with known security problems. Install it with `cargo install cargo-audit`
- `cargo publish` puts your crate on [crates.io](https://crates.io/) for everyone. A published version can't be changed afterwards, so look twice

Before you add a crate, look at its page. Is it still looked after? Do many projects use it? Can you do without? Every dependency is code you trust.

### Task
- Complete `switch_on`, which adds a feature to `on`, and then every feature that it switches on in turn
- `features` holds the features each one switches on directly. One that isn't in the map switches on nothing else

### Output
```
{"images", "png", "web", "zip"}
```

### Hint
Add the name first with `on.insert(name.to_string());`. Then use `if let Some(more) = features.get(name)`, and call `switch_on` again for each of them. A function may call itself.

## Recap
- `"1.2.3"` allows newer versions, as long as the first number that isn't 0 stays the same
- `Cargo.lock` records exact versions, and `cargo update` refreshes them
- Features switch on parts of a crate, and `dev-dependencies` are for tests
- Run `cargo fmt` and `cargo clippy` often, and choose crates with care

## Quiz
? Your `Cargo.toml` asks for `"0.4.2"`. Which version may Cargo use?
( ) 1.0.0
( ) 0.5.0
(x) 0.4.9
= The first number that isn't 0 is the 4, and it has to stay the same.
? Why does a project keep `Cargo.lock`?
(x) So that everyone builds with the same versions
( ) To stop others from changing the code
( ) To make the program faster
= Without it, the same project could be built from different versions next week.
? You only need a crate in your tests. Where does it go?
( ) `[dependencies]`
(x) `[dev-dependencies]`
( ) `Cargo.lock`
= Your tests can use it, but your finished program won't contain it.
