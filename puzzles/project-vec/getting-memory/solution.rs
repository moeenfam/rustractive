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

    fn push(&mut self, value: T) {
        assert!(self.length < self.capacity, "the list is full");
        // SAFETY: there is room for one more
        unsafe { self.start.add(self.length).write(value) };
        self.length += 1;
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
