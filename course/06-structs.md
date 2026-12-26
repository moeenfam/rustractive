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

## deriving | Deriving abilities
Your own types start with very few abilities. You can't print or compare them until you say so. For common abilities the compiler writes the code when you add `derive`:

```rust
#[derive(Debug, Clone, PartialEq)]
struct Point { x: i32, y: i32 }

let a = Point { x: 1, y: 2 };
let b = a.clone();         // Clone
println!("{:?}", a);       // Debug: Point { x: 1, y: 2 }
println!("{}", a == b);    // PartialEq: true
```

`{:?}` is the debug format, and `{:#?}` spreads it over several lines.

Small types made only of simple values can also derive `Copy`. They are then copied like numbers rather than moved.

### Task
- Derive what `Color` needs for the program to compile
- Don't change `main`

### Output
```
Color { red: 255, green: 127, blue: 80 }
true
```

### Require
#\[derive\( => Uses `derive`
let same = coral; => Leaves `main` unchanged

### Hint
Three abilities are used: printing with `{:?}`, comparing with `==`, and using `coral` after `let same = coral;`. The last one needs `Copy`, and `Copy` also requires `Clone`.

## Recap
- A struct groups named values, and `impl` adds its methods
- `&self` reads, `&mut self` changes, and `self` uses the value up
- `Type::new()` is the usual way to create a value
- `derive` writes common abilities for you, such as printing and comparing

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
