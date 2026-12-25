# Generics and traits
Write code that works for many types, and describe what those types must be able to do.

## generics | Generic functions and types
A **generic** has a type as a parameter. You have used several already, such as `Vec<T>` and `Option<T>`.

```rust
fn first<T>(items: &[T]) -> Option<&T> {
    items.get(0)
}

struct Pair<T> {
    left: T,
    right: T,
}
```

For methods, declare the parameter after `impl` as well:

```rust
impl<T> Pair<T> {
    fn swap(self) -> Pair<T> {
        Pair { left: self.right, right: self.left }
    }
}
```

The compiler creates a separate version for each type you use, so generic code runs as fast as code written by hand.

### Task
- Make `Stack` generic, so that it can hold any type `T`
- Implement `new`, `push`, `pop` (returns `Option<T>`) and `len`

### Output
```
Some("white")
1
```

### Hint
Three places need the parameter: `struct Stack<T>`, `items: Vec<T>` and `impl<T> Stack<T>`. The methods can simply hand over to the inner `Vec`.

## traits | Defining shared behaviour
A **trait** is a set of methods that a type promises to provide. Other languages call something similar an interface.

```rust
trait Greet {
    fn name(&self) -> String;

    // A default, used unless a type replaces it
    fn greet(&self) -> String {
        format!("Hello, {}!", self.name())
    }
}

struct Robot { id: u32 }

impl Greet for Robot {
    fn name(&self) -> String {
        format!("unit {}", self.id)
    }
}
```

`Robot` only has to supply `name`, and gets `greet` for free. You have already used traits from the standard library: `Debug`, `Clone` and `Display`.

### Task
- Add a default method `describe` to `Animal` that returns, for example, `Rex says woof`
- Implement `Animal` for `Dog` (sound `woof`) and `Cat` (sound `meow`)
- For `Cat`, replace `describe` so it returns, for example, `Tom ignores you`

### Output
```
Rex says woof
meow
Tom ignores you
```

### Hint
A field and a method may share a name: `self.name` is the field and `self.name()` is the method. The field is a `String` behind a reference, so return `self.name.clone()`.

## trait-bounds | Trait bounds
Inside a generic function you know nothing about `T`, so you can't compare or print it. A **bound** states what `T` must be able to do:

```rust
use std::fmt::Display;

fn announce<T: Display>(item: T) {
    println!("Now showing: {item}");
}
```

Combine bounds with `+`, or move long ones to a `where` clause. For simple parameters there is a shorthand, `impl Trait`:

```rust
fn announce(item: impl Display) { /* ... */ }
```

`PartialOrd` is the trait behind `<` and `>`, and `Debug` is the one behind `{:?}`.

### Task
- Make `in_order` generic, so that it puts any two values of the same type in order, smallest first
- Give `T` only the bound it needs

### Output
```
(3, 8)
(0.2, 1.5)
("coffee", "tea")
```

### Hint
Only the first line changes. Comparing with `<` needs `PartialOrd`, so put `<T: PartialOrd>` after the name and replace each `i32` with `T`. You don't need `Copy`, because each value is moved exactly once.

## trait-objects | Trait objects
A `Vec<T>` holds one type. To mix types that share a trait, store **trait objects**:

```rust
let shapes: Vec<Box<dyn Shape>> = vec![
    Box::new(Circle { radius: 1.0 }),
    Box::new(Square { side: 2.0 }),
];
```

`dyn Shape` means "some type that implements `Shape`, decided while the program runs". Different types have different sizes, so each value is put in a `Box`, a pointer to memory on the heap.

**Which one to use?** If the types are known in advance, generics are faster. If you need a mixed list, or want others to add new types, use `dyn`.

### Task
- Implement `Discount` for `Percent` (takes that percentage off) and `Fixed` (takes off an amount, never going below 0)
- Complete `checkout` so it applies every discount in order

### Output
```
175
```

### Hint
`Percent(u32)` is a tuple struct, and `self.0` is its first field. `price.saturating_sub(n)` subtracts but stops at 0.

## Recap
- Generics let one function or type work with many types
- A trait lists what a type can do, and may include default methods
- A bound such as `T: PartialOrd` says what a generic type must support
- `Box<dyn Trait>` lets one list hold different types

## Quiz
? What does `T: Display` mean?
(x) `T` must implement `Display`
( ) `T` is converted to `Display`
( ) `T` is a type named Display
= A bound limits which types are accepted, and lets you use the trait's methods.
? What is a default method in a trait?
( ) A method that can't be changed
(x) A method body used unless a type supplies its own
( ) The first method in the trait
= Types may override it, or simply use it as it is.
? You need one list with several different types that share a trait. What do you use?
( ) `Vec<T>`
( ) `Vec<impl Trait>`
(x) `Vec<Box<dyn Trait>>`
= `dyn` picks the right method while the program runs, so the items may have different types.
