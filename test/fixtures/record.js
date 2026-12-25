// Records what the real Rust Playground answers, so the tests never have to ask it.
// Run by hand (npm run record) if the Playground ever changes its replies. The pipeline never runs this.
import { writeFileSync } from 'node:fs';
import { API, requestBody } from '../../src/playground.js';

const TESTS = '#[test] fn doubles() { assert_eq!(double(2), 4); }\n#[test] fn is_even() { assert!(double(3) % 2 == 0); }';
export const CASES = {
  hello: ['fn main() {\n    println!("hi");\n}\n'],
  'two errors': ['fn main() {\n    let x: i32 = "a";\n    let unused = 1;\n    println!("{}", y);\n}\n'],
  'syntax error': ['fn main() {\n    println!("hi"\n}\n'],
  warning: ['fn main() {\n    let unused = 1;\n    println!("ok");\n}\n'],
  panic: ['fn main() {\n    println!("before");\n    let v: Vec<i32> = vec![];\n    println!("{}", v[0]);\n}\n'],
  'misleading stderr': ['fn main() {\n    eprintln!("error: fake\\n    Finished `x`");\n    println!("ok");\n}\n'],
  'endless loop': ['fn main() {\n    let mut x = 0u64;\n    loop { x = x.wrapping_add(1); }\n}\n'],
  'too much output': ['fn main() {\n    loop { println!("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"); }\n}\n'],
  'tests pass': ['fn double(n: i32) -> i32 { n * 2 }\nfn main() {}\n', TESTS],
  'tests fail': ['fn double(n: i32) -> i32 { n + 3 }\nfn main() {}\n', TESTS],
  'tests do not compile': ['fn main() {}\n', TESTS],
};

if (process.argv[1] === import.meta.filename) {
  const replies = {};
  for (const [name, [code, tests = null]] of Object.entries(CASES)) {
    const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(requestBody(code, tests)) });
    replies[name] = { status: res.status, body: await res.json() };
    console.log(name, res.status);
  }
  writeFileSync(new URL('./replies.json', import.meta.url), `${JSON.stringify(replies, null, 2)}\n`);
}
