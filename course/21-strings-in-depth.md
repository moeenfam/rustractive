# Strings in depth
See what is inside a piece of text, how it grows, and which type to choose.

## text-is-bytes | Text is bytes
A `String` is a `Vec<u8>` with one promise: the bytes in it are always valid UTF-8. In UTF-8 a character takes one to four bytes:

```text
"né!"

  characters   n     é       !
  bytes        110   195 169 33
  position     0     1       3
```

A `&str` is a view of such bytes. It holds a pointer and a length, and it owns nothing. That makes it cheap to take a part of a text:

```text
let word = String::from("hello world");
let part = &word[6..];

  word ─────────►  h e l l o _ w o r l d
  part ────────────────────────┘ length 5
```

No letter is copied here. But if you cut through the middle of a character, as with `&"né!"[..2]`, the program stops. `char_indices()` tells you where each character begins:

```rust
for (position, c) in "né!".char_indices() {
    println!("{position}: {c}"); // 0: n, 1: é, 3: !
}
```

What people see as one letter can even be several characters, such as some emoji. For that, use the crate `unicode-segmentation`.

### Task
- Complete `first_chars`, which returns the first `count` characters of a text
- Return a part of `text`, without copying anything
- If the text is shorter, return all of it

### Output
```
né
🦀🦀
hi
```

### Require
!to_string|String::|to_owned|format! => Doesn't make a new text

### Hint
`text.char_indices().nth(count)` finds the first character you **don't** want, as `Some((position, _))`. Return `&text[..position]`, or `text` when it gives `None`.

## how-text-grows | How a String grows
What happens if you push a letter and there is no room left? The `String` asks for a larger piece of heap, copies everything over, and gives the old piece back:

```text
"tea" is full     ►  t e a
push_str(" pot")

new piece         ►  t e a _ p o t _      room to spare
old piece            given back
```

To avoid doing this for every letter, it asks for about twice as much room each time. So most pushes are cheap, and only a few have to copy.

If you know how long the text will be, say so, and nothing has to be copied:

```rust
let mut line = String::with_capacity(80);
```

The other thing to watch for is making texts you throw away. `line = line + &format!("{n},")` makes one on every round. Add to the text you already have:

```rust
line.push_str("text");
line.push(',');
```

A `Vec` grows in the same way, and has the same `with_capacity`. In most programs none of this matters. Think of it when you build large texts, or when you do it many times.

### Task
- Complete `join`, which puts the words in one text with `, ` in between
- First count how many bytes you need, then make the `String` with exactly that capacity
- Fill it with `push_str`

### Output
```
tea, milk, sugar
16 bytes, room for 16
```

### Require
with_capacity\( => Makes room first
!format!\(|\.join\(|\.concat\( => Adds to one text

### Hint
Add up `word.len()` for all words, plus 2 for each separator. There is one separator fewer than there are words, so be careful with an empty list: `words.len().saturating_sub(1)`.

## which-text-type | String or &str?
A **literal** such as `"tea"` is part of your program file. It is in memory before `main` starts and stays until the end. The variable only has to point to it, so its type is `&'static str`.

```text
let a = "tea";                 a ─────────►  the program file
let b = String::from("tea");   b ─────────►  its own copy on the heap
```

That leads to these rules:

- **A function only reads the text:** take `&str`. It accepts literals, parts and a borrowed `String`
- **It returns a part of what it was given:** return `&str`
- **It returns one of a few fixed texts:** return `&'static str`
- **It makes a new text:** return `String`
- **A struct has to keep the text:** store a `String`. Borrowing also works, but then you need a lifetime

A common mistake is to take a `String` and only look at it. The caller then loses its text, or has to clone it first.

If a function changes the text only sometimes, `Cow<str>` can be either of the two. You'll see it in libraries. In your own code, a `String` is usually fine.

### Task
All three functions work, but use the wrong type. Change them so that no text is copied just to pass it in or hand it back:
- `is_shouting` only reads its text. `to_uppercase` may stay
- `first_word` returns a part of its text
- `size_name` returns one of three fixed texts

### Output
```
true
HELLO
large
```

### Require
!to_string|to_owned => Doesn't copy text it doesn't have to
fn\s+size_name\([^)]*\)\s*->\s*&'static\s+str => `size_name` returns `&'static str`

### Hint
Change the signatures first: `is_shouting(text: &str)`, `first_word(text: &str) -> &str` and `size_name(size: u32) -> &'static str`. Then remove what the bodies no longer need, and fix the call in `main`.

## Recap
- A `String` owns UTF-8 bytes, and a `&str` is a pointer and a length
- Cut text only where a character begins. `char_indices` tells you where
- A `String` that is full moves to a larger piece of memory. `with_capacity` avoids that
- Take `&str`, and return `String` only when you made something new

## Quiz
? What does `&text[..5]` copy?
( ) The first five letters
(x) No text, it only makes a pointer and a length
( ) The whole text
= A slice is a view of text that is already there.
? What happens when you push to a `String` that is full?
( ) The program stops
( ) The new letter is lost
(x) It gets a larger piece of memory and copies the text there
= It asks for about twice the room, so this doesn't happen often.
? Why is the type of `"tea"` `&'static str`, and not `String`?
(x) The text is part of the program, so it only has to be pointed to
( ) Short texts are never a `String`
( ) `String` can't hold letters like these
= A `String` would need its own memory on the heap, and a copy of the text.
