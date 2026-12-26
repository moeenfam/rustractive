struct Thermostat {
    celsius: f64,
}

impl Thermostat {
    // Keeps the temperature between 5 and 30
    fn new(celsius: f64) -> Self {
        Self { celsius: celsius.clamp(5.0, 30.0) }
    }

}
