pub fn drain(charge: u32) -> u32 {
    if charge < 5 { 0 } else { charge - 5 }
}
