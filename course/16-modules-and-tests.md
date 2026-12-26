# Modules and testing
Organise a growing program, control what is visible, and prove that it works.

## modules | Modules and visibility
You met modules when you split a program into files. Here is the rest of the story. Everything inside a module is private unless you mark it `pub`:

```rust
mod kitchen {
    pub fn order(dish: &str) -> String {
        prepare(dish)
    }

    fn prepare(dish: &str) -> String { // private
        format!("{dish}, coming up")
    }
}

kitchen::order("soup");
```

`use kitchen::order;` lets you write the short name. `super::` refers to the parent module.

The fields of a struct are private too, even when the struct is `pub`. That lets a type protect its own rules.

### Task
The module is in its own file this time, `climate.rs`.

- Make it usable from `main`, but keep the `celsius` field private
- Add a public method `celsius(&self) -> f64` for reading it

### Output
```
30
```

### Require
!pub(\([^)]*\))?\s+celsius\s*: => Keeps the `celsius` field private

### Hint
Three things need `pub`: the struct, `new` and your new method. The field stays as it is.

## writing-tests | Writing tests
Testing is built in. A test is a function marked `#[test]`, and it fails if it panics:

```rust
fn double(n: i32) -> i32 { n * 2 }

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn doubles_negative_numbers() {
        assert_eq!(double(-4), -8);
    }
}
```

`#[cfg(test)]` leaves the module out of your normal program. In a project you run all the tests with `cargo test`.

To find out what went wrong, look at the message first. A panic names the file and the line. Then print what your code really sees with `dbg!`, which shows the line, the expression and its value:

```rust
let total = dbg!(price * 2) + 1; // [src/main.rs:4:13] price * 2 = 40
```

It hands the value on, so you can put it around part of a line. Remove it when you're done.

You'll use `assert!(condition)` and `assert_eq!(left, right)` most often. Good tests look at the edges: empty input, zero, and the values on either side of a limit.

### Task
- `is_leap_year` has a bug. A year is a leap year if it divides by 4, except centuries, which must divide by 400
- Write at least two tests, and make sure they cover 1900 and 2000
- Fix the function so your tests pass. **Check** runs your tests as well as its own

### Output
```
1900: false
2024: true
```

### Require
(#\[test\][\s\S]*){2} => Has at least two tests
#\[test\](?:(?!\bfn\s+main\b)[\s\S])*1900 => Tests 1900
#\[test\](?:(?!\bfn\s+main\b)[\s\S])*2000 => Tests 2000

### Hint
In code, the rule is `year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)`. Each test is a function with `#[test]` on the line above it.

## Recap
- Everything in a module is private until you add `pub`
- Private fields let a type protect its own rules
- A test is a function marked `#[test]` that fails if it panics
- Test the edges: empty, zero, and both sides of a limit

## Quiz
? What can code outside a module use?
( ) Everything in it
(x) Only the items marked `pub`
( ) Only its functions
= Items are private by default, including the fields of a public struct.
? When does a test fail?
( ) When it returns `false`
( ) When it prints an error
(x) When it panics
= `assert!` and `assert_eq!` panic if the check doesn't hold.
? What does `#[cfg(test)]` do?
(x) Compiles the module only when testing
( ) Runs the tests automatically
( ) Hides the tests from other developers
= Your finished program doesn't contain the test code.
