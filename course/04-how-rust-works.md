# How Rust works
See what the compiler does with your code, what belongs in a Rust file, and how a real project is laid out.

## compiling | From text to program
You've written some Rust, so let's look behind the **Run** button. Rust code is text in a file that ends in `.rs`. The compiler, `rustc`, turns it into a program in two big steps:

- It **checks** everything: names, types, and whether each value is used safely
- It **translates** the code into instructions for the processor, and saves them as a program file

That file runs on its own. The people who use your program don't need Rust, because nothing has to read your code while it runs. This is a large part of why Rust is fast, and why it reports so many mistakes before your program starts.

The compiler can also do sums for you. A `const` is a value worked out while compiling:

```rust
const MINUTES_PER_DAY: u32 = 24 * 60;
```

A `const` always states its type, is written in capitals, and can sit outside any function. You can even ask the compiler to check a fact. If it's false, there is no program:

```rust
const _: () = assert!(MINUTES_PER_DAY == 1440);
```

### Task
- Press **Run** and read the error. The compiler has caught a wrong number
- Films have 24 frames per second. Correct the constant, and leave the compiler's check as it is
- Complete `frames_in` using `FRAMES_PER_MINUTE`

### Output
```
129600
```

### Require
const\s+_\s*:\s*\(\)\s*=\s*assert!\(\s*FRAMES_PER_MINUTE\s*==\s*1440\s*\) => Keeps the compiler's check
fn\s+frames_in(?:(?!\b(?:fn|const)\s)[\s\S])*FRAMES_PER_MINUTE => Uses `FRAMES_PER_MINUTE` in `frames_in`

### Hint
Change 25 to 24. The body of `frames_in` is one line: `minutes * FRAMES_PER_MINUTE`.

## inside-a-file | What goes in a Rust file
A Rust file is a list of **items**. Functions and constants are items, and so are the types you'll meet in the next chapters. This is a common layout:

```rust
//! Notes about the whole file.

use std::f64::consts::TAU; // names borrowed from elsewhere

const SPOKES: u32 = 32; // fixed values

fn main() { // the program starts here
    println!("{}", rim_length(0.3));
}

/// Notes about the function below.
fn rim_length(radius: f64) -> f64 {
    TAU * radius
}
```

- `use` brings in a name so you can write it the short way. `std` is the standard library, which comes with Rust
- Items can be in any order. `main` can call a function that is written further down
- `let`, `println!` and other steps only work **inside** a function. Outside one, there is no moment at which they would run
- `//` is a note for people reading the code. `///` and `//!` are notes that Rust's tools can turn into documentation pages

### Task
- This file is in a muddle. Move the `let` line to a place where it can run
- `PI` is missing. Bring in `std::f64::consts::PI` near the top, below the `//!` line

### Output
```
707 square cm
```

### Require
\buse\s+(::\s*)?(std|core)\s*::\s*(f64|\{) => Brings in `PI` with a `use` line

### Hint
The `let` line goes first inside `main`. The other missing line is `use std::f64::consts::PI;`.

## cargo | A project on your computer
On your own computer you'll rarely call `rustc` yourself. **Cargo** does it for you, and is installed along with Rust. `cargo new robot` creates this folder:

```text
robot/
├── Cargo.toml     the project's name, version and libraries
└── src/
    └── main.rs    your code, starting with fn main
```

Once you build it, two more things appear. `Cargo.lock` records the exact version of every library, and `target/` holds the finished program. You can delete `target/` whenever you like, since Cargo will make it again.

These commands cover most days:

- `cargo check` looks for errors without making a program, so it's quick
- `cargo run` builds the program and starts it
- `cargo test` runs the tests
- `cargo build --release` takes longer, and makes a program that runs much faster

Rust calls each program or library it builds a **crate**, so your own program is one too. Thousands of shared library crates are free to use at [crates.io](https://crates.io/), and `cargo add` puts one in your project.

### Task
- Teach the robot which command to use. Complete `cargo_command` for these goals: `find errors`, `build and run`, `run the tests` and `make it fast`
- For any other goal, return `cargo help`

### Output
```
find errors: cargo check
build and run: cargo run
run the tests: cargo test
make it fast: cargo build --release
```

### Hint
Compare text with `==`, as in `if goal == "find errors"`. Add an `else if` for each goal, and finish with an `else`.

## many-files | From one file to many
When `main.rs` gets long, you move part of it to a new file. Each file is a **module**: a named group of code.

```text
src/
├── main.rs
└── horn.rs
```

```rust
// In src/horn.rs
pub fn honk() {
    println!("Honk!");
}

// In src/main.rs
mod horn;

fn main() {
    horn::honk();
}
```

- `mod horn;` tells the compiler to load `horn.rs`. Without that line, the file isn't part of your program
- `horn::honk` means "`honk`, inside `horn`"
- `pub` makes a function public. Without it, only code inside `horn.rs` can use it

You can also write a module in the same file, with curly braces where the semicolon was: `mod horn { ... }`. It works the same way. Modules get their own chapter later on.

### Task
This puzzle has more than one file. You'll find them in the list of files by the code.

- `main` can't reach `legs::step` yet. Open `legs.rs` and make `step` public
- Press **New file** and create `battery.rs`. In it, write a public function `drain` that takes a `u32` and returns a `u32`
- `drain` takes 5 away from the charge, but never goes below 0
- Load the new file in `main.rs`, as was done for `legs.rs`

### Output
```
At 5, with 95% left
```

### Require
\bmod\s+battery\s*\{ => Has a module called `battery`

### Hint
Write `mod battery;` at the top of `main.rs`. In `battery.rs` itself, you only write the function. A `u32` can't go below 0, so handle a charge under 5 first: `if charge < 5 { 0 } else { charge - 5 }`.

## Recap
- The compiler checks your code, then turns it into a program that runs on its own
- A file is a list of items, and steps such as `let` belong inside functions
- Cargo creates, builds, runs and tests your projects
- `mod horn;` loads `horn.rs`, and `pub` lets other files use what's inside

## Quiz
? What does a friend need to run the program you built?
( ) Rust and Cargo
( ) Your `.rs` files
(x) Only the program file, built for their kind of computer
= The finished program holds instructions for the processor, so nothing has to read your code.
? You add `src/wheels.rs`, but the compiler seems to ignore it. Why?
( ) File names must start with a capital
(x) No file says `mod wheels;`
( ) It needs its own `fn main`
= A file only joins your program when a `mod` line names it.
? Which command finds mistakes fastest?
(x) `cargo check`
( ) `cargo run`
( ) `cargo build --release`
= It does the checking and skips the slow part, which is making the program.
