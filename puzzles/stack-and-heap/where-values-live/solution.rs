fn on_stack<T>(value: &T) -> usize {
    size_of_val(value)
}

fn on_heap(text: &String) -> usize {
    text.capacity()
}

fn main() {
    let short = String::from("hello");
    let long = String::from("hello world");
    println!("stack: {}, heap: {}", on_stack(&short), on_heap(&short));
    println!("stack: {}, heap: {}", on_stack(&long), on_heap(&long));
    println!("stack: {}", on_stack(&7_u32));
}
