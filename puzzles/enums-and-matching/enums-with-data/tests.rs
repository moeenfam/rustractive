#[test] fn square_area() { assert_eq!(area(&Shape::Square(5.0)), 25.0); }
#[test] fn rectangle_area() { assert_eq!(area(&Shape::Rectangle { width: 3.0, height: 4.0 }), 12.0); }
#[test] fn circle_area() { assert_eq!((area(&Shape::Circle(2.0)) * 100.0).round() / 100.0, 12.57); }
