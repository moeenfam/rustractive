// Stands in for the Rust Playground: takes the same request, runs the real Rust compiler on this
// computer, and gives the same reply. test/puzzles/stand-in.test.js proves that the replies match.
// It has no sandbox, so only give it code from this repository.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import path from 'node:path';

const MAX_OUTPUT = 640 * 1024;
const RUN_MS = 5_000; // for the program itself, so a slow computer doesn't fail a slow compile
const TOTAL_MS = 90_000;

function cargo(dir, command) {
  return new Promise((resolve, reject) => {
    const child = spawn('cargo', [command, '--offline'], {
      cwd: dir, detached: true, stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, CARGO_TERM_COLOR: 'never', CARGO_INCREMENTAL: '0', CARGO_TARGET_DIR: path.join(dir, 'target'), RUST_BACKTRACE: '0' },
    });
    const out = { stdout: '', stderr: '' };
    let error = null;
    let running = null;
    const stop = (why) => { error ??= why; try { process.kill(-child.pid, 'SIGKILL'); } catch { /* already gone */ } };
    const total = setTimeout(() => stop('cargo itself took too long'), TOTAL_MS);
    for (const s of ['stdout', 'stderr']) {
      child[s].setEncoding('utf8');
      child[s].on('data', (d) => {
        out[s] += d;
        if (out[s].length > MAX_OUTPUT) stop(`Generated ${out[s].length} bytes of output, exiting`);
        if (!running && /^ +Running /m.test(out.stderr)) running = setTimeout(() => stop('The operation timed out: deadline has elapsed'), RUN_MS);
      });
    }
    child.on('error', reject);
    child.on('close', (code) => {
      clearTimeout(total);
      clearTimeout(running);
      resolve({ ...out, code, error });
    });
  });
}

const slots = Math.max(2, Math.floor(availableParallelism() / 2));
let active = 0;
const waiting = [];

/** Takes the body of a POST to /execute. Resolves to { status, body }. */
export async function execute(request) {
  if (active >= slots) await new Promise((r) => waiting.push(r));
  else active++;
  const dir = mkdtempSync(path.join(tmpdir(), 'rustractive-'));
  try {
    mkdirSync(path.join(dir, 'src'));
    writeFileSync(path.join(dir, 'Cargo.toml'), `[package]\nname = "playground"\nversion = "0.0.1"\nedition = "${request.edition}"\n`);
    writeFileSync(path.join(dir, 'src/main.rs'), request.code);
    const { stdout, stderr, code, error } = await cargo(dir, request.tests ? 'test' : 'run');
    if (error) return { status: 500, body: { error } };
    return { status: 200, body: { success: code === 0, exitDetail: `Exited with status ${code}`, stdout, stderr } };
  } finally {
    rmSync(dir, { recursive: true, force: true });
    const next = waiting.shift();
    if (next) next(); else active--;
  }
}

/** A `fetch` that only knows the Playground, for running the page's own code in Node. */
export async function fakeFetch(url, options) {
  if (url !== 'https://play.rust-lang.org/execute') throw new Error(`The tests must not contact ${url}`);
  const { status, body } = await execute(JSON.parse(options.body));
  return new Response(JSON.stringify(body), { status });
}
