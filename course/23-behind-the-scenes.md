# Behind the scenes
What the compiler does for you when you use references, traits and iterators, and what it costs.

## deref | Why &String works as &str
A function that takes `&str` also accepts a `&String`. Those are different types, so why does it work?

`String` implements the trait `Deref`, which says: "you may also look at me as a `str`". When a type doesn't fit, the compiler tries that step for you, as often as needed:

```text
you give    &Box<String>
            └─► &String       through Box
                └─► &str      through String     ✓ fits
```

This is called **deref coercion**. It's also why you can call `word.trim()` on a `String`, although `trim` belongs to `str`, and why `Box`, `Rc` and `Vec` are so pleasant to use.

Your own type can do it too:

```rust
use std::ops::Deref;

struct Tags(Vec<String>);

impl Deref for Tags {
    type Target = [String];
    fn deref(&self) -> &[String] {
        &self.0
    }
}

let tags = Tags(vec![]);
tags.len(); // the method of the slice inside
```

It only takes a reference, so it costs nothing. Use it for types that wrap one other value. For anything else, a normal method is clearer.

### Task
- Implement `Deref` for `Title`, with `str` as the target
- Don't change `main` or `shout`

### Output
```
RUST IN DEPTH!
13
true
```

### Hint
`type Target = str;`, and `deref` returns `&self.0`. That is a `&String`, which the compiler turns into a `&str` by the same rule.

## static-and-dynamic | What generics and dyn cost
Both let one function work with many types, but they work in opposite ways.

With a **generic**, the compiler writes a separate version for every type you use. Each one calls the right method directly, and can often leave out the call completely:

```text
play<T: Sound>(x: &T)     play for Dog      calls Dog::volume
                          play for Cat      calls Cat::volume
```

With **`dyn`**, there is one version. It finds the method while the program runs, in a table that belongs to the type. So a `&dyn Sound` holds two pointers:

```text
&dyn Sound
├─ pointer ──►  the dog
└─ pointer ──►  table for Dog:  volume, name, ...
```

- **Generics:** fastest, but the program gets larger, and one list can hold only one type
- **`dyn`:** a small extra step for each call, but one list can mix types

That extra step takes about a nanosecond, so choose what makes your code clearest. It only matters in a loop that runs millions of times.

### Task
- Complete `loudest_of_one_kind`, which is generic
- Complete `loudest_of_all`, which takes a mixed list
- Both return the highest volume, or 0 for an empty list. The code inside may be the same

### Output
```
one kind: 7
mixed: 9
&Dog: 8 bytes, &dyn Sound: 16 bytes
```

### Hint
Start with `let mut max = 0;`, and use `max = max.max(item.volume());` for each item.

## lazy-iterators | How iterators do so little work
Iterators are lazy, as you know. But in what order do they work? You might expect that `map` first goes through the whole list, and `find` after it. It's the other way round: each item goes through all the steps before the next one starts.

```text
[1, 2, 3, 4, 5, 6].iter().map(square).find(over 10)

  1 ─► 1   no
  2 ─► 4   no
  3 ─► 9   no
  4 ─► 16  yes, stop       5 and 6 are never touched
```

This has two good results. No list is made between the steps, and the work stops as soon as the answer is known. That is why this is fine, although `1..` never ends:

```rust
let first = (1..).map(|n| n * n).find(|n| *n > 1000); // Some(1024)
```

A `collect()` in the middle breaks this. It has to go through everything first and store it. So collect only at the end, or when you need the list more than once.

In a release build, the compiler turns such a chain into one simple loop, as fast as one you write by hand.

### Task
- `first_over` gives the right answer, but squares every number first. `steps` counts how often
- Rewrite it so that it stops when it has found the answer

### Output
```
Some(16) after 4 steps
```

### Require
!collect\(|\bVec\b|vec! => Doesn't make a list in between

### Hint
Leave out the vector: go straight from `.map(...)` to `.find(|square| *square > limit)`. The closure in `map` can still count with `*steps += 1`.

## Recap
- `Deref` lets the compiler turn `&String` into `&str`, and `&Box<T>` into `&T`
- Generics make a version for each type. `dyn` looks the method up while the program runs
- A `&dyn Trait` is two pointers: one to the value, and one to a table of methods
- Iterators take one item at a time through all steps, and stop as soon as they can

## Quiz
? Why can you call `trim()` on a `String`?
( ) `String` has its own copy of every `str` method
(x) `String` implements `Deref` with `str` as its target
( ) The text is cloned first
= The compiler looks at the `String` as a `str`, and finds `trim` there.
? What does a `&dyn Trait` contain?
( ) A copy of the value
( ) Only a pointer to the value
(x) A pointer to the value and one to a table of its methods
= That is how it can find the right method while the program runs.
? `(1..).map(slow).find(good)` finds its answer at the third number. How often does `slow` run?
(x) 3 times
( ) Once
( ) It never ends
= Each number goes through all steps before the next one starts.
