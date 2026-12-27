use std::cell::RefCell;
use std::rc::Rc;

// `Cart` is now a short name for this long type
type Cart = Rc<RefCell<Vec<String>>>;

struct Device {
    cart: Cart,
}

impl Device {
    // &self, not &mut self
    fn add(&self, item: &str) {
        self.cart.borrow_mut().push(item.to_string());
    }
}

fn main() {
    let cart: Cart = Rc::new(RefCell::new(Vec::new()));
    let phone = Device { cart: Rc::clone(&cart) };
    let laptop = Device { cart: Rc::clone(&cart) };

    phone.add("socks");
    laptop.add("lamp");
    println!("{:?}", cart.borrow());
}
