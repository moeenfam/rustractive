use std::fmt;

macro_rules! units {
    ( $name:ident => $unit:literal ) => {
        struct $name(f64);
    };
}

units!(Meter => "m", Kilogram => "kg");

fn main() {
    println!("{}", Meter(3.5));
    println!("{}", Kilogram(20.0));
}
