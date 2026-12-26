fn on_stack<T>(value: &T) -> usize {
    0
}

fn on_heap(text: &String) -> usize {
    0
}

fn main() {
    let short = String::from("hello");
    let long = String::from("hello world");
    println!("stack: {}, heap: {}", on_stack(&short), on_heap(&short));
    println!("stack: {}, heap: {}", on_stack(&long), on_heap(&long));
    println!("stack: {}", on_stack(&7_u32));
}
