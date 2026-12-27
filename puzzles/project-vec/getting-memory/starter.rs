use std::alloc::{self, Layout};

struct MyVec<T> {
    start: *mut T,
    length: usize,
    capacity: usize,
}

impl<T> MyVec<T> {
    fn with_capacity(capacity: usize) -> MyVec<T> {
        assert!(capacity > 0 && size_of::<T>() > 0);
        MyVec { start: std::ptr::null_mut(), length: 0, capacity: 0 } // replace this
    }

    fn push(&mut self, value: T) {
        assert!(self.length < self.capacity, "the list is full");
        // Write the value into the next free place

    }

    fn get(&self, index: usize) -> Option<&T> {
        if index < self.length {
            // SAFETY: there is a value at every position below the length
            Some(unsafe { &*self.start.add(index) })
        } else {
            None
        }
    }
}

fn main() {
    let mut list = MyVec::with_capacity(4);
    list.push(String::from("tea"));
    list.push(String::from("milk"));
    println!("{} of {} used", list.length, list.capacity);
    println!("{:?}", list.get(1));
    println!("{:?}", list.get(2));
}
