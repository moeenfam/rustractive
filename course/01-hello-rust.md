# Hello, Rust
Write your first program, print values, and learn to read what the compiler tells you.

## first-program | Your first program
Every Rust program starts in a function called `main`. The keyword `fn` declares a function, and the curly braces hold its body.

```rust
fn main() {
    println!("Good morning!");
}
```

`println!` prints a line of text. The `!` means it is a **macro**, not an ordinary function: it writes some code for you at compile time. Statements end with a semicolon.

When you press **Run**, your code goes to the official Rust Playground, which compiles it with the real Rust compiler, runs the program and sends back what it printed.

### Task
- Inside `main`, print exactly `Hello, Rust!`
- Press **Run** to see your output, then **Check** to finish the lesson

### Output
```
Hello, Rust!
```

### Hint
Copy the shape of the example: `println!("...");`. Capital letters and punctuation have to match.

## printing-values | Printing values
A pair of braces in a format string is a placeholder. You can fill it with arguments that follow, or name a variable right inside the braces.

```rust
let city = "Oslo";
println!("{} is cold", city);
println!("{city} is cold");
println!("{} + {} = {}", 2, 3, 2 + 3);
```

To stay short, examples often leave out `fn main()`. In your own code, lines like these go inside it.

After a colon you can ask for a particular format. `{:.2}` prints two decimal places, and `{:>6}` pads to six characters, aligned right.

```rust
println!("{:.2}", 3.14159); // 3.14
println!("[{:>6}]", 42);    // [    42]
```

### Task
- Print `Coffee costs 3.50` using the variables and a two-decimal format
- Print `Two cost 7.00` by multiplying `price` inside the `println!`

### Output
```
Coffee costs 3.50
Two cost 7.00
```

### Require
price\s*\*|\*\s*price => Calculates the second price from `price`

### Hint
A named placeholder can carry a format too: `{price:.2}`. Rust won't multiply a decimal by a whole number, so write `2.0` rather than `2`.

## reading-errors | Reading compiler errors
The Rust compiler is strict, but it explains itself. A typical error looks like this:

```text
error[E0425]: cannot find value `totl` in this scope
 --> main.rs:3:20
  |
3 |     println!("{}", totl);
  |                    ^^^^ not found in this scope
  |
help: a local variable with a similar name exists
  |
3 |     println!("{}", total);
  |                       +
```

Read it in this order:

- The **first line** says what went wrong
- The **arrow** gives the file, line and column
- The **help** often contains the fix

Codes such as `E0425` have a longer explanation. In this editor you can click a code to read it.

### Task
- Run the program and read the errors
- Fix all three mistakes so that it prints `The total is 15`

### Output
```
The total is 15
```

### Hint
Fix one error and run again. The compiler can hide later errors until the first is gone. Look for a missing semicolon, a misspelled macro and a misspelled variable.

## Recap
- A program starts in `main`, and `println!` prints a line
- `{}` is a placeholder, and `{:.2}` asks for two decimal places
- Compiler errors tell you what, where, and often how to fix it

## Quiz
? What does the `!` in `println!` tell you?
( ) The text is printed loudly, as an error
(x) `println!` is a macro
( ) The function might fail
= Macros are called with `!`. They expand into ordinary Rust code while the program compiles.
? Which function does a Rust program start in?
( ) `start`
( ) The first one in the file
(x) `main`
= Execution always begins in `main`, wherever it appears in the file.
? What does `println!("{:.1}", 2.75)` do?
(x) Prints the number with one decimal place
( ) Prints only the first character
( ) Fails to compile
= The `.1` after the colon sets the precision for a decimal number.
