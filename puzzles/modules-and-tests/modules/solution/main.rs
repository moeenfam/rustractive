mod climate;

use climate::Thermostat;

fn main() {
    let t = Thermostat::new(99.0);
    println!("{}", t.celsius());
}
