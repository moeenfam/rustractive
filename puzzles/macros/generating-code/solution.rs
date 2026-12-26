use std::fmt;

macro_rules! units {
    ( $( $name:ident => $unit:literal ),* ) => {
        $(
            struct $name(f64);

            impl fmt::Display for $name {
                fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
                    write!(f, "{} {}", self.0, $unit)
                }
            }
        )*
    };
}

units!(Meter => "m", Kilogram => "kg");

fn main() {
    println!("{}", Meter(3.5));
    println!("{}", Kilogram(20.0));
}
