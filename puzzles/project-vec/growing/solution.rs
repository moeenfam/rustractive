use std::alloc::{self, Layout};

struct MyVec<T> {
    start: *mut T,
    length: usize,
    capacity: usize,
}

impl<T> MyVec<T> {
    fn with_capacity(capacity: usize) -> MyVec<T> {
        assert!(capacity > 0 && size_of::<T>() > 0);
        let layout = Layout::array::<T>(capacity).unwrap();
        // SAFETY: the size isn't 0, because of the assert above
        let start = unsafe { alloc::alloc(layout) } as *mut T;
        if start.is_null() {
            alloc::handle_alloc_error(layout);
        }
        MyVec { start, length: 0, capacity }
    }

    fn grow(&mut self) {
        let old = Layout::array::<T>(self.capacity).unwrap();
        let capacity = self.capacity * 2;
        let new = Layout::array::<T>(capacity).unwrap();
        // SAFETY: the memory came from `alloc` with the old layout, and the new size isn't 0
        let start = unsafe { alloc::realloc(self.start as *mut u8, old, new.size()) } as *mut T;
        if start.is_null() {
            alloc::handle_alloc_error(new);
        }
        self.start = start;
        self.capacity = capacity;
    }

    fn push(&mut self, value: T) {
        if self.length == self.capacity {
            self.grow();
        }
        // SAFETY: there is room for one more
        unsafe { self.start.add(self.length).write(value) };
        self.length += 1;
    }

    fn as_slice(&self) -> &[T] {
        // SAFETY: there is a value at every position below the length
        unsafe { std::slice::from_raw_parts(self.start, self.length) }
    }
}

fn main() {
    let mut list = MyVec::with_capacity(2);
    for n in 1..=5 {
        list.push(n);
    }
    println!("{} of {} used", list.length, list.capacity);
    println!("{:?}", list.as_slice());
}
