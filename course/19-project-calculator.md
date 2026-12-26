# Project: a calculator
Build a working calculator that reads text such as `2 + 3 * (4 - 1)`, one step at a time.

## tokens | Step 1: Split text into tokens
You'll build this in three steps, the same way real languages are built:

- The **tokenizer** turns text into tokens: `2 + 3` becomes a number, a plus sign and a number
- The **parser** works out the structure and the order of operations
- **Error handling** makes it pleasant to use

For the tokenizer you walk through the characters. A number may have several digits, so you need to look ahead without taking the next character. That is what `peekable()` is for:

```rust
let mut chars = "42+1".chars().peekable();
chars.peek();  // Some(&'4'), still there
chars.next();  // Some('4'), taken
```

A `match` arm can have an extra condition, and can combine patterns:

```rust
match c {
    ' ' => { /* skip */ }
    '+' | '-' => { /* either one */ }
    c if c.is_ascii_digit() => { /* a digit */ }
    _ => { /* anything else */ }
}
```

### Task
- Complete `tokenize`: skip spaces, turn each of `+ - * / ( )` into `Token::Symbol`, and read each number, with or without decimals, into `Token::Number`
- For any other character, return `Err` with `unexpected character: X`, where X is that character

### Output
```
Ok([Number(12.0), Symbol('+'), Number(3.5)])
Err("unexpected character: $")
```

### Hint
In the inner loop: `if !d.is_ascii_digit() && d != '.' { break; }`. For the symbols, combine patterns with `|`, push a `Token::Symbol(c)`, and remember `chars.next()`, or the loop never moves on.

## parser | Step 2: Get the order right
In `2 + 3 * 4` the multiplication comes first. A neat way to do this is one method per level of priority:

- `expression` handles `+` and `-`, and asks `term` for each part
- `term` handles `*` and `/`, and asks `factor` for each part
- `factor` handles a single number, or an `expression` in parentheses

Because `term` finishes before `expression` carries on, the order comes out right without any extra rules. This is called **recursive descent**, and many real compilers work this way.

`expression` is written for you. The other two follow the same idea. Its loop uses one new piece of syntax: `op @ ('+' | '-')` matches either symbol, and keeps the one it found in `op`. If you call `self.next()`, you take a token. `self.peek()` only looks at it.

### Task
- Complete `term`, which handles `*` and `/` in the same way that `expression` handles `+` and `-`
- Complete `factor`: a number gives its value, and `(` reads an `expression` and then expects a `)`. If the `)` is missing, return an `Err`
- For anything else, `factor` returns `Err` with `expected a number`

### Output
```
Ok(11.0)
```

### Hint
For `term`, copy `expression` and change two things: the symbols, and `self.term()` to `self.factor()`. In `factor`, match `Some(Symbol('('))`, call `self.expression()?`, then check that `self.next()` is `Some(Symbol(')'))`.

## finished-calculator | Step 3: Put it together
All the pieces are here. What remains is the part people notice: sensible behaviour when something goes wrong.

Three cases still need attention:

- **Division by zero.** With decimals, Rust gives infinity (`inf`) and no error, so you have to check for it
- **Leftover tokens.** `2 3` parses the `2` and silently ignores the rest
- **Negative numbers.** `-5 + 2` should work, and so should `2 * -3`

A minus sign in front of a factor simply means "the next factor, negated". A function that calls itself handles that in one line.

### Task
- In `term`, return `Err` with `division by zero` when the right side is 0
- In `factor`, handle a leading `-`
- In `calculate`, return `Err` with `unexpected input` if any tokens are left over

### Output
```
2 + 3 * (4 - 1) = 11
-5 + 2 = -3
1 / 0: division by zero
2 3: unexpected input
2 + cat: unexpected character: c
```

### Hint
The minus is one arm: `Some(Symbol('-')) => Ok(-self.factor()?)`. After `expression()` returns in `calculate`, `parser.peek().is_some()` means there is input left.

## Recap
You've built a small language, and used nearly every idea so far to do it. You can now write real programs in Rust, so this is a good place to stop and make something of your own. The next part, Rust in depth, is there when you want to know what happens underneath.

To keep going with the calculator, try one of these in the playground:

- Add `^` for powers. It needs its own level between `term` and `factor`
- Add variables, so that `x = 4` followed by `x * 2` gives 8. A `HashMap` can store them
- Replace the `String` errors with an enum of your own
- Install Rust from [rustup.rs](https://rustup.rs), run `cargo new calculator`, and turn it into a real program
