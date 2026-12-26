# Ownership and borrowing
The idea that sets Rust apart: how it keeps memory safe without a garbage collector.

## moving | Values have one owner
Rust follows three rules:

- Each value has one **owner**
- There is only one owner at a time
- When the owner goes out of scope, the value is dropped and its memory is freed

For a `String`, assigning or passing it to a function **moves** ownership. The old name can't be used any more:

```rust
let a = String::from("tea");
let b = a;
println!("{a}"); // error: borrow of moved value: `a`
```

If two variables owned the same memory, both would try to free it. Moving prevents that. When you do want two independent copies, ask for one with `a.clone()`.

Small, simple values such as numbers, `bool` and `char` (one character, such as `'a'`) are **copied** instead, so they are never moved away from you.

### Task
- Run the program and read the error
- Fix it with `clone`, so that both lines print

### Output
```
Original: recipe
Copy: recipe
```

### Require
\bclone\( => Uses `clone`

### Hint
Only the line that creates `copy` has to change.

## borrowing | Borrowing with &
Cloning everything would be wasteful. Usually a function only needs to *look* at a value, so you lend it a **reference** with `&`:

```rust
fn shout(text: &String) {
    println!("{}!", text.to_uppercase());
}

let word = String::from("hey");
shout(&word);
println!("{word}"); // still ours
```

Creating a reference is called **borrowing**. The function can read the value but doesn't own it, so nothing is dropped when it returns.

For text parameters, prefer `&str` to `&String`. It accepts both a borrowed `String` and a fixed piece of text such as `"hey"`.

### Task
- Change `count_letters` so that it borrows its text as `&str`, without cloning anything
- Update the call in `main` so that `word` can still be printed afterwards

### Output
```
borrow has 6 letters
```

### Require
!clone => Doesn't clone the text

### Hint
Two places change: the parameter type becomes `&str`, and the call becomes `count_letters(&word)`.

## mutable-references | Mutable references
To let a function change a value it doesn't own, lend it a **mutable reference** with `&mut`:

```rust
fn add_topping(pizza: &mut String) {
    *pizza += " + olives";
}

let mut pizza = String::from("margherita");
add_topping(&mut pizza);
println!("{pizza}"); // margherita + olives
```

The `*` means "the value behind the reference". So `*pizza += " + olives"` adds text to the end of the `String` that was lent. It works the same way for numbers:

```rust
fn double(n: &mut i32) {
    *n *= 2;
}
```

At any moment you can have **either** one mutable reference **or** any number of shared ones, never both. So nobody can change data while someone else is reading it. The compiler enforces this, which rules out a whole family of bugs.

### Task
- Complete `add_bonus` so that it adds `bonus` to the score it was lent
- Complete `sign` so that it appends ` - Ada` to the text
- Call both from `main`, before the values are printed

### Output
```
75
See you soon - Ada
```

### Hint
`*score += bonus;` changes the number behind the reference. `+=` also adds text to the end of a `String`. The longer `*letter = *letter + " - Ada"` doesn't work, because it tries to move the text out of the reference.

## slices | Slices
A **slice** borrows part of a collection. `&str` is a slice of text, and `&[i32]` is a slice of numbers.

```rust
let numbers = [10, 20, 30, 40];
let middle = &numbers[1..3]; // [20, 30]

let text = String::from("hello world");
let hello = &text[0..5];
```

Leave out either end to go from the start or to the end: `&text[..5]`, `&text[6..]`. Text positions count bytes, not letters.

A function that takes `&[i32]` works for lists of any length. It is the natural choice when you only need to read a list.

### Task
- Complete `hottest` so it returns the highest temperature in the slice (there is always at least one)
- Complete `username` so it returns the part of an email address before the `@`, or all of the text if there is no `@`. The position where that part ends is worked out for you, in `end`
- Look at `main`: the same function handles the whole week and only the last days

### Output
```
25
20
ferris
```

### Hint
Looping over a slice gives you references. Write `for &t in temperatures` to get plain numbers. For the text, `&email[..end]` borrows everything before `end`.

## Recap
- Every value has one owner and is freed when that owner goes away
- Passing a `String` moves it. Lend it with `&` to keep it
- You can have many readers or one writer, never both at once
- A slice borrows part of a list or text

## Quiz
? After `let b = a;` where `a` is a `String`, what is true?
( ) Both can be used
(x) Only `b` can be used
( ) The text was copied
= Ownership moved to `b`. Use `a.clone()` if you need both.
? Which combination of references to one value is allowed at the same time?
( ) Two mutable references
( ) One mutable and one shared reference
(x) Three shared references
= Any number of readers, or a single writer, but never both at once.
? Which parameter type is best for a function that only reads text?
(x) `&str`
( ) `String`
( ) `&mut String`
= `&str` borrows, and accepts both fixed text and a borrowed `String`.
