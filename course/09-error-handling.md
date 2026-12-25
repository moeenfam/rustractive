# Handling errors
Treat failure as an ordinary value, and decide what to do about it.

## result | Result: success or failure
Operations that can fail return a `Result`. Like `Option`, it is an ordinary enum:

```rust
enum Result<T, E> {
    Ok(T),   // it worked, here is the value
    Err(E),  // it failed, here is why
}
```

You handle both with `match`, or use a method: `unwrap_or(default)` supplies a fallback, and `is_ok()` asks whether it worked.

```rust
fn divide(a: i32, b: i32) -> Result<i32, String> {
    if b == 0 {
        return Err(String::from("cannot divide by zero"));
    }
    Ok(a / b)
}
```

`unwrap()` takes the value or stops the program. That is fine in a quick experiment, but not for errors you expect to happen.

### Task
- Complete `withdraw`: return the new balance, or `Err` with `short by N`, where N is the missing amount. Withdrawing the whole balance is allowed

### Output
```
70 left
Refused: short by 20
```

### Hint
Check `amount > balance` first. If you subtract first, a `u32` would have to go below zero, and the program stops.

## question-mark | The ? operator
Passing an error on to the caller is so common that it has its own operator. Put `?` after a `Result`: on success you get the value, and on failure the function returns the error straight away.

```rust
use std::num::ParseIntError;

fn add(a: &str, b: &str) -> Result<i32, ParseIntError> {
    let a: i32 = a.parse()?;
    let b: i32 = b.parse()?;
    Ok(a + b)
}
```

Without `?`, each line would be a four-line `match`. The operator works only in a function that itself returns a `Result` (or an `Option`, for `Option` values).

### Task
- Complete `parse_size`, which turns text such as `"3x4"` into its area
- `split_once('x')` gives an `Option`. `ok_or(...)` turns it into a `Result`, and is written for you
- Use `?` when you parse each side, and don't use `unwrap`

### Output
```
12
Error: missing x
Error: invalid digit found in string
```

### Require
!unwrap\(\) => Doesn't use `unwrap`
(\?[\s\S]*){3} => Uses `?` for each side as well

### Hint
Shadowing works nicely here: `let width: u32 = width.parse()?;`.

## custom-errors | Your own error types
Text is fine for showing to people, but code can't easily react to it. An enum gives callers something to match on:

```rust
#[derive(Debug, PartialEq)]
enum LoginError {
    UnknownUser,
    WrongPassword { attempts_left: u32 },
}
```

To print an error with `{}`, implement the `Display` trait. Traits get their own chapter. For now, this is the pattern to follow:

```rust
use std::fmt;

impl fmt::Display for LoginError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            LoginError::UnknownUser => write!(f, "unknown user"),
            LoginError::WrongPassword { attempts_left } =>
                write!(f, "{attempts_left} attempts left"),
        }
    }
}
```

### Task
- Complete `check_username`: an empty name is `Empty`, more than 10 characters is `TooLong` with the actual length (exactly 10 is fine), and otherwise it returns `Ok(())`
- Complete `Display` with the messages `name is empty` and `name has N characters, the limit is 10`

### Output
```
ok
name is empty
name has 16 characters, the limit is 10
```

### Hint
Store `name.chars().count()` in a variable, then use `if`, `else if` and `else` to return `Err(...)` or `Ok(())`.

## Recap
- `Result` is `Ok(value)` or `Err(reason)`
- `?` hands an error to the caller and keeps your code short
- Avoid `unwrap` for problems you expect, such as bad input
- An error enum lets callers react to each case

## Quiz
? What does `?` do when it meets an `Err`?
( ) Stops the program
(x) Returns the error from the current function
( ) Ignores the error
= The caller then decides what to do with it.
? When is `unwrap()` a poor choice?
(x) When failure is something you expect, such as bad user input
( ) In a quick experiment
( ) Right after checking that a value exists
= `unwrap` stops the program on failure. Expected problems deserve proper handling.
? Why use an enum for errors rather than a `String`?
( ) Enums print more nicely
( ) A `String` can't be returned from a function
(x) Callers can react differently to each case
= With an enum, `match` can tell the cases apart and the compiler checks that all are handled.
