# Lifetimes
Tell the compiler how references relate, so that none of them outlives its data.

## why-lifetimes | References must stay valid
Every reference has a **lifetime**: the stretch of code in which it is valid. The compiler makes sure it never outlives the data it points to.

```rust
let r;
{
    let x = 5;
    r = &x;
}               // x is dropped here
println!("{r}"); // error: `x` does not live long enough
```

In some languages this compiles and reads memory that has already been freed. In Rust it is caught before the program runs.

Usually the fix is to have the data live longer, or to return an owned value rather than a reference to something local.

### Task
- `make_label` tries to return a reference to its own local variable. Change it to return an owned `String`
- In `main`, make sure `text` lives as long as `r` needs it

### Output
```
item-7
```

### Hint
Returning a `String` moves it out to the caller, so nothing is left dangling. In `main`, remove the inner braces.

## lifetime-annotations | Lifetime annotations
This function returns one of its two inputs, and Rust refuses to compile it:

```rust
fn more_urgent(a: &str, b: &str) -> &str // error: missing lifetime specifier
```

To see why, look at code that calls it:

```rust
let first = String::from("Lunch?");
let result;
{
    let second = String::from("Fire!!");
    result = more_urgent(&first, &second);
}                     // second is dropped here
println!("{result}"); // is this safe?
```

If `result` points to `first`, all is well. If it points to `second`, that text is already gone. When Rust checks this code, it doesn't look inside `more_urgent`. It reads only the line with `fn`, so that line has to say where the result can come from.

You say it with a **lifetime parameter**, a label written with an apostrophe:

```rust
fn more_urgent<'a>(a: &'a str, b: &'a str) -> &'a str
```

`<'a>` introduces the label, and `'a` is just a name, like `T` for a type. The result has the same label as `a` and `b`. That means: "the result may point to `a` or to `b`, so use it only while both are still there". Now Rust can check the code above, and it finds the mistake: `second` does not live long enough.

The label goes inside the `&` that is already there. Don't add another `&`:

```rust
&str     // a reference
&'a str  // the same reference, with a label
&'a &str // something else: a reference to a reference
```

Labels don't keep anything alive. They only tell Rust what to check.

**Couldn't Rust work this out itself?** Here it could, by looking inside the function. But the `fn` line is a promise to everyone who calls the function. If Rust guessed the labels from the code inside, a small change there could break other people's programs, although the `fn` line still looks the same. It is the same reason you write `-> i32` yourself.

**You don't need `'a` everywhere.** Look at what the function returns, and ask which inputs it can come from. Those inputs get the same label as the result. The others need none:

```rust
fn text_before<'a>(text: &'a str, mark: &str) -> &'a str {
    text.split(mark).next().unwrap_or(text)
}
```

The result is always a part of `text`, never of `mark`. So `mark` gets no label, and it may be dropped while you still use the result.

**What about `'b`?** It is a second label, for a reference that has its own lifetime. You could write `mark: &'b str` here, with `<'a, 'b>` after the function name, but it would mean the same as no label. You will rarely need it. In `more_urgent` it would even be wrong: with `b: &'b str`, the line promises that the result never comes from `b`, but sometimes it does.

If a function takes only one reference, you can leave the labels out, because the result can only have come from there. That is why `username` worked in the lesson on slices.

### Task
- `more_urgent` returns the note with more exclamation marks, or `a` if they have equally many
- The logic is finished. Add lifetime annotations so that it compiles

### Output
```
The cake is burning!!
```

### Require
<'\w+ => Declares a lifetime parameter

### Hint
Declare `<'a>` after the function name. Then change each `&str` to `&'a str`. All three need the same label, because the result can be `a` or `b`.

## structs-with-references | Structs that borrow
A struct can hold references too. But this one doesn't compile:

```rust
struct Name {
    first: &str, // error: missing lifetime specifier
    last: &str,
}
```

The reason is the same as for functions. The struct doesn't own its text. It only points to text that belongs to someone else, and that text can disappear:

```rust
let name;
{
    let text = String::from("Ada Lovelace");
    name = Name { first: &text[..3], last: &text[4..] };
}                           // text is dropped here
println!("{}", name.first); // points to text that is gone
```

So a struct with references has to say that it borrows. You use the same kind of label:

```rust
struct Name<'a> {
    first: &'a str,
    last: &'a str,
}
```

`<'a>` after the name says: "this struct points to something it doesn't own". `&'a str` marks the fields that do. Now Rust makes sure that you use a `Name` only while the text it points to is still there, and it refuses to compile the code above.

**In a function,** the label shows where the struct got its references:

```rust
fn split_name<'a>(text: &'a str) -> Name<'a>
```

This means: "the `Name` you get points into `text`, so keep `text` as long as you use it".

**For methods,** you write the label twice. The first `'a` introduces it, and the second one belongs to the type, which is now called `Name<'a>`:

```rust
impl<'a> Name<'a> {
    fn initial(&self) -> &str { &self.first[..1] }
}
```

**Do you need all this?** Often not. With `String` fields the struct owns its text, and you need no labels at all. The price is that the text is copied. Borrow when you want to avoid that, for example with a very large text.

You may also see `'static`. It is a ready-made label for data that is there for the whole program. Text written in your code, such as `"hello"`, is part of the program itself, so its type is `&'static str`.

### Task
`parse` turns `"color = red"` into a `Setting`. The `Setting` doesn't copy the text. It points to the two parts of `line`.
- Add the label `'a` to `Setting` and to its two fields
- Complete `parse`, so that it returns a `Setting` with `key` and `value`, without the spaces around them

The first line of `parse` is written for you. `split_once('=')` cuts the text at the `=` and gives both parts, or `None` if there is no `=`. The `?` works here as it does with a `Result`: if it meets `None`, the function stops and returns `None`.

### Output
```
color is red
```

### Hint
The struct starts with `struct Setting<'a> {`, and both fields have the type `&'a str`. At the end of `parse`, return `Some(Setting { key: ..., value: ... })`. `key.trim()` gives the key without the spaces around it.

## Recap
- A reference can never outlive the data it points to
- Annotations describe how references relate. They don't keep data alive
- Label the result and the inputs it can point to. The other inputs need no label
- A struct that holds references needs a label too, because the text it points to belongs to someone else
- When in doubt, storing an owned value is a good choice

## Quiz
? What do lifetime annotations do?
( ) Keep data in memory for longer
(x) Describe how the lifetimes of references relate
( ) Free memory at the right time
= They change nothing while the program runs. They give the compiler something to check.
? Why can't a function return a reference to its own local variable?
(x) The variable is dropped when the function ends
( ) References can't be returned
( ) Local variables are always copied
= The reference would point to freed memory. Return the owned value instead.
? What is the type of the text `"hello"` in your source code?
( ) `String`
( ) `char`
(x) `&'static str`
= It is part of the program itself, so it stays valid from start to finish.
