// Runs code through the official Rust Playground. It only needs to return
// { stage, ok, diagnostics, stdout, stderr, note }, so another runner (such as a compiler inside the browser) can take its place later.
import { withTests } from './check.js';
import { assemble } from './files.js';

export const API = 'https://play.rust-lang.org/execute';

export const requestBody = (code, tests) => ({
  channel: 'stable', mode: 'debug', edition: '2024', crateType: 'bin', backtrace: false,
  tests: tests !== null, code: tests === null ? code : withTests(code, tests),
});

/** Cargo prints diagnostics as text, one block each. Turn them back into a list. */
export function parseCargo(stderr, userLines) {
  const started = stderr.match(/^ +Finished `.*\n(?: +Running .*\n?)?/m);
  const build = started ? stderr.slice(0, started.index) : stderr;
  const program = started ? stderr.slice(started.index + started[0].length) : '';
  const diagnostics = build.split(/^(?=(?:error|warning)(?:\[E\d{4}\])?: )/m).slice(1).flatMap((block) => {
    const [, level, code = null, message] = block.match(/^(error|warning)(?:\[(E\d{4})\])?: (.*)/);
    if (/^could not compile|^`playground` \(|^aborting due to/.test(message)) return [];
    const at = block.match(/^ *--> src\/main\.rs:(\d+):(\d+)/m);
    const line = at ? Number(at[1]) : null;
    return [{
      level, code, message,
      line: line && line <= userLines ? line : null,
      column: at ? Number(at[2]) : null,
      rendered: block.replace(/^(?:Some errors have detailed|For more information about).*$/gm, '').replaceAll('src/main.rs', 'main.rs').trimEnd(),
    }];
  });
  return { built: Boolean(started), diagnostics, program: program.replaceAll('src/main.rs', 'main.rs') };
}

export async function runRust(code, { tests = null } = {}) {
  const began = performance.now();
  const { flat, at, rename, relocate } = assemble(code, { tests: tests !== null });
  let res;
  try {
    res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(45_000),
      body: JSON.stringify(requestBody(flat, tests)),
    });
  } catch {
    throw new Error('Could not reach the Rust Playground, which runs the code for this course. Check your connection and try again. Your code is still here.');
  }
  if (res.status === 429) throw new Error('The Rust Playground is getting too many requests. Wait a minute, then try again.');
  const data = await res.json().catch(() => ({}));
  const base = { diagnostics: [], stdout: '', stderr: '', note: '' };
  const stopped = (note) => ({ ...base, stage: 'run', ok: false, note });
  // Waiting in the Playground's queue counts towards its time limit, so a timeout is not always the learner's fault.
  if (/timed out/i.test(data.error ?? '')) return stopped('Stopped: this took too long. Either your code has a loop that never ends, or the Rust Playground is busy. If you see no such loop, wait a minute and try again.');
  if (/bytes of output/i.test(data.error ?? '')) return stopped('Stopped: the program printed far too much. Look for a loop that never ends.');
  if (!res.ok || typeof data.stderr !== 'string') throw new Error('The Rust Playground could not run this just now. Try again in a moment.');

  const cargo = parseCargo(data.stderr, flat.split('\n').length);
  const { built } = cargo;
  const diagnostics = cargo.diagnostics.map((d) => ({ ...d, ...(d.line && at(d.line)), rendered: relocate(d.rendered) }));
  const elapsedMs = Math.round(performance.now() - began);
  if (!built) {
    if (!diagnostics.some((d) => d.level === 'error')) {
      diagnostics.push({ level: 'error', code: null, line: null, column: null, message: 'The code could not be built', rendered: data.stderr.trim() });
    }
    return { ...base, stage: 'compile', ok: false, diagnostics, elapsedMs };
  }
  return { ...base, stage: 'run', ok: data.success, diagnostics, stdout: data.stdout, stderr: rename(cargo.program), elapsedMs };
}

/**
 * Lets Check use the result of the Run just before it, to send the Playground fewer requests.
 * Only a run that worked is kept, and only for one use, so checking again always runs the code again.
 */
export function shareRuns(runner) {
  let last = null;
  return {
    async run(code) {
      last = null;
      const result = await runner(code);
      if (result.ok) last = { code, result };
      return result;
    },
    async forCheck(code, options) {
      if (options?.tests) return runner(code, options);
      const kept = last;
      last = null;
      return kept?.code === code ? kept.result : runner(code);
    },
  };
}
