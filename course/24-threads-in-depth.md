# Threads in depth
How Rust knows what is safe to share, how threads can borrow, and how to share a number without a lock.

## send-and-sync | Send and Sync
If you use an `Rc` in a second thread, the program doesn't compile. How does Rust know? Two traits describe it, and the compiler works them out for every type:

- **`Send`**: a value may move to another thread
- **`Sync`**: several threads may look at it at the same time, through `&`

They have no methods. They are only a mark that says "this is safe".

```text
                    Send    Sync
i32, String          ✓       ✓
Rc<T>                ✗       ✗      its count isn't protected
Arc<T>               ✓       ✓      if T is both
RefCell<T>           ✓       ✗      if T is Send
Mutex<T>             ✓       ✓      if T is Send
```

A struct is `Send` if all its fields are, and the same goes for `Sync`. So one `Rc` deep inside is enough to stop you.

When you write a function that starts a thread, you have to promise the same things in the signature:

```rust
fn start<F>(work: F)
where
    F: FnOnce() + Send + 'static,
```

`Send` because the closure moves to the thread, and `'static` because the thread may live longer than the caller. So `work` can't borrow a local variable.

### Task
- Run it, and read what the compiler asks for
- Add the bounds that `in_background` needs. The result `T` also has to come back from the thread

### Output
```
45
done: tea
```

### Hint
The compiler names them one by one. `F` needs `Send + 'static` as well as `FnOnce() -> T`, and `T` needs `Send + 'static` too.

## scoped-threads | Threads that may borrow
`thread::spawn` can't borrow local variables, because the thread might outlive them. With `thread::scope` it can. All threads in the scope have to finish before the scope ends, so nothing they borrow can disappear:

```rust
use std::thread;

let names = vec!["Ada", "Alan"];

thread::scope(|s| {
    s.spawn(|| println!("{}", names[0]));
    s.spawn(|| println!("{}", names[1]));
}); // waits for both

println!("{}", names.len()); // still ours, without a clone or an Arc
```

```text
main    ──┬─ scope ──────────────┬──►  goes on
          ├─ thread 1 ────────►  │
          └─ thread 2 ──►        │ waits for the slowest
```

`s.spawn` returns a handle, and `join` gives you the result, as before. The normal borrowing rules apply too: many threads may read a value, or one may change it. With `split_at_mut`, two threads can each change their own half of a list.

Starting a thread takes time as well, around 10 to 50 microseconds. For a small list, one thread is faster. For large ones, look at the crate `rayon`, which divides the work for you.

### Task
- Complete `count_word`, which counts in two threads, each with half of the list
- Use `thread::scope`, and don't copy the list. Start both threads before you wait for one. `count` is there to use

### Output
```
3
```

### Require
\bscope\( => Uses `thread::scope`
(\.spawn\([\s\S]*){2}|\b(for|map)\b[\s\S]*\.spawn\( => Starts two threads
!\.join\([\s\S]*\.spawn\(|spawn\((?:[^()]|\((?:[^()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*\))*\)\s*\.join\( => Starts both threads before waiting for one
!clone|to_vec|Arc => Doesn't copy or wrap the list

### Hint
Split first: `let (left, right) = words.split_at(words.len() / 2);`. The scope returns what its closure returns, so end with `a.join().unwrap() + b.join().unwrap()`.

## atomics | Atomics, or a Mutex?
Adding 1 looks like one step, but it's three: read, add, write back. If two threads do that at the same time, one addition can get lost:

```text
thread 1    read 5             write 6
thread 2           read 5               write 6      should be 7
```

A `Mutex` prevents that by letting in one thread at a time. For a single number there is something lighter. An **atomic** does all three as one step that nothing can come between:

```rust
use std::sync::atomic::{AtomicU32, Ordering};

let visits = AtomicU32::new(0);
visits.fetch_add(1, Ordering::Relaxed);
println!("{}", visits.load(Ordering::Relaxed));
```

`fetch_add` needs only `&self`, so threads can share the counter without `mut`.

`Ordering` says how strictly other memory must keep in step with it. For a counter on its own, `Relaxed` is right. If one thread has to see what another wrote before it, you need a stronger one. When in doubt, use a `Mutex`.

Which one should you use?

- **One whole number or `bool`:** an atomic
- **Several values that belong together:** a `Mutex`, so nobody sees them half changed
- **Read often and rarely changed:** an `RwLock`, which lets many readers in at once
- **Threads that hand over work:** a channel

### Task
- Complete `count_even`: start one thread for each list, and let all of them add to one shared atomic counter
- Return the total number of even numbers

### Output
```
5
```

### Require
fetch_add\( => Adds with `fetch_add`
\.spawn\( => Starts threads
!spawn\((?:[^()]|\((?:[^()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*\))*\)(?:(?!\b(?:fn|for|while|loop|collect|into_iter|iter_mut|drain|pop)\b)[\s\S])*\.join\( => Starts every thread before waiting for one
!Mutex => Doesn't use a `Mutex`

### Hint
Make `let total = AtomicU32::new(0);` before the scope. In `thread::scope`, loop over the lists and spawn a thread for each. The thread needs its own `list`, but should only borrow `total`. So write `let total = &total;` in the loop, then `s.spawn(move || ...)`, which moves the reference. After the scope, return `total.into_inner()`.

## Recap
- `Send` means a value may move to another thread, and `Sync` means threads may share it
- `thread::scope` lets threads borrow, because it waits for them
- An atomic changes one number in a single step, without a lock
- Values that belong together need a `Mutex`

## Quiz
? A struct has a field of type `Rc<String>`. Can you move it to another thread?
( ) Yes, if you use `move`
( ) Yes, if you clone it first
(x) No, because one field that isn't `Send` is enough
= Use an `Arc<String>` instead. Its count is safe to change from several threads.
? Why may threads in `thread::scope` borrow local variables?
(x) The scope waits for them, so the variables are still there
( ) The variables are cloned for each thread
( ) They run in the same thread
= A normal `spawn` can't promise that, so it asks for `'static`.
? You keep a sum and a count that must always match. What protects them?
( ) Two atomics
(x) One `Mutex` around both
( ) Nothing, if you are quick
= With two atomics, another thread could look between the two changes.
