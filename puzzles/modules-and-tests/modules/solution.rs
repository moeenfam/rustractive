mod climate {
    pub struct Thermostat {
        celsius: f64,
    }

    impl Thermostat {
        // Keeps the temperature between 5 and 30
        pub fn new(celsius: f64) -> Self {
            Self { celsius: celsius.clamp(5.0, 30.0) }
        }

        pub fn celsius(&self) -> f64 {
            self.celsius
        }
    }
}

use climate::Thermostat;

fn main() {
    let t = Thermostat::new(99.0);
    println!("{}", t.celsius());
}
