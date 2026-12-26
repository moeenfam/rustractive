use std::alloc::{self, Layout};
use std::ops::Deref;

struct MyVec<T> {
    start: *mut T,
    length: usize,
    capacity: usize,
}

impl<T> Deref for MyVec<T> {
    type Target = [T];
    fn deref(&self) -> &[T] {
        // SAFETY: there is a value at every position below the length
        unsafe { std::slice::from_raw_parts(self.start, self.length) }
    }
}

impl<T> MyVec<T> {
    fn new() -> MyVec<T> {
        assert!(size_of::<T>() > 0);
        let layout = Layout::array::<T>(4).unwrap();
        // SAFETY: the size isn't 0, because of the assert above
        let start = unsafe { alloc::alloc(layout) } as *mut T;
        if start.is_null() {
            alloc::handle_alloc_error(layout);
        }
        MyVec { start, length: 0, capacity: 4 }
    }

    fn grow(&mut self) {
        let old = Layout::array::<T>(self.capacity).unwrap();
        let new = Layout::array::<T>(self.capacity * 2).unwrap();
        // SAFETY: the memory came from `alloc` with the old layout, and the new size isn't 0
        let start = unsafe { alloc::realloc(self.start as *mut u8, old, new.size()) } as *mut T;
        if start.is_null() {
            alloc::handle_alloc_error(new);
        }
        self.start = start;
        self.capacity *= 2;
    }

    fn push(&mut self, value: T) {
        if self.length == self.capacity {
            self.grow();
        }
        // SAFETY: there is room for one more
        unsafe { self.start.add(self.length).write(value) };
        self.length += 1;
    }
}

impl<T> MyVec<T> {
    fn pop(&mut self) -> Option<T> {
        if self.length == 0 {
            return None;
        }
        self.length -= 1;
        // SAFETY: there is a value here, and the list no longer counts it
        Some(unsafe { self.start.add(self.length).read() })
    }
}

impl<T> Drop for MyVec<T> {
    fn drop(&mut self) {
        while self.pop().is_some() {}
        let layout = Layout::array::<T>(self.capacity).unwrap();
        // SAFETY: the memory came from `alloc` or `realloc` with this layout
        unsafe { alloc::dealloc(self.start as *mut u8, layout) };
    }
}

struct Item(&'static str);

impl Drop for Item {
    fn drop(&mut self) {
        println!("dropping {}", self.0);
    }
}

fn main() {
    let mut names = MyVec::new();
    for name in ["tea", "milk", "sugar"] {
        names.push(name);
    }
    println!("{:?}", names.pop());
    println!("{} left, the first is {}", names.len(), names[0]);

    let mut items = MyVec::new();
    items.push(Item("tea"));
    items.push(Item("milk"));
}
