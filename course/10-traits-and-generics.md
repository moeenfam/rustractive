# Generics and traits
Write code that works for many types, and describe what those types must be able to do.

## generics | Generic functions and types
Say you want the first item of a list. For numbers and for text, you would need two functions:

```rust
fn first_number(items: &[i32]) -> Option<&i32> { items.get(0) }
fn first_word(items: &[String]) -> Option<&String> { items.get(0) }
```

They do the same thing, and only the type is different. A **generic** function leaves the type open, so you write it once:

```rust
fn first<T>(items: &[T]) -> Option<&T> {
    items.get(0)
}

first(&[10, 20]);     // Some(10), here T is i32
first(&["a", "b"]);   // Some("a"), here T is &str
```

`T` is a placeholder for a type. The `<T>` after the name says "this function has a placeholder called `T`". You don't fill it in yourself, because the compiler sees what you pass in.

A struct can have a placeholder too. You have used types like this already, such as `Vec<T>` and `Option<T>`:

```rust
struct Pair<T> {
    left: T,
    right: T,
}
```

For its methods, write the placeholder after `impl` as well:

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
All the items in a `Vec` must have the same type. But what if you want squares and rectangles in one list? They are different types, although both have an area:

```rust
trait Shape {
    fn area(&self) -> f64;
}
```

There is a problem to solve first. A `Rectangle` takes more space than a `Square`, and the items in a `Vec` must all have the same size. A `Box` solves this. It puts the value somewhere else, in a part of memory called the **heap**, and only keeps its address. A value that holds an address is called a **pointer**, and these pointers all have the same size.

So the list holds boxes:

```rust
let shapes: Vec<Box<dyn Shape>> = vec![
    Box::new(Square { side: 2.0 }),
    Box::new(Rectangle { width: 2.0, height: 3.0 }),
];
for shape in &shapes {
    println!("{}", shape.area()); // 4, then 6
}
```

`dyn Shape` means "some type that has the trait `Shape`". `dyn` is short for dynamic: which `area` to call is decided while the program runs. A value like this is called a **trait object**.

**Which one to use?** If all the items in a list have the same type, use a generic, which is faster. If you need a mixed list, use `dyn`.

The puzzle uses structs with a field that has no name. That is handy when there is only one. You reach the field by its position, as in a tuple:

```rust
struct Meters(u32);

let height = Meters(12);
println!("{}", height.0); // 12
```

### Task
A shopping cart holds different kinds of items, and each kind works out its price in its own way:
- Implement `Item` for `Book`. The number in it is the price
- Implement `Item` for `Apples`. The number in it is the weight in kilos, and one kilo costs 3
- Complete `total_price` so that it adds up the prices of all the items in the cart

If your code still has `Discount` in it, press Reset. This puzzle has changed.

### Output
```
38
```

### Hint
In `price`, `self.0` is the number in the struct. In `total_price`, start with `let mut total = 0;`, go through the cart with `for item in cart`, and add `item.price()` each time.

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
