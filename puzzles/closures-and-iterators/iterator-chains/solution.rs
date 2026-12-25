struct Student {
    name: String,
    score: u32,
}

fn passing_names(students: &[Student]) -> Vec<String> {
    students
        .iter()
        .filter(|s| s.score >= 50)
        .map(|s| s.name.to_uppercase())
        .collect()
}

fn main() {
    let students = vec![
        Student { name: String::from("Ada"), score: 91 },
        Student { name: String::from("Bo"), score: 42 },
        Student { name: String::from("Cy"), score: 50 },
    ];
    println!("{:?}", passing_names(&students));
}
