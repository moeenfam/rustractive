# Input and files
Let your programs read what people type, take options, and remember things in files.

## reading-input | Reading what someone types
Text typed in a terminal arrives through **standard input**. You can read it line by line:

```rust
use std::io;

for line in io::stdin().lines() {
    let line = line.unwrap();
    println!("You typed: {line}");
}
```

Reading can fail, so every line is a `Result`. The text comes without the line break at the end.

A function that only accepts the keyboard is hard to test. `BufRead` is the trait behind `lines()`, so take that instead. Your function then works with the keyboard, a file, or a piece of text in a test:

```rust
use std::io::BufRead;

fn count_lines(input: impl BufRead) -> usize {
    input.lines().count()
}

count_lines(io::stdin().lock());      // the keyboard
count_lines("one\ntwo\n".as_bytes()); // text in memory
```

Nobody can type into a running program in this editor, so `main` uses text in memory. On your own computer, you would pass in `io::stdin().lock()`.

### Task
- Complete `total`, which adds up the numbers in the input, one per line
- Ignore spaces around a number, and skip every line that isn't a number

### Output
```
Total: 12
```

### Hint
Loop with `for line in input.lines()`. After `let line = line.unwrap();`, use `if let Ok(n) = line.trim().parse::<i32>()` to pick out the numbers.

## arguments | Command-line arguments
Many programs take their options when they start, such as `cargo build --release`. `std::env::args()` gives you those words:

```rust
use std::env;

let args: Vec<String> = env::args().skip(1).collect();
```

The first one is the name of the program itself, which is why it is skipped. While you work on a project, put your own arguments after `--`:

```text
cargo run -- Ada --loud
```

Keep `main` small. Let one function turn the words into a struct, so that the rest of the program has clear, checked values. For a program with many options, most people use the crate `clap`.

### Task
- Complete `parse_args`, which turns the words into `Options`
- `--loud` switches `loud` on. It can stand before or after the name
- For any other word that starts with `--`, return `Err` with `unknown option --x`, using the real word
- Any other word is the name. If there is no name, return `Err` with `missing name`

### Output
```
Hello, Ada
HELLO, ALAN
Error: unknown option --quiet
Error: missing name
```

### Hint
Start with `let mut name = None;` and `let mut loud = false;`, then go through `args` in a loop. `arg.starts_with("--")` tells you whether a word is an option. At the end, `name.ok_or(String::from("missing name"))?` gives you the name or returns the error.

## files | Reading and writing files
For whole files, two functions are enough:

```rust
use std::fs;

fs::write("notes.txt", "Buy milk\n")?;
let text = fs::read_to_string("notes.txt")?;
```

Both return an `io::Result`, because a file can be missing or protected. In a function that returns `io::Result<...>`, you can pass that on with `?`.

`fs::write` replaces what was there. To add to a file, open it with `OpenOptions`:

```rust
use std::fs::OpenOptions;
use std::io::Write;

let mut file = OpenOptions::new()
    .create(true)  // make the file if it isn't there yet
    .append(true)  // keep what is in it
    .open("notes.txt")?;
writeln!(file, "Call Ada")?;
```

You don't have to close the file. That happens when `file` goes out of scope, by the same rule that frees memory.

Paths have their own type, `Path`, because every system writes them a little differently. `path.join("notes.txt")` adds to a path correctly everywhere.

### Task
- Complete `add_note`, which adds one line to the end of the file and creates the file if needed
- Complete `read_notes`, which returns the lines of the file as a `Vec<String>`
- Pass errors on with `?`

### Output
```
["Buy milk", "Call Ada"]
No notes yet
```

### Hint
In `read_notes`, read the file with `fs::read_to_string(path)?`. Then loop over `text.lines()`, or collect with `.map(String::from).collect()`.

## Recap
- `lines()` reads input line by line, and every line can fail
- Take `impl BufRead` instead of the keyboard, so you can test your function
- Turn the arguments into a struct first, then use the struct
- `fs::write` replaces a file, and `append` adds to it

## Quiz
? Why does `env::args()` usually get a `.skip(1)`?
( ) The first argument is always empty
(x) The first one is the name of the program
( ) Counting starts at 1
= What the user typed after the program's name starts at the second position.
? What does `fs::write` do if the file already exists?
(x) It replaces everything in it
( ) It adds to the end
( ) It returns an error
= To keep the old text, open the file with `OpenOptions` and `append(true)`.
? Why take `impl BufRead` rather than reading `stdin` inside your function?
( ) It makes the keyboard faster
( ) `stdin` can only be used in `main`
(x) The function then also works with files and with text in a test
= The caller decides where the text comes from.
