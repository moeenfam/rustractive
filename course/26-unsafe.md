# A first look at unsafe
What `unsafe` really means, and how to keep it small and correct.

## raw-pointers | Raw pointers
Everything so far was checked by the compiler. But some things it can't check, such as talking to hardware, calling code written in C, or building a `Vec`. For those there is `unsafe`.

The most basic tool is the **raw pointer**, written `*const T` or `*mut T`. It's a plain address in memory. Unlike a reference, it may point to nothing, or to memory that has been given back. Nobody checks.

Making one is safe, because it's only a number. Reading what it points to is not, so that needs an `unsafe` block:

```rust
let n = 7;
let p: *const i32 = &n;

let copy = unsafe { *p }; // you promise that p is valid
```

The items of a slice are next to each other in memory. `add(2)` moves the pointer two items further:

```text
as_ptr() add(1) add(2)       add(4)
   │      │      │             │
   ▼      ▼      ▼             ▼
┌──────┬──────┬──────┬──────┐
│  10  │  20  │  30  │  40  │   outside! reading this is a bug
└──────┴──────┴──────┴──────┘
```

`add` needs `unsafe` as well, because a pointer may not even go further than the end of the list.

Reading outside doesn't always stop the program. It may give a wrong value, or seem to work until next month. This is called **undefined behaviour**: anything may happen. So check first, then read.

You'll rarely need this in your own programs. But it's what `Vec` and `String` are made of, and after this chapter you can build one.

### Task
- Complete `read_at`, which returns the item at `index`, or `None` if there is no such item
- Check the index yourself, then read through the pointer

### Output
```
Some(30)
None
```

### Require
\bunsafe\b => Reads in an `unsafe` block
as_ptr\( => Uses a raw pointer
!\.get\(|numbers\[ => Doesn't use the checked way

### Hint
If `index < numbers.len()`, return `Some(unsafe { *numbers.as_ptr().add(index) })`. Otherwise return `None`.

## what-unsafe-allows | What unsafe does and doesn't do
`unsafe` doesn't switch Rust off. Types, ownership and borrowing are still checked. It only lets you do five more things:

- read or write through a raw pointer
- call an `unsafe` function
- use a `static mut` variable
- implement an `unsafe` trait, such as `Send`
- read a field of a `union`, a type used mostly with C code

So `unsafe` means: "the compiler can't check this, so I did". That makes **you** responsible.

Some functions are marked `unsafe` because they expect something from you. Their documentation says what, under the heading "Safety". For example, `String` promises that its bytes are valid UTF-8. `from_utf8_unchecked` makes text without checking that:

```rust
use std::str;

let bytes = [79, 75];
// SAFETY: 79 and 75 are the letters O and K
let text = unsafe { str::from_utf8_unchecked(&bytes) };
```

Two habits that experienced people keep:

- Write a `// SAFETY:` comment above each block, saying why it's correct. If you can't explain it, it isn't
- Keep the block as small as you can, so there is little to check

In real code, use the safe `str::from_utf8`, which returns a `Result`. The unchecked one only makes sense when you know the answer already, and have measured that the check is too slow.

### Task
- Complete `ascii_text`: if all bytes are ASCII, return them as text, and otherwise return `None`. ASCII is always valid UTF-8
- `bytes.is_ascii()` does the check. Then use `from_utf8_unchecked`, with a `SAFETY` comment

### Output
```
Some("Rust")
None
```

### Require
from_utf8_unchecked\( => Uses `from_utf8_unchecked`
is_ascii\( => Checks the bytes first

### Hint
Inside `if bytes.is_ascii() { ... }`, return `Some(unsafe { str::from_utf8_unchecked(bytes) })`.

## safe-wrapper | A safe function around unsafe code
The best use of `unsafe` is one you don't notice. A function does something the compiler can't check, but makes sure itself that nothing can go wrong. Then its signature is safe, and so is everyone who calls it. The standard library is full of these.

Suppose you want to change two halves of a list at the same time. The borrow checker sees only "two mutable borrows of `items`":

```rust
(&mut items[..at], &mut items[at..]) // error
```

You can see that the halves don't overlap, but the compiler can't. With raw pointers, you can say so:

```text
items    [ 1  2  3  4  5 ]     at = 2
           └──┘  └─────┘
           left   right         never the same item
```

`slice::from_raw_parts_mut(pointer, length)` makes a slice from a pointer and a number of items. You promise that the memory is valid, and that nobody else is using it.

What could still go wrong? If `at` is larger than the list, the second half would point outside. And in a release build, `length - at` wouldn't stop the program, but become a huge number. So check `at` **before** the `unsafe` block, with an `assert!`. Stopping the program is always better than undefined behaviour.

To test such code, use **Miri**. It runs your program step by step and reports undefined behaviour. It needs the nightly version of Rust: `cargo +nightly miri test`.

### Task
- Run it, and read what the compiler can't see
- Rewrite `split_in_two` with `as_mut_ptr` and `slice::from_raw_parts_mut`
- Stop with an `assert!` if `at` is larger than the length

### Output
```
[10, 2, 30, 4, 5]
```

### Require
from_raw_parts_mut\( => Builds the halves with `from_raw_parts_mut`
\bassert!\( => Checks `at` with `assert!`

### Hint
First take `let length = items.len();` and `let start = items.as_mut_ptr();`. The halves are `(start, at)` and `(start.add(at), length - at)`. All three calls belong in one `unsafe` block.

## Recap
- A raw pointer is an address that nobody checks. Reading it needs `unsafe`
- `unsafe` allows five extra things, and the other rules still apply
- Explain each block with a `SAFETY` comment, and keep it small
- Check everything first, then offer a safe function to the outside

## Quiz
? What does an `unsafe` block switch off?
( ) All checks of the compiler
( ) The borrow checker
(x) Nothing. It allows five more things
= Ownership, borrowing and types are still checked inside the block.
? You read just past the end of a list with a raw pointer. What happens?
( ) The program always stops with an error
(x) Anything, even seeming to work
( ) You get 0
= That is undefined behaviour. It is why you check the index first.
? When may a function with `unsafe` code inside have a safe signature?
(x) When no way of calling it can go wrong
( ) Never
( ) When it has been tested once
= The function has to check everything itself, because its callers don't know about the `unsafe`.
