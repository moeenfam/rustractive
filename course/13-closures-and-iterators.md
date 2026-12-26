# Closures and iterators
Process data in clear, efficient steps, and pass behaviour around as a value.

## closures | Closures
A **closure** is a small function without a name. Its parameters go between bars, and it can use variables from around it:

```rust
let tax = 1.2;
let with_tax = |price: f64| price * tax;
println!("{}", with_tax(10.0)); // 12
```

To accept a closure as a parameter, use one of three traits:

- `Fn` only reads what it captured
- `FnMut` may change what it captured
- `FnOnce` may use it up, so it can be called just once

```rust
fn twice(f: impl Fn(i32) -> i32, n: i32) -> i32 {
    f(f(n))
}
twice(|x| x + 3, 10); // 16
```

To return a closure that keeps using a captured variable, put `move` in front. It then takes ownership of what it captured.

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
An **iterator** hands out items one at a time. You can chain steps that transform or skip items:

```rust
let names = vec!["ada", "bo", "grace"];
let long: Vec<String> = names
    .iter()
    .filter(|n| n.len() > 2)
    .map(|n| n.to_uppercase())
    .collect();
// ["ADA", "GRACE"]
```

Iterators are **lazy**: nothing happens until something asks for the items. Here that is `collect`, which gathers them into the collection type you name.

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
Some methods use up an iterator and give you a single result:

```rust
let v = [3, 1, 4];
v.iter().sum::<i32>();           // 8
v.iter().max();                  // Some(&4)
v.iter().any(|&n| n > 3);        // true
v.iter().all(|&n| n > 3);        // false
v.iter().find(|&&n| n < 3);      // Some(&1)
v.iter().position(|&n| n == 4);  // Some(2)
```

`fold` is the general form. It carries a value along and updates it for each item:

```rust
v.iter().fold(1, |product, n| product * n); // 12
```

Two helpers for the way there: `enumerate()` adds positions, and `zip()` pairs up two iterators.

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
`prices.iter().zip(quantities)` yields pairs, which you can unpack in the closure: `|(p, q)| p * q`. `max()` returns an `Option`, so finish with `unwrap_or(0)`.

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
