# Functions and control flow
Package logic into functions, make decisions, and repeat work with loops.

## functions | Functions that return values
A function can take values in and give one back. The values that go in are its **parameters**, and each one needs a type. The type of the result comes after an arrow:

```rust
fn area(width: u32, height: u32) -> u32 {
    width * height
}

println!("{}", area(3, 4)); // 12
```

There is no `return`, and no semicolon after `width * height`. That is on purpose. Rust has two kinds of code:

- An **expression** gives a value, such as `2 + 3` or `width * height`
- A **statement** does something but gives no value, such as `let x = 5;`

If the last line of a function is an expression, its value is the result of the function. A semicolon would turn that line into a statement, and the function would give back nothing. Rust writes "nothing" as `()`, and you will see that in error messages.

`return` exists too. It is mostly used to leave a function early.

### Task
- Write `to_fahrenheit`, which takes a `f64` in Celsius and returns a `f64`
- The formula is `celsius * 1.8 + 32.0`

### Output
```
212
```

### Hint
The first line is `fn to_fahrenheit(celsius: f64) -> f64 {`. If you see "expected `f64`, found `()`", look for a stray semicolon.

## if-expressions | Decisions with if
Conditions don't need parentheses, but they must be a `bool`. A number is never treated as true or false.

```rust
if temperature < 0 {
    println!("Ice");
} else if temperature < 25 {
    println!("Pleasant");
} else {
    println!("Hot");
}
```

`if` is also an expression, so it can produce a value. Every branch must have the same type:

```rust
let label = if count == 1 { "item" } else { "items" };
```

Combine conditions with `&&` (and), `||` (or) and `!` (not).

### Task
Some puzzles have a line marked `// replace this`. It is only there so that the unfinished code compiles. Put your own code in its place.

- Complete `ticket_price`: under 4 is free (`0`), 4 up to and including 17 costs `8`, 65 and over costs `10`, everyone else pays `15`

### Hint
Check from youngest to oldest. After `age < 4` has failed, `age < 18` can only mean 4 to 17.

## loops | loop, while and for
Rust has three loops. `for` is the one you'll use most:

```rust
for n in 1..4 { println!("{n}"); }   // 1 2 3
for n in 1..=4 { println!("{n}"); }  // 1 2 3 4
for name in ["Ada", "Alan"] { println!("{name}"); }
```

`while` repeats as long as a condition holds. `loop` repeats until you `break`, and can hand back a value:

```rust
let mut n = 1;
let first_over_100 = loop {
    n *= 2;
    if n > 100 { break n; }
}; // 128
```

`continue` skips to the next round.

### Task
- Complete `sum_to` so it adds every number from 1 up to and including `n`
- Complete `countdown_steps` with a `while` or `loop`: keep halving `n` (whole-number division) until it reaches 0, and return the number of steps

### Output
```
55
4
```

### Hint
`1..=n` includes `n`, while `1..n` stops just before it.

## fizzbuzz | Practice: FizzBuzz
Time to combine functions, conditions and loops in a classic exercise.

The remainder operator `%` tells you whether one number divides another: `n % 3 == 0` is true for 3, 6, 9 and so on.

Rust has two kinds of text. A fixed piece such as `"Fizz"` is part of your program, and its type is `&str`. A `String` is text that your program makes while it runs. Turning the number 7 into text makes something new, so `fizzbuzz` returns a `String` every time.

Make one from a fixed piece with `String::from("Fizz")`, and from a number with `n.to_string()`. You'll learn how both work in memory in the chapter Strings in depth.

### Task
- `fizzbuzz` returns `Fizz` for multiples of 3, `Buzz` for multiples of 5 and `FizzBuzz` for multiples of both
- For any other number it returns the number as text
- In `main`, print the result for 1 to 15, one per line

### Output
```
1
2
Fizz
4
Buzz
Fizz
7
8
Fizz
Buzz
11
Fizz
13
14
FizzBuzz
```

### Hint
Test for both first. If you check for 3 before 15, then 15 already counts as `Fizz` and never reaches the combined case.

## Recap
- The last expression of a function, without a semicolon, is its result
- `if` gives back a value, and its condition must be a `bool`
- `1..5` stops before 5, and `1..=5` includes it

## Quiz
? What does this function return?
```rust
fn f() -> i32 { let x = 5; x + 1 }
```
( ) Nothing, because `return` is missing
( ) 5
(x) 6
= The last expression, written without a semicolon, is the function's result.
? How many times does `for i in 0..3` run its body?
( ) 2
(x) 3
( ) 4
= `0..3` covers 0, 1 and 2. The end is left out unless you write `..=`.
? What happens with `if 1 { ... }`?
( ) It always runs
( ) It never runs
(x) It doesn't compile
= A condition must be a `bool`. Rust doesn't convert numbers to true or false.
