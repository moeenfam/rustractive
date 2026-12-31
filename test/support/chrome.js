// Chrome with the built course, in which the stand-in answers for the Rust Playground.
import { launch as start } from 'active-course-maker/testing';
import { settings, root } from './course.js';
import { execute } from './playground.js';

export async function launch() {
  const chrome = await start({ root, settings, api: 'https://play.rust-lang.org/execute' });
  return { ...chrome, open: (options) => chrome.open({ answer: execute, ...options }) };
}
