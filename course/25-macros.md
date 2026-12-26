# Writing macros
You've used `println!` and `vec!` from the start. Now make your own.

## first-macro | A macro of your own
A function works with values while the program runs. A **macro** works with code while it is compiled: it takes what you wrote and puts other code in its place. That lets it do things a function can't, such as taking any number of arguments.

A macro looks like a `match` on code. Each rule has a pattern, then the code that replaces it:

```rust
macro_rules! square {
    ($n:expr) => {
        $n * $n
    };
}

square!(4);     // becomes 4 * 4
square!(1 + 2); // 9, the 1 + 2 stays together
```

`$n:expr` means "any expression, and call it `$n`". Other kinds are `ident` for a name, `ty` for a type and `literal` for a fixed value.

With several rules, the first one that fits is used:

```rust
macro_rules! area {
    ($side:expr) => { $side * $side };
    ($width:expr, $height:expr) => { $width * $height };
}
```

One thing to watch: `square!(next())` becomes `next() * next()`, so it calls `next` twice. If that matters, store the value first, with `{ let n = $n; n * n }`.

A macro must be written above the place where you use it.

### Task
- Add a second rule to `greet!`, so that it also accepts a name
- `greet!()` gives `Hello!`, and `greet!("Ada")` gives `Hello, Ada!`
- The name can be any expression, such as a variable

### Output
```
Hello!
Hello, Ada!
```

### Hint
Copy the first rule and put `$name:expr` between the round brackets. In the new code, use `format!("Hello, {}!", $name)`. The rules are separated by `;`.

## repetition | Any number of arguments
How does `vec![1, 2, 3]` accept a list of any length? With a repetition. `$( ... ),*` means "this, any number of times, with commas in between":

```rust
macro_rules! show_all {
    ( $( $item:expr ),* ) => {
        $( println!("{}", $item); )*
    };
}

show_all!(1, "two", 3.5);
```

```text
pattern   $( $item:expr ),*       1 , "two" , 3.5

result    $( println!(...) ; )*   println!("{}", 1);
                                  println!("{}", "two");
                                  println!("{}", 3.5);
```

The part in `$( ... )*` on the right is written once for each item that was found on the left. Notice that the items may have different types, which a function couldn't accept.

Use `+` instead of `*` if there has to be at least one. To allow a comma after the last item, as in `vec![1, 2,]`, add `$(,)?` at the end of the pattern.

### Task
- Complete `sum!`, which adds up any number of whole numbers. `sum!()` is 0
- Complete `words!`, which makes a `Vec<String>` from pieces of text

### Output
```
10
["tea", "milk"]
0
```

### Hint
Start the sum with a 0, and add to it for each item: `0 $( + $n )*`. For the words, `vec![ $( String::from($word) ),* ]`.

## generating-code | Let a macro write the code
Macros are at their best when you would otherwise write the same `impl` again and again. This one makes a struct and an `impl` for each name:

```rust
macro_rules! animals {
    ( $( $name:ident says $sound:literal ),* ) => {
        $(
            struct $name;
            impl $name {
                fn sound(&self) -> &'static str { $sound }
            }
        )*
    };
}

animals!(Dog says "woof", Cat says "meow");
```

You can choose the words and symbols in the pattern yourself, such as `says` here. After an `expr`, only `,`, `;` or `=>` may follow.

`#[derive(...)]` works on the same idea. `Debug` is built into the compiler, but crates can add their own, such as `Serialize` from `serde`. Those are **procedural macros**: Rust programs that read your struct and write the `impl`. Making one needs its own crate, so start with `macro_rules!`.

**Should this be a macro?** Usually not. A function is easier to read, gives clearer errors and is enough most of the time. Reach for a macro when you need a number of arguments that isn't fixed, or when you would repeat code that a generic can't express.

To see what your macros turn into, install `cargo expand`.

### Task
- `units!` accepts only one unit. Change it, so that it accepts any number of them, separated by commas
- For each one, also implement `Display`, so that `Meter(3.5)` prints as `3.5 m`

### Output
```
3.5 m
20 kg
```

### Hint
Put `$( ... ),*` around the pattern and `$( ... )*` around all the code. The `impl` starts with `impl fmt::Display for $name`, and its body is `write!(f, "{} {}", self.0, $unit)`.

## Recap
- A macro replaces code with other code before your program is compiled
- Rules are tried from top to bottom, and the first one that fits is used
- `$( ... ),*` accepts any number of items, and `$( ... )*` repeats code for each
- Prefer a function. Use a macro only for what a function or a generic can't do

## Quiz
? What can `println!` do that a function can't?
( ) Print text
(x) Accept any number of arguments of any type
( ) Run faster
= It is replaced by fitting code for the arguments you give it.
? In a macro, what does `$x:ident` accept?
( ) Any expression
( ) Only numbers
(x) A name, such as the name of a struct or variable
= `ident` is short for identifier. `expr` accepts any expression.
? You want to add two numbers in several places. What do you write?
(x) A function
( ) A macro
( ) A trait
= A function does this well, and is easier to read and to check.
