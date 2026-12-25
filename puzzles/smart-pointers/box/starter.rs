enum Tree {
    Leaf(i32),
    Node(Tree, Tree),
}

use Tree::{Leaf, Node};

fn sum(tree: &Tree) -> i32 {
    0
}

fn main() {
    let tree = Node(
        Box::new(Leaf(1)),
        Box::new(Node(Box::new(Leaf(2)), Box::new(Leaf(3)))),
    );
    println!("{}", sum(&tree));
}
