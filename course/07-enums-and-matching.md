# Enums and pattern matching
Describe a value that can be one of several things, and handle every case.

## enums | Enums and match
A traffic light is red, amber or green, and never anything else. An **enum** is a type for this: you list every value it can have. Each one is called a **variant**.

```rust
enum Light { Red, Amber, Green }

let light = Light::Amber;
```

To do something different for each variant, use `match`. It compares a value with a list of patterns, from top to bottom, and runs the first one that fits:

```rust
let action = match light {
    Light::Red => "stop",
    Light::Amber => "wait",
    Light::Green => "go",
};
println!("{action}"); // wait
```

Each line inside is called an **arm**. It has a pattern on the left of `=>` and what to do on the right. Like `if`, a `match` gives back a value.

A `match` must cover **every** variant. If you add one to the enum later, the compiler points at each `match` that needs a new arm. When all the other cases are the same, use `_`, which fits anything:

```rust
let action = match light {
    Light::Green => "go",
    _ => "don't go",
};
```

### Task
- Complete `turn_right` so that it returns the next direction clockwise

### Output
```
North
```

### Hint
Add one arm for each missing direction. The compiler error lists the ones you haven't covered.

## enums-with-data | Enums that carry data
Each variant can hold its own data. Patterns take it out again:

```rust
enum Payment {
    Cash,
    Card(String),
    Voucher { code: u32, amount: u32 },
}

match payment {
    Payment::Cash => println!("Paid in cash"),
    Payment::Card(owner) => println!("Card of {owner}"),
    Payment::Voucher { code, amount } => println!("Voucher {code}: {amount} off"),
}
```

In many languages you would need a class hierarchy, or a struct with fields that are only sometimes filled in. An enum makes the wrong combinations impossible to write.

### Task
- Complete `area` for all three shapes
- Use `std::f64::consts::PI` for the circle

### Output
```
3.14
9.00
9.00
```

### Hint
Name the data in the pattern, then use it: `Shape::Square(side) => side * side`.

## option | Option: a value or nothing
Sometimes there is no answer to give. Which position does 9 have in the list `[5, 8]`? Many languages answer with `null` or `-1`, and it is easy to forget to check for that. Rust has no `null`. It uses the type `Option`, which is like an envelope that may be empty:

- `Some(3)` is an envelope with a value in it: "there is an answer, and it is 3"
- `None` is an empty envelope: "there is no answer"

`None` is not the same as 0. `Some(0)` means the answer is 0, and `None` means there is no answer at all.

This function returns half of a number, but only when the number is even:

```rust
fn half(n: i32) -> Option<i32> {
    if n % 2 == 0 { Some(n / 2) } else { None }
}

half(8); // Some(4)
half(7); // None
```

`Option<i32>` means "maybe an `i32`". You can't calculate with it directly, because the envelope may be empty. `half(8) + 1` doesn't compile. Open the envelope with `match` first, and say what to do in both cases:

```rust
match half(8) {
    Some(h) => println!("half is {h}"), // half is 4
    None => println!("not even"),
}
```

In `Some(h)`, the name `h` gets the value from the envelope. If you leave out the `None` case, the compiler tells you, so you can't forget it.

When a default makes sense, `unwrap_or` is shorter. It gives you the value in the envelope, or the default if it is empty: `half(7).unwrap_or(0)` is 0.

`Option` is an ordinary enum from the standard library. The `T` stands for any type:

```rust
enum Option<T> {
    Some(T),
    None,
}
```

You can write `Some` and `None` without `Option::` in front, because they are used so often.

### Task
- Complete `find_position` so it returns the position of the first `target`, or `None` if it isn't there
- Complete `describe` so it returns, for example, `found at 2`, or `not found` for `None`

### Output
```
found at 2
not found
```

### Hint
In `find_position`, compare `items[i]` with `target` inside the loop. Use `return Some(i);` to leave as soon as they are equal. In `describe`, use a `match` with one arm for `Some(i)` and one for `None`.

## if-let | if let and let else
When only one pattern matters, `match` is more than you need. `if let` runs its block only when the pattern fits:

```rust
if let Some(name) = nickname {
    println!("Hi {name}");
}
```

`let else` is the reverse. It unpacks the value for the rest of the function, and leaves early when the pattern doesn't fit:

```rust
fn greet(nickname: Option<&str>) {
    let Some(name) = nickname else {
        return;
    };
    println!("Hi {name}");
}
```

This keeps the main path of your code at the left edge, with no nesting.

### Task
- In `total_price`, use `let else` to return `0` when there is no price
- In the same function, use `if let` to subtract the discount when there is one

### Output
```
42
50
0
```

### Require
if\s+let\s+Some => Uses `if let`
let\s+Some\s*\([^)]*\)\s*=\s*[^;{]*else => Uses `let else`

### Hint
The first part is `let Some(price) = price else { return 0; };`. Note the semicolon after the closing brace.

## Recap
- An enum is one of several forms, and each form can carry data
- `match` must handle every case, or the program doesn't compile
- `Option` replaces null: it is `Some(value)` or `None`
- `if let` and `let else` are shorter when one case matters

## Quiz
? What happens if a `match` on an enum misses a variant?
(x) The code doesn't compile
( ) The program stops when that variant appears
( ) Nothing happens for that variant
= `match` has to be exhaustive, so the mistake is caught before the program runs.
? How does Rust represent a value that may be missing?
( ) `null`
( ) An empty `String`
(x) `Option`
= `Option` is either `Some(value)` or `None`, and you have to handle both.
? What must the `else` block in `let else` do?
( ) Provide a default value
(x) Leave the surrounding code, for example with `return`
( ) Print an error
= The variable wouldn't exist if the pattern failed, so the block must not carry on.
