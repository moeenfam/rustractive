# Smart pointers
Go beyond single ownership: heap data, shared data, and data you can change from several places.

## box | Box and recursive types
`Box<T>` puts a value on the heap and owns it. You've seen it with trait objects. The other classic use is a type that contains itself.

```rust
enum Route {
    Stop(String, Route), // error: recursive type has infinite size
    End,
}
```

The compiler has to know how large a `Route` is, and here the answer would be endless. A `Box` is only a pointer, which has a fixed size:

```rust
enum Route {
    Stop(String, Box<Route>),
    End,
}
```

When the box is dropped, so is everything inside it.

### Task
- Fix the `Tree` type with `Box`
- Complete `sum`, which adds up all the values in the tree. A function may call itself

### Output
```
6
```

### Hint
Match on the tree. A `Leaf` gives its value (`*value`), and a `Node` gives `sum(left) + sum(right)`.

## rc | Rc: shared ownership
Sometimes one value has several owners, such as a document that is open in two windows. `Rc<T>` counts its owners and frees the value when the last one is gone.

```rust
use std::rc::Rc;

let doc = Rc::new(String::from("notes"));
let window = Rc::clone(&doc);       // same text, one more owner
println!("{}", Rc::strong_count(&doc)); // 2
```

`Rc::clone` doesn't copy the text. It only raises the count, so it's cheap. The value inside is read-only, because several owners might be looking at it.

`Rc` only works in programs that do one thing at a time. For programs that do several at once there is `Arc`, which you'll meet in the next chapter.

### Task
- Make two `Player`s share the same team by cloning the `Rc`
- Print the team's name through the second player, then the number of owners

### Output
```
Crabs
3 owners
```

### Require
Rc::clone\(|\.clone\(\) => Clones the `Rc`

### Hint
Use `Rc::clone(&team)` for both players. The variable `team` stays an owner too, which makes three.

## refcell | RefCell: changing shared data
Normally the compiler checks the borrowing rules. `RefCell<T>` checks them **while the program runs**, which lets you change a value through a shared reference:

```rust
use std::cell::RefCell;

let log = RefCell::new(Vec::new());
log.borrow_mut().push("started"); // log isn't mut
println!("{}", log.borrow().len());
```

The rules still apply: one writer or many readers. If you break them, the program stops at that point, so keep each borrow short.

Together, `Rc<RefCell<T>>` gives you a value with several owners that any of them can change. Use it when the simpler tools won't do, not as your first choice.

Watch out for circles. If a parent holds an `Rc` to its child, and the child one to its parent, both counts stay above 0 and neither is ever freed. Let one of them hold a `Weak` instead. It points to the value without owning it:

```rust
use std::rc::{Rc, Weak};

let parent = Rc::new(String::from("Ada"));
let link: Weak<String> = Rc::downgrade(&parent); // the count stays 1
link.upgrade(); // Some(...), or None once the parent is gone
```

### Task
- Complete `add`, which puts an item in the shared cart
- In `main`, let `phone` and `laptop` share one cart

### Output
```
["socks", "lamp"]
```

### Hint
Inside `add`, use `self.cart.borrow_mut().push(...)`. In `main`, give each device `Rc::clone(&cart)`.

## Recap
- `Box` puts a value on the heap and has a fixed size
- `Rc` lets several owners share one value
- `RefCell` checks the borrowing rules while the program runs
- `Weak` points to an `Rc` value without owning it, which prevents circles
- Start with plain ownership, and reach for these only when you need them

## Quiz
? Why does a type that contains itself need a `Box`?
(x) A `Box` has a fixed size, so the size of the type is known
( ) A `Box` makes the type faster
( ) Only a `Box` can hold an enum
= A `Box` is a pointer, and the nested value lives on the heap.
? What does `Rc::clone(&x)` copy?
( ) The whole value
(x) Only the pointer, and it raises the owner count
( ) Nothing, it moves `x`
= All the owners point to the same value.
? What happens if you call `borrow_mut()` twice at once on the same `RefCell`?
( ) It doesn't compile
( ) The second one waits
(x) The program stops when it gets there
= `RefCell` checks the borrowing rules while the program runs, and panics if they are broken.
