# Stack and heap
Look underneath: where your values live, what a move really does, and when memory is given back.

## where-values-live | Where your values live
While a program runs, it keeps its data in two places.

The **stack** is a neat pile. Each function call puts its variables on top, and takes them off when it returns. That is very fast, but the size of everything on it must be known when you compile.

The **heap** is a large open space. A program asks for a piece of any size while it runs, and gives it back later. That takes a little longer, but the data can grow.

A `String` uses both. The variable on the stack has three parts: a pointer to the text, its length, and the capacity, which is how much room there is. The text itself is on the heap:

```text
let name = String::from("Ada");

  STACK                    HEAP
  name
  ├─ pointer ───────────►  A d a
  ├─ length    3
  └─ capacity  3
```

So the variable always takes the same space, however long the text is. `size_of_val` shows how many bytes a value takes on the stack:

```rust
size_of_val(&7_u32);                         // 4
size_of_val(&String::from("Ada"));           // 24
size_of_val(&String::from("a long story"));  // still 24
```

On most computers a pointer takes 8 bytes, and 3 × 8 = 24. A `Vec` looks the same inside. Numbers, `bool`, `char` and arrays of those have no heap part at all.

### Task
- Complete `on_stack`, which returns how many bytes any value takes on the stack
- Complete `on_heap`, which returns how many bytes a `String` has reserved on the heap. That is its capacity, not its length

### Output
```
stack: 24, heap: 5
stack: 24, heap: 11
stack: 4
```

### Hint
Each function needs only one line. `value` is already a reference, so `size_of_val(value)` works. For the text, call `capacity()`.

## move-copy-clone | What a move, a copy and a clone do
You know the rules from the ownership chapter. Now you can see what happens in memory.

A **move** copies the three parts on the stack, and nothing on the heap. Rust then stops you from using the old name:

```text
let a = String::from("tea");
let b = a;

  a  (can't be used)
  b ───────────►  t e a      still the same text in the same place
```

That is why a move costs almost nothing, even for a very long text.

A **clone** copies the heap part too. That costs time and memory, and leaves you with two separate texts:

```text
let b = a.clone();

  a ───────────►  t e a
  b ───────────►  t e a      new memory
```

A **copy** is for types that own nothing on the heap, such as numbers. Copying the bytes is enough, so both names stay usable. A `&str` can be copied too, because it only borrows its text. Your own type can do this if all its fields can:

```rust
#[derive(Clone, Copy)]
struct Point { x: i32, y: i32 }
```

A type with a `String` in it can't be `Copy`. Two owners would then point to the same heap memory, and both would try to free it.

### Task
- Complete `same_place`, which says whether `text` is still where the pointer `a` points. `a` was saved earlier, and its type `*const u8` means the address of a byte. `text.as_ptr()` gives you the address of `text`
- Run it, and read the error about `start`. Then let `Point` be copied

### Output
```
after a move: true
after a clone: false
from 1 to 5
```

### Hint
Two pointers can be compared with `==`. For `Point`, add a line `#[derive(Clone, Copy)]` above the struct.

## drop-order | When memory is given back
When a value goes out of scope, Rust drops it. You can watch this happen, because a type can run code at that moment. That is the trait `Drop`:

```rust
struct Lamp;

impl Drop for Lamp {
    fn drop(&mut self) {
        println!("lights out");
    }
}
```

The order is fixed:

- Variables are dropped in **reverse**: the last one made goes first. A later value may be borrowing from an earlier one, so the earlier one has to stay longer
- The fields of a struct are dropped from top to bottom, after the struct's own `drop`

To give something back sooner, call `drop(value)`. It takes ownership of the value and does nothing with it, so the value ends there.

This works for more than memory. A file is closed, and a lock is released, in exactly the same way. You can't forget it.

### Task
- Implement `Drop` for `Guest`, so that each guest prints, for example, `Ada leaves`
- Let Ada leave before the music stops
- Look at the order of the others. Did you expect it?

### Output
```
The party starts
Ada leaves
The music stops
Grace leaves
Alan leaves
```

### Require
impl\s+Drop\s+for\s+Guest => Implements `Drop`
\bdrop\(\s*ada\s*\) => Lets Ada leave with `drop`

### Hint
Inside `fn drop(&mut self)`, print `self.0`, which is the name. Then put `drop(ada);` between the two `println!` lines in `main`.

## Recap
- The stack is fast and holds values with a known size. The heap holds data that can grow
- A `String` is a pointer, a length and a capacity on the stack, with its text on the heap
- A move copies only the stack part, and a clone copies the heap part as well
- Variables are dropped in reverse order, and `drop(value)` ends one early

## Quiz
? A `String` holds 1,000 letters. How much does moving it to another variable copy?
( ) All 1,000 letters
(x) Only the pointer, the length and the capacity
( ) Nothing at all happens in memory
= The text stays where it is on the heap. Only the small part on the stack is copied.
? Why can't a struct with a `String` inside be `Copy`?
( ) Text is too large to copy
( ) A struct can never be `Copy`
(x) Two owners would point to the same memory, and both would free it
= Use `clone` instead, which gives the second one its own memory.
? `a` is made first, then `b`. Which one is dropped first at the end of the function?
( ) `a`
(x) `b`
( ) It is different each time
= Variables are dropped in reverse order, because `b` might be borrowing from `a`.
