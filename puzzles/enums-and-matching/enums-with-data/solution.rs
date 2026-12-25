enum Shape {
    Circle(f64),
    Square(f64),
    Rectangle { width: f64, height: f64 },
}

fn area(shape: &Shape) -> f64 {
    match shape {
        Shape::Circle(radius) => std::f64::consts::PI * radius * radius,
        Shape::Square(side) => side * side,
        Shape::Rectangle { width, height } => width * height,
    }
}

fn main() {
    let shapes = [
        Shape::Circle(1.0),
        Shape::Square(3.0),
        Shape::Rectangle { width: 2.0, height: 4.5 },
    ];
    for shape in &shapes {
        println!("{:.2}", area(shape));
    }
}
