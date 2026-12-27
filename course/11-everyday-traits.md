# Traits you'll use every day
Convert between types, let `?` translate errors, and teach your own types to use `+`.

## from-and-into | Converting with From and Into
You've used `String::from("tea")` many times. It makes one type from another, here a `String` from a `&str`. This comes from a trait called `From`, so your own types can have it too.

`Celsius(f64)` below is a struct with one field that has no name, and `c.0` reads that field:

```rust
struct Celsius(f64);
struct Fahrenheit(f64);

impl From<Celsius> for Fahrenheit {
    fn from(c: Celsius) -> Fahrenheit {
        Fahrenheit(c.0 * 1.8 + 32.0)
    }
}

let boiling = Fahrenheit::from(Celsius(100.0));
println!("{}", boiling.0); // 212
```

Read the `impl` line as "how to make a `Fahrenheit` from a `Celsius`".

Once you have `From`, you also get `into` for free. It does the same conversion, written from the other side. Rust has to know which type you want, so write it after the name:

```rust
let boiling: Fahrenheit = Celsius(100.0).into();
```

Use `From` when the conversion always works. If it can fail, there is a matching pair called `TryFrom` and `try_into`, which give you a `Result`. The `_` lets the compiler fill in the error type:

```rust
let small: Result<u8, _> = 300.try_into(); // Err, because a u8 stops at 255
```

### Task
- Convert `(hours, minutes)` into `Minutes`, so that `(1, 30)` becomes 90 minutes
- Convert `Minutes` into a `String` such as `1h 30m`

### Output
```
90
1h 30m
2h 5m
```

### Hint
The first one starts with `impl From<(u32, u32)> for Minutes`, and the second with `impl From<Minutes> for String`. Whole-number division gives the hours, and `%` gives the minutes that are left.

## errors-with-from | How ? converts errors
A function often calls others that fail in different ways, but it can return only one error type. This is where `From` helps. When `?` meets an error, it calls `from` to turn it into the error type of your function:

```rust
enum LoadError {
    Empty,
    BadNumber(ParseIntError),
}

impl From<ParseIntError> for LoadError {
    fn from(e: ParseIntError) -> LoadError {
        LoadError::BadNumber(e)
    }
}

fn load(text: &str) -> Result<i32, LoadError> {
    if text.is_empty() { return Err(LoadError::Empty); }
    Ok(text.parse::<i32>()?) // a ParseIntError becomes a LoadError
}
```

`::<i32>` tells `parse` which type to make from the text.

In a small program you may not want an error type of your own. `Box<dyn Error>` accepts every standard error, so `?` always works:

```rust
use std::error::Error;

fn load(text: &str) -> Result<i32, Box<dyn Error>> {
    Ok(text.parse::<i32>()?)
}
```

It's handy, but callers can no longer `match` on what went wrong. Libraries usually have their own error type.

### Task
- Run the program and read the error: `?` doesn't know how to make an `OrderError`
- Implement `From<ParseIntError>` for `OrderError`, and leave `total` as it is

### Output
```
Total: 7
Nothing ordered
Not a number: invalid digit found in string
```

### Hint
Follow the example above. The body of `from` is one line: `OrderError::NotANumber(e)`.

## default-and-operators | Defaults, and your own +
`Default` gives a type a starting value: 0 for numbers, `false` for `bool` and empty for text and lists. You can derive it, then change only the fields you care about:

```rust
#[derive(Default)]
struct Settings {
    volume: u32,
    muted: bool,
    name: String,
}

let quiet = Settings { muted: true, ..Default::default() };
```

`..Default::default()` means "give all the other fields their default". So `volume` is 0 and `name` is empty.

Operators are traits too. `a + b` calls the method `add` from the trait `Add`:

```rust
use std::ops::Add;

#[derive(Clone, Copy)]
struct Point { x: i32, y: i32 }

impl Add for Point {
    type Output = Point; // the type of the result
    fn add(self, other: Point) -> Point {
        Point { x: self.x + other.x, y: self.y + other.y }
    }
}
```

`Sub`, `Mul`, `Neg` and `Index` work the same way. Only do this where the meaning is obvious. Adding two points is clear, but adding two users isn't.

### Task
- Give `Basket` a `Default`
- Implement `Add`, so that `a + b` holds the fruit of both baskets
- Complete `total`, which starts from an empty basket and adds all of them

### Output
```
Basket { apples: 6, pears: 3 }
Basket { apples: 0, pears: 0 }
```

### Hint
Add `Default` to the `derive` list. In `total`, start with `let mut sum = Basket::default();`, then use `sum = sum + *basket;` in a loop. The `*` works because `Basket` is `Copy`.

## Recap
- Write `From`, and you get `into` as well
- `?` uses `From` to turn one error type into another
- `Default` gives a starting value, and `..Default::default()` fills in the rest
- Operators such as `+` are traits you can implement

## Quiz
? You implement `From<Cat> for Animal`. What else works now?
(x) `let a: Animal = cat.into();`
( ) `let c: Cat = animal.into();`
( ) Only `Animal::from(cat)`
= `into` comes for free, in the same direction. Going back would need its own `From`.
? What does `?` do when the error has a different type from the one your function returns?
( ) It always stops the program
(x) It converts the error with `From`, if there is one
( ) It ignores the error
= Without a matching `From`, the program doesn't compile.
? What is `u32::default()`?
( ) Nothing, numbers have no default
( ) The largest `u32`
(x) `0`
= Numbers start at 0, `bool` at `false`, and text and lists start empty.
