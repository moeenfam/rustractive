# Project: your own Vec
Build the list you have used all along, from nothing but memory and pointers.

## getting-memory | Step 1: Get memory from the heap
In this project you'll write `MyVec<T>`, a small version of `Vec<T>`. You need everything from this part: the heap, moves, `Drop`, `Deref` and `unsafe`. Like the real one, it has three parts:

```text
MyVec                     HEAP
├─ start ──────────────►  ┌─────┬─────┬─────┬─────┐
├─ length    2            │  A  │  B  │     │     │
└─ capacity  4            └─────┴─────┴─────┴─────┘
                            in use      room left
```

To ask for memory, you describe it with a `Layout`, which holds the size and how the data must be lined up. Then you call `alloc`:

```rust
use std::alloc::{self, Layout};

let layout = Layout::array::<T>(capacity).unwrap();
let start = unsafe { alloc::alloc(layout) } as *mut T;
if start.is_null() {
    alloc::handle_alloc_error(layout); // no memory left
}
```

The new memory holds rubbish, not values. So don't write `*start = value`, because that would first drop the "old value", which isn't one. `write` puts a value there without looking at what was there:

```rust
unsafe { start.add(position).write(value) };
```

Two situations are left out to keep this short: a capacity of 0 and types without a size, such as `()`. An `assert!` stops both.

### Task
- Complete `with_capacity`, which gets the memory. The length starts at 0
- Complete `push`, which writes the value behind the last one and counts it. If the list is full, it stops with the `assert!` that is already there
- The memory isn't given back yet. That is step 3

### Output
```
2 of 4 used
Some("milk")
None
```

### Hint
In `with_capacity`, use the four lines from the text, then return `MyVec { start, length: 0, capacity }`. In `push`, the free place is `self.start.add(self.length)`.

## growing | Step 2: Grow when it's full
A list that stops when it's full isn't much use. When there is no room, get a piece twice as large and move everything there. `realloc` does that in one go:

```rust
let old = Layout::array::<T>(self.capacity).unwrap();
let new = Layout::array::<T>(new_capacity).unwrap();
let start = unsafe {
    alloc::realloc(self.start as *mut u8, old, new.size())
} as *mut T;
```

```text
full    [ A  B ]
                     realloc, twice as large
new     [ A  B  _  _ ]       the old piece is given back
```

It copies the bytes, and that's enough, because this is a move: the values now live in the new place, and nobody uses the old one any more.

After this, `self.start` is probably a different address. This is exactly why the borrow checker never lets you hold a reference into a list while you push to it.

Why twice as large, and not one more? With one more, every push would copy everything. With twice as many, copying happens so rarely that a push takes the same time on average, however long the list gets.

### Task
- Complete `grow`, which doubles the capacity
- Change `push`, so that it calls `grow` when the list is full

### Output
```
5 of 8 used
[1, 2, 3, 4, 5]
```

### Hint
After `realloc`, check `start.is_null()`, then set both `self.start` and `self.capacity`. In `push`, replace the `assert!` with `if self.length == self.capacity { self.grow(); }`.

## giving-back | Step 3: Free everything correctly
Until now, the memory was never given back. That is called a **leak**. When a `MyVec` is dropped, two things must happen, in this order:

```text
1. drop every value        A, B      they may own memory themselves
2. give back the memory    dealloc   with the same layout as before
```

For the first, `pop` helps. It takes out the last value with `read`, which moves a value out of memory:

```rust
self.length -= 1;
let value = unsafe { self.start.add(self.length).read() };
```

After `read`, the same bytes are still there, but the list no longer counts them. So the value has one owner again, and is dropped only once.

The real `Vec` drops its values from first to last. With `pop` it goes the other way, but the code is simpler.

For the second, `dealloc` takes the pointer and the layout:

```rust
unsafe { alloc::dealloc(self.start as *mut u8, layout) };
```

The last piece makes it a real list. With `Deref` to a slice, `MyVec` gets `len()`, `iter()`, reading with `[0]` and all the other slice methods that only read. It's written for you. For methods that change the list, such as `sort`, you would add `DerefMut` in the same way.

### Task
- Complete `pop`, which returns the last value, or `None` if the list is empty
- Implement `Drop`: first drop all values, then give back the memory

### Output
```
Some("sugar")
2 left, the first is tea
dropping milk
dropping tea
```

### Require
impl\s*<\s*T\s*>\s*Drop\s+for\s+MyVec => Implements `Drop`
dealloc\( => Gives the memory back

### Hint
In `drop`, `while self.pop().is_some() {}` takes out the values one by one, and each is dropped straight away. Then make the layout from `self.capacity` and call `dealloc`.

## Recap
You've built the list that half of Rust stands on, and you know what happens underneath every `Vec` and `String`. That is more than most people who use them every day.

To take it further on your own computer:

- Add `insert`, `remove` and an iterator that takes the values out
- Implement `DerefMut`, so that `list[0] = ...` and `sort` work
- Allow a capacity of 0, so that an empty list needs no memory
- Run your tests with Miri, which finds mistakes in `unsafe` code
- Read how the standard library does it. The source is one click away in its documentation
- Learn async, for programs that wait for many things at once, such as web servers
