use std::thread;

fn in_background<F, T>(work: F) -> T
where
    F: FnOnce() -> T + Send + 'static,
    T: Send + 'static,
{
    thread::spawn(work).join().unwrap()
}

fn main() {
    println!("{}", in_background(|| (1..10).sum::<i32>()));

    let drink = String::from("tea");
    println!("{}", in_background(move || format!("done: {drink}")));
}
