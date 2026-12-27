# Lifetimes
Tell the compiler how references relate, so that none of them outlives its data.

## why-lifetimes | References must stay valid
Every reference has a **lifetime**: the stretch of code in which it is valid. The compiler makes sure it never outlives the data it points to.

```rust
let r;
{
    let x = 5;
    r = &x;
}               // x is dropped here
println!("{r}"); // error: `x` does not live long enough
```

In some languages this compiles and reads memory that has already been freed. In Rust it is caught before the program runs.

Usually the fix is to have the data live longer, or to return an owned value rather than a reference to something local.

### Task
- `make_label` tries to return a reference to its own local variable. Change it to return an owned `String`
- In `main`, make sure `text` lives as long as `r` needs it

### Output
```
item-7
```

### Hint
Returning a `String` moves it out to the caller, so nothing is left dangling. In `main`, remove the inner braces.

## lifetime-annotations | Lifetime annotations
This function returns one of its two inputs. The compiler can't tell which, so it doesn't know how long the result is valid:

```rust
fn more_urgent(a: &str, b: &str) -> &str // error: missing lifetime specifier
```

You connect them with a **lifetime parameter**, written with an apostrophe:

```rust
fn more_urgent<'a>(a: &'a str, b: &'a str) -> &'a str
```

`'a` is just a name you choose, like `T` for a type. The `<'a>` after the function name introduces it.

Read the whole line as: "the result is valid as long as both `a` and `b` are". Annotations don't change how long anything lives. They only describe a relationship, so the compiler can check it.

With a single reference parameter you can leave them out, because the result can only have come from there. That is why `username` worked in the lesson on slices.

### Task
- `more_urgent` returns the note with more exclamation marks, or `a` if they have equally many
- The logic is finished. Add lifetime annotations so that it compiles

### Output
```
The cake is burning!!
```

### Require
<'\w+ => Declares a lifetime parameter

### Hint
Declare `<'a>` after the function name. Then add `'a` after each `&`.

## structs-with-references | Structs that borrow
A struct can hold references too. It then needs a lifetime, because it must not outlive what it borrows:

```rust
struct Caption<'a> {
    text: &'a str,
    author: &'a str,
}

impl<'a> Caption<'a> {
    fn credit(&self) -> String { format!("Photo: {}", self.author) }
}
```

This lets you point into a large text without copying any of it. If that gets complicated, storing an owned `String` is a perfectly good choice.

There is one special lifetime, `'static`, for data that is valid for the whole program. Text written in your source code, such as `"hello"`, has the type `&'static str`.

### Task
- Give `Setting` a lifetime, so that it can borrow its `key` and `value`
- Complete `parse`, which turns `"color = red"` into a `Setting` with trimmed parts, or `None` if there is no `=`

### Output
```
color is red
```

### Hint
Write `struct Setting<'a>` and `&'a str` for both fields. In `parse`, return `Some(Setting { ... })` with `key.trim()` and `value.trim()`. For the return type, `Option<Setting<'_>>` lets the compiler fill in the lifetime.

## Recap
- A reference can never outlive the data it points to
- Annotations describe how references relate. They don't keep data alive
- A struct that holds references needs a lifetime
- When in doubt, storing an owned value is a good choice

## Quiz
? What do lifetime annotations do?
( ) Keep data in memory for longer
(x) Describe how the lifetimes of references relate
( ) Free memory at the right time
= They change nothing while the program runs. They give the compiler something to check.
? Why can't a function return a reference to its own local variable?
(x) The variable is dropped when the function ends
( ) References can't be returned
( ) Local variables are always copied
= The reference would point to freed memory. Return the owned value instead.
? What is the type of the text `"hello"` in your source code?
( ) `String`
( ) `char`
(x) `&'static str`
= It is part of the program itself, so it stays valid from start to finish.
