# Working with the borrow checker
Three ways out when the compiler says no, without cloning everything.

## shorter-borrows | Make the borrow shorter
The rule is one writer or many readers. What matters is **how long** a borrow lasts: from the place where you make it to the last place where you use it.

```rust
let mut list = vec![1, 2, 3];
let first = &list[0];      // borrow starts
println!("{first}");       // last use, borrow ends
list.push(4);              // fine
```

Swap the last two lines, and it no longer compiles:

```text
let first = &list[0];   ┐
list.push(4);           │ first is still needed here  ✗
println!("{first}");    ┘
```

This isn't the compiler being difficult. You saw in the last chapter that a list which is full moves to a new place in memory. `first` would then point to memory that has been given back.

So when you get this error, ask where the borrow is used last. Often you can:

- use the borrowed value before you change the list
- keep a small copy instead of a borrow, such as a number or a length
- put the borrow in its own small function

### Task
- Run it, and find where `longest` is used last
- Make the borrow end earlier. You only need its length, so you don't have to copy any text

### Output
```
["fig", "banana", "6 letters"]
```

### Require
!clone|to_owned|longest\(list\)\s*\.to_string => Doesn't copy the text

### Hint
Take the length straight away: `let length = longest(list).len();`. A `usize` is a copy, so the borrow ends on that line.

## separate-fields | Borrow the parts, not the whole
Rust knows that two fields of a struct are different places in memory. You may change one while you read the other:

```rust
let name = &player.name;
player.score += 1;       // a different field, so this is fine
println!("{name}");
```

But a method that takes `&mut self` borrows the **whole** struct. The compiler looks only at the signature, not at which fields the method uses:

```text
for item in &self.items {     borrows self.items
    self.count();             ✗ needs all of self
    self.total += 1;          ✓ needs only self.total
}
```

There are two ways out. Use the field directly, or turn the method into a function that takes only what it needs:

```rust
fn count(total: &mut u32) { *total += 1; }

count(&mut self.total); // borrows one field
```

The same question comes up in a list, where the compiler can't tell `list[0]` and `list[1]` apart. For that there are `split_at_mut` and `swap`.

### Task
- Run it, and read which two borrows are in each other's way
- Change `next_round` so that it writes to `self.log` directly. Each line should be, for example, `Ada: 1`

### Output
```
["Ada: 1", "Bo: 1", "Ada: 2", "Bo: 2"]
```

### Require
!clone => Doesn't clone anything

### Hint
Replace the call of `self.add_line(...)` with `self.log.push(...)` and the same text. The method `add_line` is then no longer needed, so you can remove it.

## taking-values | Take a value out
You can't move a value out of something that you only borrowed. That would leave a hole:

```rust
fn empty(&mut self) -> Vec<String> {
    self.messages // error: cannot move out of `self.messages`
}
```

A clone would work, but it copies everything only to throw the original away. Put something else in its place instead. Then there is no hole:

```rust
use std::mem;

mem::take(&mut self.messages)         // leaves an empty Vec
mem::replace(&mut self.name, new)     // leaves the new name
self.draft.take()                     // leaves None in an Option
```

```text
mem::take(&mut a)

  before   a ───────►  [ x, y, z ]
  after    a           (empty)
           result ──►  [ x, y, z ]      nothing was copied
```

All three give you the old value as its owner. `mem::take` works for every type that has a `Default`.

### Task
- Complete `empty`, which returns all messages and leaves none behind
- Complete `send`, which returns the draft and leaves `None`
- Complete `rename`, which sets a new name and returns the old one

### Output
```
["Hi", "Lunch?"]
Some("On my way")
None
work became home
```

### Require
!clone|to_vec => Doesn't clone anything

### Hint
Each one is a single line: `mem::take`, `take()` on the `Option`, and `mem::replace`.

## Recap
- A borrow lasts until its last use, so use it earlier or keep a small copy
- Different fields can be borrowed separately, but `&mut self` takes them all
- `mem::take`, `mem::replace` and `Option::take` move a value out without a copy
- `clone` is fine when you need two values, but not as a way to silence an error

## Quiz
? When does a borrow end?
( ) Always at the closing brace
(x) After the last place where it is used
( ) When you call `drop`
= That is why moving one line can make an error disappear.
? `self.name` is borrowed. Which of these is allowed at the same time?
(x) `self.score += 1`
( ) Calling a method that takes `&mut self`
( ) `self.name.clear()`
= It is a different field. A method with `&mut self` would need all of them.
? What does `mem::take(&mut list)` leave in `list`?
( ) A copy of the old list
( ) Nothing, and `list` can't be used any more
(x) An empty list
= It puts the default value there, and gives you the old list.
