# Concurrency
Do several things at once, with the compiler ruling out data races.

## threads | Threads
A **thread** runs code alongside the rest of your program. `join` waits for it to finish and gives you its result:

```rust
use std::thread;

let handle = thread::spawn(|| {
    2 + 2
});
let answer = handle.join().unwrap(); // 4
```

`join` returns a `Result`, because the thread may have panicked.

A thread can outlive the function that started it, so it can't borrow local variables. Give it ownership with `move`:

```rust
let data = vec![1, 2, 3];
let handle = thread::spawn(move || data.len());
```

### Task
- Complete `parallel_sums`: start one thread per list, let each add up its list, and return the sums in the original order

### Output
```
[6, 30, 0]
```

### Require
\bspawn\( => Starts threads
!spawn\((?:[^()]|\((?:[^()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*\))*\)(?:(?!\b(?:fn|for|while|loop|collect|into_iter|iter_mut|drain|pop)\b)[\s\S])*\.join\( => Starts every thread before waiting for one

### Hint
Push `thread::spawn(move || list.iter().sum::<i32>())` onto `handles`. Joining inside the first loop would make the threads run one after another.

## channels | Channels
Threads can talk by sending messages. A **channel** has a sender and a receiver:

```rust
use std::sync::mpsc;
use std::thread;

let (tx, rx) = mpsc::channel();
thread::spawn(move || {
    tx.send("done").unwrap();
});
println!("{}", rx.recv().unwrap());
```

`mpsc` stands for "multiple producers, single consumer". Clone `tx` to send from several threads.

Sending moves the value, so the sender can't touch it afterwards. You can also loop over `rx`. The loop ends when every sender has been dropped.

### Task
- Start one worker for each number in `1..=workers`, each sending its number times 10
- Collect the messages and return them sorted
- Drop the original sender with `drop(tx)`, or the loop will wait forever

### Output
```
[10, 20, 30, 40]
```

### Require
\bspawn\( => Starts threads
drop\(\s*tx\s*\) => Drops the original sender

### Hint
The thread needs `move`, so that it owns both its `tx` and `id`. After the loop, call `drop(tx);`.

## shared-state | Arc and Mutex
When threads need to change the same value, protect it with a **mutex**. Only one thread can hold the lock at a time:

```rust
use std::sync::{Arc, Mutex};

let count = Arc::new(Mutex::new(0));
let for_thread = Arc::clone(&count);
thread::spawn(move || {
    let mut n = for_thread.lock().unwrap();
    *n += 1;
}); // the lock is released when n goes out of scope
```

- `Mutex<T>` gives access to the value only through `lock()`, so you can't forget to lock it
- `Arc<T>` is like `Rc`, but its count is safe to use from several threads

If you try this with an `Rc`, it doesn't compile. Rust knows which types are safe to send between threads.

### Task
- Complete `count_up`, which starts `threads` threads that each add 1 to a shared counter `times` times
- Return the final count

### Output
```
8000
```

### Require
\bspawn\( => Starts threads
\.lock\(\) => Locks the counter

### Hint
Inside the thread: `for _ in 0..times { *counter.lock().unwrap() += 1; }`. Then join every handle before you read the total.

## Recap
- `thread::spawn` starts work alongside your program, and `join` waits for it
- Channels send values from one thread to another
- `Arc<Mutex<T>>` lets threads safely change the same value
- The compiler rejects code that could cause a data race

## Quiz
? Why does `thread::spawn` usually need `move`?
(x) The thread may outlive the variables it would borrow
( ) It makes the thread faster
( ) It copies the thread's result
= With `move` the thread owns its data, so nothing can disappear underneath it.
? When does `for message in rx` end?
( ) After the first message
(x) When all senders have been dropped
( ) After a timeout
= A sender that is still around might send more, so the receiver keeps waiting.
? How is a `Mutex` unlocked?
( ) By calling `unlock()`
( ) When the thread ends, and never before
(x) Automatically, when the lock guard goes out of scope
= `lock()` returns a guard, and dropping the guard releases the lock.
