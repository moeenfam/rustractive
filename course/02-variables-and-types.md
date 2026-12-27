# Variables and types
Store values, choose when they may change, and meet Rust's basic types.

## let-and-mut | Variables and mutability
`let` creates a variable. By default it can't be changed afterwards:

```rust
let score = 10;
score = 20; // error: cannot assign twice to immutable variable
```

Add `mut` when a value really needs to change:

```rust
let mut score = 10;
score = 20;
score += 5;
```

This makes change visible. When you read `let` without `mut`, you know the value stays the same for as long as the variable exists.

### Task
- Make the program compile by letting `lives` change
- Subtract 1 from `lives` before the last line, so it prints `Lives left: 2`

### Output
```
Lives: 5
Lives left: 2
```

### Require
lives\s*-=\s*1|lives\s*=\s*\(?\s*lives\s*-\s*1|lives\s*=\s*-\s*1\s*\+\s*lives => Subtracts 1 from `lives`

### Hint
Put `mut` between `let` and the name. `lives -= 1;` is short for `lives = lives - 1;`.

## number-types | Numbers and conversion
Every value has a type, which tells Rust what kind of value it is. Rust usually works it out, but you can write it after a colon:

```rust
let age: u8 = 41;
let distance: f64 = 12.5;
```

For **whole numbers**, the name of the type tells you two things:

- The letter says if the number can be negative. `i` types can (`-5`), and `u` types can't
- The number says how much space it takes, in bits. More bits means bigger numbers fit

A `u8` goes from 0 to 255. An `i32` goes from about minus 2 billion to 2 billion. If you don't choose, you get `i32`, which is fine for most things. There is also `usize`, which Rust uses for lengths and positions.

For **decimals**, use `f64`. There is a smaller one, `f32`, which is less exact.

Rust never converts between number types on its own. You ask for it with `as`:

```rust
let whole: i32 = 7;
let half = whole as f64 / 2.0; // 3.5
```

Dividing two whole numbers drops the remainder, so `7 / 2` is `3`.

### Task
- Compute `average` as an `f64` by converting `total` and `count` with `as f64`
- The program should print `Average: 3.75`

### Output
```
Average: 3.75
```

### Require
\bas\s+f64 => Converts with `as f64`

### Hint
Convert before dividing: `total as f64 / count as f64`. Converting the result afterwards would be too late, because the remainder is already gone.

## shadowing | Shadowing
You can declare a new variable with the same name as an old one. The new one **shadows** the old one from that point on.

```rust
let input = "42";
let input: i32 = input.parse().unwrap();
let input = input + 1; // 43
```

This isn't the same as `mut`. Each `let` makes a new variable, so the type can change too. It is handy when you turn a value into a more useful form and no longer need the original.

`parse()` turns text into another type. It can fail, and `unwrap()` says "stop the program if it did". You'll learn better ways to deal with failure later.

### Task
- Shadow `width` with its value parsed as an `i32`
- Shadow it again with double that value
- The program should print `Width: 160`

### Output
```
Width: 160
```

### Require
\.parse(::<\w+>)?\(\) => Parses the text into a number
(let\s+width[\s\S]*){3} => Declares `width` three times in total

### Hint
The first new line is `let width: i32 = width.parse().unwrap();`. The type annotation tells `parse` what to produce.

## tuples-and-arrays | Tuples and arrays
A **tuple** groups a fixed number of values that may have different types. Read them by position, or unpack them:

```rust
let point = (3, 4.5);
println!("{}", point.0);
let (x, y) = point;
```

An **array** holds a fixed number of values of the same type. Positions start at 0:

```rust
let primes = [2, 3, 5, 7];
println!("{} of {}", primes[0], primes.len());
```

If you use a position past the end, Rust never reads whatever happens to be next in memory. When the compiler can see the mistake, as in `primes[4]`, the program doesn't compile. When the position is only known later, the program stops there with a clear message.

### Task
- Unpack `player` into `name` and `level`
- Set `last` to the last item in `scores`, using `scores.len()`

### Output
```
Ada is level 7
Last score: 90
```

### Require
scores\.len\(\) => Uses `scores.len()`
let\s*\(\s*name\s*,\s*level\s*\) => Unpacks the tuple with a pattern

### Hint
Three items sit at positions 0, 1 and 2, so the last position is `scores.len() - 1`.

## Recap
- Variables can't change unless you write `mut`
- Rust never converts numbers on its own, so you ask with `as`
- A second `let` with the same name makes a new variable
- Tuples mix types, while arrays hold one type and have a fixed length

## Quiz
? What is `9 / 2` when both are `i32`?
( ) 4.5
(x) 4
( ) 5
= Whole-number division drops the remainder.
? Which line lets you change `n` later?
( ) `let n = 1;`
( ) `const n = 1;`
(x) `let mut n = 1;`
= Variables are immutable unless they are declared with `mut`.
? What does shadowing let you do that `mut` doesn't?
(x) Reuse the name for a value of a different type
( ) Change the value inside a loop
( ) Delete a variable
= Each `let` creates a new variable, so its type may differ. A `mut` variable keeps its type.
