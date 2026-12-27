trait Sound {
    fn volume(&self) -> u32;
}

struct Dog(u32);
struct Radio;

impl Sound for Dog {
    fn volume(&self) -> u32 {
        self.0
    }
}

impl Sound for Radio {
    fn volume(&self) -> u32 {
        9
    }
}

fn loudest_of_one_kind<T: Sound>(items: &[T]) -> u32 {
    0 // replace this
}

fn loudest_of_all(items: &[Box<dyn Sound>]) -> u32 {
    0 // replace this
}

fn main() {
    println!("one kind: {}", loudest_of_one_kind(&[Dog(3), Dog(7), Dog(5)]));

    let mixed: Vec<Box<dyn Sound>> = vec![Box::new(Dog(4)), Box::new(Radio)];
    println!("mixed: {}", loudest_of_all(&mixed));

    println!("&Dog: {} bytes, &dyn Sound: {} bytes", size_of::<&Dog>(), size_of::<&dyn Sound>());
}
