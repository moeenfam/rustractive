# Closures and iterators
Process data in clear, efficient steps, and pass behaviour around as a value.

## closures | Closures
Sometimes you want to give a function a small piece of work to do, such as "add 3". Writing a whole named function for that is a lot. A **closure** is a small function without a name, which you can write right where you need it and store in a variable:

```rust
let add_three = |x: i32| x + 3;
println!("{}", add_three(10)); // 13
```

The parameters go between the bars, and the result comes after them.

A closure can also use variables from the code around it, which a normal function can't. It **captures** them:

```rust
let tax = 1.2;
let with_tax = |price: f64| price * tax; // captures `tax`
println!("{}", with_tax(10.0)); // 12
```

To take a closure as a parameter, describe what goes in and what comes out. `impl Fn(i32) -> i32` means "anything you can call with an `i32` that gives back an `i32`":

```rust
fn twice(f: impl Fn(i32) -> i32, n: i32) -> i32 {
    f(f(n))
}

twice(|x| x + 3, 10); // 16
```

A function can also return a closure. The variables of a function are gone when it ends, so the closure must own what it captured. That is what `move` does: it moves those variables into the closure.

```rust
fn make_multiplier(factor: i32) -> impl Fn(i32) -> i32 {
    move |x| x * factor
}

let triple = make_multiplier(3);
triple(5); // 15
```

`Fn` is the one you need most. It has two relatives: `FnMut`, for closures that change what they captured, and `FnOnce`, for closures that use it up and can be called only once.

### Task
- Complete `apply_all`, which returns a new vector with `f` applied to each number
- Complete `make_adder`, which returns a closure that adds `amount` to its input

### Output
```
[11, 12, 13]
[1, 4, 9]
```

### Hint
`amount` belongs to `make_adder` and is gone when that function returns. With `move |n| n + amount`, the closure takes it along.

## iterator-chains | map, filter and collect
Often you go through a list to pick some items and change them. You can do that with a `for` loop, but an iterator says it more clearly. An **iterator** hands out items one at a time. You get one from a list with `iter()`, and then add steps:

- `filter` keeps only the items for which your closure gives `true`
- `map` replaces each item with the result of your closure
- `collect` gathers what comes out into a new list

```rust
let names = vec!["ada", "bo", "grace"];
let long: Vec<String> = names
    .iter()
    .filter(|n| n.len() > 2)
    .map(|n| n.to_uppercase())
    .collect();
// ["ADA", "GRACE"]
```

`"bo"` is too short, so `filter` leaves it out. `map` then turns the other two into capitals.

Iterators are **lazy**: nothing happens until something asks for the items. Here that is `collect`. It can make different collections, so you name the one you want, such as `Vec<String>`.

`iter()` borrows the items, `into_iter()` takes ownership of them, and `iter_mut()` lets you change them.

### Task
- Complete `passing_names`: keep the students with a score of at least 50 and return their names in capitals
- Use an iterator chain with `filter` and `map` rather than a `for` loop

### Output
```
["ADA", "CY"]
```

### Require
\.filter\( => Uses `filter`
\.map\( => Uses `map`
!\bfor\s+\w+\s+in\b => Doesn't use a `for` loop

### Hint
Start with `students.iter()`, then `.filter(|s| s.score >= 50)`, `.map(...)` and `.collect()`. The return type tells `collect` what to build.

## consuming-iterators | Sums, folds and searches
Often you don't want a new list but one answer, such as a total. These methods go through all the items they need and give you a single result:

```rust
let v = [3, 1, 4];
v.iter().sum::<i32>(); // 8
v.iter().max();        // Some(&4)
```

- `sum` can produce different types, so you have to say which one. `::<i32>` does that. You can also write the type after the name: `let total: i32 = v.iter().sum();`
- `max` returns an `Option`, because an empty list has no largest item

Other methods ask a question about each item. You give them a closure:

```rust
v.iter().any(|&n| n > 3);       // true, at least one is
v.iter().all(|&n| n > 3);       // false, not every one is
v.iter().position(|&n| n == 4); // Some(2)
v.iter().find(|&&n| n < 3);     // Some(&1)
```

Why the `&` in `|&n|`? `iter()` only lends you the items, so the closure gets a reference such as `&3`. Writing `&n` takes the `&` off, and `n` is the plain number. `find` lends you that reference once more, so it is `&&3`, and you take off two.

`fold` is for everything else. It starts with a value and updates it for each item. Here it starts with 1 and multiplies:

```rust
v.iter().fold(1, |product, n| product * n); // 1 * 3 * 1 * 4 = 12
```

There is no `&` before `n` here. You can leave it off when you calculate, because `*` and `+` also work with references to numbers.

Some methods give you an iterator right away, such as `split_whitespace()` and `chars()` on text. They don't need `iter()`.

Two helpers work along the way. `enumerate()` adds the position to each item, and `zip()` walks through two lists together and gives you pairs:

```rust
for (name, age) in ["Ada", "Alan"].iter().zip([36, 41]) {
    println!("{name} is {age}"); // Ada is 36, then Alan is 41
}
```

### Task
- `total_cost` adds up price times quantity, pairing the two slices with `zip`
- `longest_word` returns the length of the longest word in characters, or 0 if there are none

### Output
```
35
9
```

### Require
\bzip\( => Uses `zip`

### Hint
`prices.iter().zip(quantities)` yields pairs, which you can unpack in `map`: `.map(|(p, q)| p * q).sum()`. For the words, start with `text.split_whitespace()` and use `map` to get the length of each. `max()` returns an `Option`, so finish with `unwrap_or(0)`.

## own-iterator | Writing your own iterator
Any type can be an iterator. Implement one method, `next`, and all the others (`map`, `filter`, `sum` and so on) come for free:

```rust
struct Countdown(u32);

impl Iterator for Countdown {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        if self.0 == 0 {
            return None;
        }
        self.0 -= 1;
        Some(self.0 + 1)
    }
}
```

`type Item` is an **associated type**: it says what the iterator produces. Returning `None` means it has finished. An iterator that never does is fine too, as long as something like `take(5)` limits it.

### Task
- Implement `Iterator` for `Fibonacci`, which produces 0, 1, 1, 2, 3, 5, 8 and so on without end

### Output
```
[0, 1, 1, 2, 3, 5, 8, 13]
44
```

### Hint
Save `self.current` first, because that is what you return. Then `current` becomes `next`, and `next` becomes the sum of the two.

## Recap
- A closure is a small function that can use the variables around it
- Iterators are lazy: nothing happens until `collect`, `sum` or a loop asks
- `filter` picks items, and `map` changes them
- Write `next`, and your type gets all the other iterator methods

## Quiz
? What does `numbers.iter().map(|n| n * 2);` do on its own?
( ) Doubles the numbers in place
(x) Nothing, because iterators are lazy
( ) Returns a new vector
= Work starts only when something consumes the iterator, such as `collect` or `sum`.
? What does `move` do in front of a closure?
(x) The closure takes ownership of the variables it uses
( ) The closure runs in another thread
( ) The closure can be called only once
= This is what lets a closure outlive the function that created it.
? Which method must you write to implement `Iterator`?
( ) `iter`
( ) `collect`
(x) `next`
= Everything else has a default built on `next`.
