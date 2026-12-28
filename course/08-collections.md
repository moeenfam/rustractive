# Collections
Work with lists, text, lookup tables, sets and queues, and learn which one to pick.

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
line.push_str("tick");             // adds text to the end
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
In a list you find things by position. Often you want to find them by name instead: how many apples are in stock? A `HashMap` does that. It stores pairs, like a dictionary. The **key** is what you look up (`"apples"`), and the **value** is what you find there (`4`).

`HashMap` isn't available by default, so bring it in with `use`:

```rust
use std::collections::HashMap;

let mut stock = HashMap::new();
stock.insert("apples", 4); // key, value
stock.get("apples");       // Some(&4)
stock.get("pears");        // None
```

`get` returns an `Option`, because the key may not be there. The value still belongs to the map, and `get` only lends it to you. That is why you see `&4`, a reference, and not `4`.

Its type is written `HashMap<K, V>`, with the type of the keys first and then the type of the values. Here that is `HashMap<&str, i32>`.

To count things, you need "add 1, or start at 0 if the key is new". The `entry` method helps with that:

```rust
let count = stock.entry("pears").or_insert(0); // puts in 0, because "pears" is new
*count += 1;                                   // pears: 1
```

`entry("pears")` finds the place for that key in the map. `or_insert(0)` puts in 0 if the key is new. Then it lends you the value as a mutable reference, so `count` is not the number itself. The number is still in the map, and `*count` means "the number behind the reference", as in the ownership chapter.

You can also write both steps in one line, without the name `count`:

```rust
*stock.entry("pears").or_insert(0) += 1; // pears: 2
```

The `*` belongs to the result of the whole chain, not to `stock`.

A `HashMap` has no fixed order. The next lesson shows a map that keeps its keys sorted.

### Task
- Complete `count_words` so that it counts how often each word appears

### Output
```
the: 2
cat: 1
```

### Hint
The keys are `String`, but `split_whitespace` gives you `&str`. Convert with `word.to_string()`.

## sets-and-sorted-maps | Sets and sorted maps
A `HashSet<T>` holds each value only once. Use it to answer "have I seen this before?", because it stays quick even with many values:

```rust
use std::collections::HashSet;

let mut guests = HashSet::new();
guests.insert("Ada");      // true, she is new
guests.insert("Ada");      // false, she was already there
guests.contains("Alan");   // false
```

A `BTreeMap<K, V>` works like a `HashMap`, but always keeps its keys in order. That also lets you ask for a part of it with `range`:

```rust
use std::collections::BTreeMap;

let mut trains = BTreeMap::new();
trains.insert(17, "Paris");
trains.insert(9, "Rome");
for (hour, city) in &trains { println!("{hour}: {city}"); }  // 9, then 17
for (hour, city) in trains.range(12..=20) { println!("{hour}: {city}"); }  // only 17
```

If you don't need the order, choose `HashMap`, which is usually faster. There is a sorted set too, called `BTreeSet`.

### Task
- Complete `seen_again`. Each time a ticket turns up that was there before, add it to `again`
- Complete `between` so it returns the names with a score from `low` up to and including `high`, lowest score first

### Output
```
Seen again: [4, 9]
50 to 80: ["Alan", "Ada"]
```

### Hint
`seen.insert(*ticket)` adds the ticket and also tells you if it was new. In `between`, loop over `board.range(low..=high)` and push `name.clone()`.

## queues | Queues, and choosing a collection
In a `Vec`, taking out the first item means that all the others have to move up one place. A `VecDeque<T>` is quick at both ends, which makes it right for a queue. You say it "vec deck":

```rust
use std::collections::VecDeque;

let mut songs = VecDeque::new();
songs.push_back("Hello");
songs.push_back("Halo");
songs.push_front("Help!");  // plays next
songs.pop_front();          // Some("Help!")
```

Now you know the main collections. This is how to choose:

- `Vec`: a list, in the order you added things
- `HashMap`: look things up by key
- `BTreeMap`: the same, with the keys sorted
- `HashSet`: each value only once
- `BTreeSet`: each value only once, and sorted
- `VecDeque`: add and remove at both ends

Not sure? Start with a `Vec` or a `HashMap`, and switch when you have a reason to.

### Task
- Complete `join`. New customers go to the back of the line, and urgent ones go to the front
- Complete `serve` so it takes out the customer at the front and returns the name. If nobody is waiting, it returns `None`

### Output
```
Serving Grace
Serving Ada
Serving Alan
```

### Hint
`pop_front` already returns an `Option`, so `serve` needs only one line. The line holds `String` values, so convert the name with `name.to_string()`.

## Recap
- `Vec` is a list that can grow, and `get` returns an `Option`
- Use `chars()` to go through text, because a character can take several bytes
- `entry(key).or_insert(0)` updates a map or starts from a default
- A `HashSet` keeps each value once, and a `BTreeMap` keeps its keys sorted
- `VecDeque` is quick at both ends. When in doubt, start with `Vec` or `HashMap`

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
? You want to print a price list with the product names from A to Z. Which collection keeps them that way for you?
( ) `HashMap`
(x) `BTreeMap`
( ) `VecDeque`
= A `BTreeMap` always goes through its keys in order. A `HashMap` has no fixed order.
? You read a long list of visitors and want to know if each one has been here before. What fits best?
(x) A `HashSet` of the visitors so far
( ) A `Vec` that you search from the start each time
( ) A `VecDeque`
= A `HashSet` finds a value quickly however many it holds. Searching a `Vec` takes longer as it grows.
