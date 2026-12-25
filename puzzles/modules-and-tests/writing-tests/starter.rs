fn is_leap_year(year: u32) -> bool {
    year % 4 == 0
}

fn main() {
    println!("1900: {}", is_leap_year(1900));
    println!("2024: {}", is_leap_year(2024));
}

#[cfg(test)]
mod tests {
    use super::*;

    // Write your tests here

}
