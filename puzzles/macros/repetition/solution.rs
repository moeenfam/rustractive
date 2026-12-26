macro_rules! sum {
    ( $( $n:expr ),* ) => {
        0 $( + $n )*
    };
}

macro_rules! words {
    ( $( $word:expr ),* ) => {
        vec![ $( String::from($word) ),* ]
    };
}

fn main() {
    println!("{}", sum!(1, 2, 3, 4));
    println!("{:?}", words!("tea", "milk"));
    println!("{}", sum!());
}
