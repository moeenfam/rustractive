#[derive(Clone, Copy)]
struct Point {
    x: i32,
    y: i32,
}

fn same_place(a: *const u8, b: &str) -> bool {
    a == b.as_ptr()
}

fn main() {
    let tea = String::from("tea");
    let before = tea.as_ptr(); // where the text is now

    let moved = tea;
    println!("after a move: {}", same_place(before, &moved));

    let cloned = moved.clone();
    println!("after a clone: {}", same_place(before, &cloned));

    let start = Point { x: 1, y: 0 };
    let mut end = start;
    end.x += 4 + end.y;
    println!("from {} to {}", start.x, end.x);
}
