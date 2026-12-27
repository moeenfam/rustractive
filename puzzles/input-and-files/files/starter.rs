use std::fs;
use std::io;
use std::path::Path;

fn add_note(path: &Path, note: &str) -> io::Result<()> {
    // Add the note to the file

    Ok(())
}

fn read_notes(path: &Path) -> io::Result<Vec<String>> {
    Ok(Vec::new()) // replace this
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
