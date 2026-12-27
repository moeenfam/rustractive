enum Tree {
    Leaf(i32),
    Node(Box<Tree>, Box<Tree>),
}

// So we can write `Leaf` instead of `Tree::Leaf`
use Tree::{Leaf, Node};

fn sum(tree: &Tree) -> i32 {
    match tree {
        Leaf(value) => *value,
        Node(left, right) => sum(left) + sum(right),
    }
}

fn main() {
    let tree = Node(
        Box::new(Leaf(1)),
        Box::new(Node(Box::new(Leaf(2)), Box::new(Leaf(3)))),
    );
    println!("{}", sum(&tree));
}
