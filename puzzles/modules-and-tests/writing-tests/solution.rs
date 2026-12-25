fn is_leap_year(year: u32) -> bool {
    year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)
}

fn main() {
    println!("1900: {}", is_leap_year(1900));
    println!("2024: {}", is_leap_year(2024));
}

#[cfg(test)]
mod tests {
    use super::*;

    // Write your tests here
    #[test]
    fn centuries_are_not_leap_years() {
        assert!(!is_leap_year(1900));
    }

    #[test]
    fn every_fourth_century_is() {
        assert!(is_leap_year(2000));
    }
}
