# Structs and methods
Model real things by grouping related data and giving it behaviour.

## defining-structs | Defining a struct
A **struct** groups named values into a type of your own.

```rust
struct Book {
    title: String,
    pages: u32,
}

let book = Book {
    title: String::from("Dune"),
    pages: 612,
};
println!("{} has {} pages", book.title, book.pages);
```

You must give every field a value. To change a field later, the whole variable has to be `mut`.

If a variable has the same name as a field, you can write the name once: `Book { title, pages }`.

### Task
- Define a struct `Track` with `title: String`, `seconds: u32` and `liked: bool`
- Complete `new_track`, which builds a `Track` that isn't liked yet

### Output
```
Blue / 185s / true
```

### Hint
Fields are separated by commas, and there is no semicolon after the closing brace of a struct.

## methods | Methods
Functions that belong to a type go in an `impl` block. A **method** takes `self` as its first parameter:

```rust
impl Book {
    fn is_long(&self) -> bool {
        self.pages > 500
    }

    fn tear_out_page(&mut self) {
        self.pages -= 1;
    }
}

book.is_long();
```

The form of `self` tells you what the method does:

- `&self` only reads
- `&mut self` changes the value
- `self` takes ownership, so the value is used up

You don't need a `*` in `self.pages`. After a reference, a dot reaches the value behind it by itself, for fields and for methods.

### Task
- Add `free(&self) -> u32`, which returns how many more liters fit in the tank
- Add `fill(&mut self, liters: u32)`, which adds water. Anything that doesn't fit is spilled, so `level` never goes above `capacity`
- Add `fits_into(&self, other: &Tank) -> bool`, true when all of this tank's water would fit into the free space of `other`

### Output
```
30
true
false
```

### Hint
Inside a method, always go through `self`: `self.level`, not `level`. Methods can also call each other, so `fits_into` can use `other.free()`.

## associated-functions | Constructors and Self
A function in an `impl` block that has no `self` is an **associated function**. You call it on the type with `::`, as in `String::from`. The most common one is a constructor, called `new` by convention.

```rust
impl Book {
    fn new(title: &str, pages: u32) -> Self {
        Self { title: title.to_string(), pages }
    }
}

let book = Book::new("Dune", 612);
```

`Self` with a capital S is short for the type you are implementing. `to_string()` makes an owned `String` from borrowed text.

### Task
- Write `Account::new(owner: &str)`, which starts with a balance of 0
- Write `deposit(&mut self, amount: u64)`
- Write `summary(&self) -> String`, which returns text such as `Mina: 120`. The `format!` macro works like `println!` but returns a `String`

### Output
```
Mina: 120
```

### Hint
`format!("{}: {}", self.owner, self.balance)` builds the summary. Leave out the semicolon so it is returned.

## deriving | Printing and comparing with derive
Rust can print a number and compare two numbers with `==`. It can't do that with a struct you just made:

```rust
struct Point { x: i32, y: i32 }

let a = Point { x: 1, y: 2 };
println!("{:?}", a); // error: `Point` doesn't implement `Debug`
```

`Debug` is the name of the ability to be printed with `{:?}`. You could write the code for it yourself, but it would be the same boring code for every struct: print each field. `derive` tells the compiler to write that code for you. Put it on the line above the struct and list the abilities you want:

```rust
#[derive(Debug, PartialEq)]
struct Point { x: i32, y: i32 }

let a = Point { x: 1, y: 2 };
let b = Point { x: 1, y: 5 };
println!("{:?}", a);     // Point { x: 1, y: 2 }
println!("{}", a == b);  // false, because `y` is different
```

Each name adds one ability:

- `Debug` lets you print the value with `{:?}`, a simple form meant for programmers. Plain `{}` is for text that users read. For your own types you write that one yourself, as you'll see in the chapter on errors
- `PartialEq` lets you compare two values with `==`. They are equal when all their fields are equal

This is the code the compiler writes for `PartialEq`. You never see it in your file:

```rust
impl PartialEq for Point {
    fn eq(&self, other: &Self) -> bool {
        self.x == other.x && self.y == other.y
    }
}
```

It is a normal method in an `impl` block, and `a == b` calls it. `impl PartialEq for Point` means "give `Point` the ability `PartialEq`". You will write such blocks yourself in the chapter on traits.

For `Debug` it writes a method that builds the text, field by field. In a more readable form:

```rust
impl Debug for Point {
    fn fmt(&self, f: &mut Formatter) -> Result {
        f.debug_struct("Point")
            .field("x", &self.x)
            .field("y", &self.y)
            .finish()
    }
}
```

`f` collects the text, and each `.field` adds one field to it. You don't need to remember this code or its new names. That is what `derive` is for.

### Task
- Add a `derive` line above `Color` with the abilities that `main` uses
- Don't change `main`

### Output
```
Color { red: 255, green: 127, blue: 80 }
true
```

### Require
#\[derive\( => Uses `derive`
\{:\?\}"\s*,\s*coral\b[\s\S]*coral == same => Leaves `main` unchanged

### Hint
`main` does two things with `coral`: it prints it with `{:?}` and compares it with `==`. Find the ability for each in the list above, and separate the two names with a comma.

If your `main` has the line `let same = coral;`, your code is from an older version of this puzzle. Press Reset to get the new one.

## clone-and-copy | Copying your own types
A struct you make is moved, like a `String`, even when it only holds numbers. Two more abilities change that:

- `Clone` lets you make a copy with `.clone()`
- `Copy` makes `let b = a;` copy the value instead of moving it, as with numbers. It needs `Clone` in the list too

```rust
#[derive(Clone, Copy)]
struct Point { x: i32, y: i32 }

let a = Point { x: 1, y: 2 };
let b = a; // copied, not moved
println!("{} {}", a.x, a.y); // 1 2
println!("{} {}", b.x, b.y); // 1 2
```

A struct can have an ability only if all its fields have it. Numbers have both. A `String` has `Clone` but not `Copy`, so a struct with a `String` can only have `Clone`:

```rust
#[derive(Clone)]
struct Label { text: String, place: Point }

let home = Label { text: String::from("Home"), place: a };
let mut work = home.clone();
work.text = String::from("Work");
println!("{} {}", home.text, home.place.x); // Home 1
println!("{} {}", work.text, work.place.x); // Work 1
```

For `Label`, the compiler writes a `clone` method that clones each field:

```rust
impl Clone for Label {
    fn clone(&self) -> Self {
        Label {
            text: self.text.clone(),
            place: self.place.clone(),
        }
    }
}
```

That is why every field needs the ability too. For `Copy` there is no method to write, only a note to the compiler that it may copy the value: `impl Copy for Point {}`.

Use `Copy` for small types such as a point or a color. For the rest, `Clone` is enough.

### Task
- Give `Position` and `Player` the abilities that `main` needs
- Don't change `main`

### Output
```
Ada is at 0, 3
Twin is at 5, 3
Start is at 0, 3
```

### Require
#\[derive\( => Uses `derive`
position:\s*start\s*,?\s*\}[\s\S]*let mut twin = player\.clone\(\); => Leaves `main` unchanged

### Hint
`start` is used again after it was put into `player`, so `Position` has to be copied, not moved. `Player` has a `String` in it, so it can only have one of the two abilities. If the compiler suggests `start.clone()`, don't use it: add the missing ability to `Position` instead.

## Recap
- A struct groups named values, and `impl` adds its methods
- `&self` reads, `&mut self` changes, and `self` uses the value up
- `Type::new()` is the usual way to create a value
- `derive` writes common abilities for you: `Debug` prints, `PartialEq` compares, `Clone` and `Copy` copy

## Quiz
? A method starts with `fn reset(&mut self)`. What does that tell you?
( ) It only reads the value
(x) It may change the value
( ) It uses up the value
= `&mut self` borrows the value with permission to change it.
? How do you call an associated function `new` on `Timer`?
( ) `Timer.new()`
(x) `Timer::new()`
( ) `new Timer()`
= Functions without `self` are called on the type itself, with `::`.
? What does `{:?}` need from your type?
(x) `Debug`
( ) `Display`
( ) `Clone`
= `{:?}` uses `Debug`, which can be derived. Plain `{}` uses `Display`, which you write yourself.
