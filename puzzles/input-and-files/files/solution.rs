use std::fs::{self, OpenOptions};
use std::io::{self, Write};
use std::path::Path;

fn add_note(path: &Path, note: &str) -> io::Result<()> {
    let mut file = OpenOptions::new().create(true).append(true).open(path)?;
    writeln!(file, "{note}")?;
    Ok(())
}

fn read_notes(path: &Path) -> io::Result<Vec<String>> {
    let text = fs::read_to_string(path)?;
    Ok(text.lines().map(String::from).collect())
}

fn main() -> io::Result<()> {
    // A folder for files that don't have to last
    let path = std::env::temp_dir().join(format!("notes-{}.txt", std::process::id()));
    add_note(&path, "Buy milk")?;
    add_note(&path, "Call Ada")?;
    println!("{:?}", read_notes(&path)?);

    let _ = fs::remove_file(&path);
    match read_notes(&path) {
        Ok(notes) => println!("{notes:?}"),
        Err(_) => println!("No notes yet"),
    }
    Ok(())
}
