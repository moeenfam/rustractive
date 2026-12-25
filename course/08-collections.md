# Collections
Work with lists, text and lookup tables that grow while your program runs.

## vectors | Vectors
An array has a fixed length. A **vector**, `Vec<T>`, can grow and shrink:

```rust
let mut queue = vec!["Ada", "Alan"];
queue.push("Grace");
let last = queue.pop();      // Some("Grace")
println!("{}", queue.len()); // 2
```

`queue[9]` stops the program if there is no such position. `queue.get(9)` returns an `Option` instead.

Looping over `&queue` borrows each item. With `&mut` you can change the items in place:

```rust
let mut prices = vec![10, 20];
for price in &mut prices {
    *price += 1;
}
```

### Task
- Complete `evens` so it returns a new vector with only the even numbers
- Complete `double_all` so it doubles every number in place

### Output
```
[2, 4, 6]
[4, 8, 12]
```

### Hint
In `double_all`, `numbers` is already a mutable reference, so `for n in numbers` gives you a mutable reference to each item. Change it with `*n *= 2;`.

## strings | Building and reading text
`String` owns its text and can grow. `&str` borrows text from somewhere else.

```rust
let mut line = String::new();
line.push_str("tick");
line.push('!');                    // one character
let both = format!("{line} {line}");
```

Text is stored as UTF-8, so a character can take one to four bytes. That is why `text[0]` isn't allowed. Go through the characters instead:

```rust
for c in "né".chars() { println!("{c}"); }
"né".len();           // 3 bytes
"né".chars().count(); // 2 characters
```

Some useful methods: `trim()`, `to_uppercase()`, `split_whitespace()`, `contains("x")`, `replace("a", "b")`.

### Task
- Complete `initials` so that `"ada king lovelace"` becomes `"AKL"`
- `word.chars().next()` gives the first character as an `Option<char>`
- `c.to_ascii_uppercase()` turns one character into a capital

### Output
```
AKL
```

### Hint
`if let Some(c) = word.chars().next()` fits well here. Then push the capital onto `result`.

## hash-maps | Hash maps
A `HashMap<K, V>` looks up values by key. It isn't available by default, so bring it in with `use`:

```rust
use std::collections::HashMap;

let mut stock = HashMap::new();
stock.insert("apples", 4);
stock.get("apples");     // Some(&4)
stock.get("pears");      // None
```

The `entry` method handles "update it, or start from a default" in one step:

```rust
*stock.entry("pears").or_insert(0) += 1;
```

`or_insert` returns a mutable reference to the value, which is why there is a `*` in front.

A `HashMap` has no fixed order. Use a `BTreeMap` when you want the keys sorted.

### Task
- Complete `count_words` so that it counts how often each word appears

### Output
```
the: 2
cat: 1
```

### Hint
The keys are `String`, but `split_whitespace` gives you `&str`. Convert with `word.to_string()`.

## Recap
- `Vec` is a list that can grow, and `get` returns an `Option`
- Use `chars()` to go through text, because a character can take several bytes
- `entry(key).or_insert(0)` updates a map or starts from a default

## Quiz
? What does `items.get(10)` return if there are only 3 items?
( ) It stops the program
(x) `None`
( ) `0`
= `get` returns an `Option`. Indexing with `items[10]` is what would stop the program.
? Why can't you write `text[0]` to get the first letter of a `String`?
(x) A character may take more than one byte
( ) Text positions start at 1
( ) A `String` can't be read
= Text is UTF-8, so a byte position doesn't always line up with a character. Use `chars()`.
? What does `map.entry(key).or_insert(0)` give you?
( ) A copy of the value
( ) `true` if the key was new
(x) A mutable reference to the value
= You can change the value through that reference, for example with `*... += 1`.
