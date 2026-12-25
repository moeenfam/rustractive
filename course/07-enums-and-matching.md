# Enums and pattern matching
Describe a value that can be one of several things, and handle every case.

## enums | Enums and match
An **enum** lists the possible forms a value can take:

```rust
enum Light { Red, Amber, Green }
```

`match` compares a value with patterns and runs the first that fits. Like `if`, it produces a value.

```rust
let action = match light {
    Light::Red => "stop",
    Light::Amber => "wait",
    Light::Green => "go",
};
```

A `match` must cover **every** case. If you add a variant to the enum later, the compiler points at each `match` that needs updating. When the remaining cases are all the same, `_` matches anything.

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
Rust has no `null`. A value that may be missing has the type `Option`, an ordinary enum from the standard library:

```rust
enum Option<T> {
    Some(T),
    None,
}
```

The `<T>` means it works for any type. Because `Option<i32>` isn't an `i32`, you can't forget to handle the missing case. The compiler won't let you.

```rust
fn half(n: i32) -> Option<i32> {
    if n % 2 == 0 { Some(n / 2) } else { None }
}

match half(7) {
    Some(h) => println!("half is {h}"),
    None => println!("not even"),
}
```

When a default makes sense, `half(7).unwrap_or(0)` is shorter.

### Task
- Complete `find_position` so it returns the position of the first `target`, or `None` if it isn't there
- Complete `describe` so it returns, for example, `found at 2`, or `not found` for `None`

### Output
```
found at 2
not found
```

### Hint
Use `return Some(i);` inside the loop to leave as soon as you find a match.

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
