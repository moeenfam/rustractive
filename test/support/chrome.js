// Drives a real Chrome over its DevTools connection, with nothing to install.
// Every request a page makes is caught here: the site itself is served from disk, the Playground
// is answered by a function, and anything else is blocked and reported.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { execute } from './playground.js';
import { root } from './course.js';
import { COUNTER, HOST, counterUrl } from '../../src/counter.js';

const CHROME = [
  process.env.CHROME,
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find((f) => f && existsSync(f));

export const SITE = 'https://learner.example/rustractive/';
export const LIVE = `https://${HOST}/rustractive/`;
const FILE = new URL(`file://${path.join(root, 'index.html')}`).href;
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

export async function launch() {
  if (!CHROME) throw new Error('Chrome was not found. Set CHROME to its path.');
  const profile = mkdtempSync(path.join(tmpdir(), 'rustractive-chrome-'));
  const child = spawn(CHROME, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
    '--disable-background-networking', '--disable-component-update', '--disable-extensions', '--window-size=1280,900',
    ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const address = await new Promise((resolve, reject) => {
    let text = '';
    child.stderr.on('data', (d) => {
      text += d;
      const m = text.match(/DevTools listening on (ws:\S+)/);
      if (m) resolve(m[1]);
    });
    child.on('error', reject);
    child.on('exit', () => reject(new Error(`Chrome stopped:\n${text}`)));
  });
  const socket = new WebSocket(address);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });

  let lastId = 0;
  const pending = new Map();
  const listeners = new Map();
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (!m.id) return listeners.get(m.sessionId)?.(m.method, m.params);
    const { resolve, reject, method } = pending.get(m.id);
    pending.delete(m.id);
    if (m.error) reject(new Error(`${method}: ${m.error.message}`)); else resolve(m.result);
  };
  // Without this, a Chrome that crashed would leave the tests waiting for ever.
  const gone = () => new Error('Chrome stopped while it was being tested');
  socket.onclose = () => { for (const { reject } of pending.values()) reject(gone()); pending.clear(); };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    if (socket.readyState !== WebSocket.OPEN) { reject(gone()); return; }
    pending.set(++lastId, { resolve, reject, method });
    socket.send(JSON.stringify({ id: lastId, method, params, sessionId }));
  });

  const coverage = [];
  return {
    coverage,
    /** A new page with its own empty storage. `playground` answers code runs: (request) => { status, body } or null for no connection. */
    async open({ url = SITE, playground = execute, before = '', width = 1280, height = 900 } = {}) {
      const { browserContextId } = await send('Target.createBrowserContext');
      const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
      const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
      const tell = (method, params) => send(method, params, sessionId);
      const page = { problems: [], requests: [], visits: [], playground };

      async function route({ requestId, request, resourceType }) {
        const reply = (responseCode, type, body, headers = []) => tell('Fetch.fulfillRequest', {
          requestId, responseCode, body: Buffer.from(body).toString('base64'), responseHeaders: [{ name: 'Content-Type', value: type }, ...headers],
        });
        if ([SITE, LIVE].includes(request.url.split(/[?#]/)[0])) return reply(200, 'text/html; charset=utf-8', html);
        if ([`${SITE}favicon.svg`, `${LIVE}favicon.svg`].includes(request.url)) return reply(200, 'image/svg+xml', readFileSync(path.join(root, 'favicon.svg')));
        if ([FILE, new URL('favicon.svg', FILE).href].includes(request.url.split(/[?#]/)[0])) return tell('Fetch.continueRequest', { requestId });
        if (COUNTER && request.url.split('?')[0] === counterUrl(COUNTER)) {
          page.visits.push(request);
          if (page.stallCounter) return undefined;
          if (page.blockCounter) return tell('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' });
          return reply(200, 'image/gif', Buffer.from('R0lGODlhAQABAAAAACwAAAAAAQABAAA=', 'base64'));
        }
        if (request.url === 'https://play.rust-lang.org/execute') {
          const cors = [{ name: 'Access-Control-Allow-Origin', value: '*' }, { name: 'Access-Control-Allow-Headers', value: 'content-type' }];
          if (request.method === 'OPTIONS') return reply(200, 'text/plain', '', cors);
          const body = JSON.parse(request.postData);
          page.requests.push(body);
          const answer = await page.playground(body);
          if (!answer) return tell('Fetch.failRequest', { requestId, errorReason: 'InternetDisconnected' });
          return reply(answer.status, 'application/json', typeof answer.body === 'string' ? answer.body : JSON.stringify(answer.body), cors);
        }
        page.problems.push(`Unexpected ${resourceType} request: ${request.url}`);
        return tell('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' });
      }
      listeners.set(sessionId, (method, p) => {
        if (method === 'Fetch.requestPaused') route(p).catch((e) => page.problems.push(String(e)));
        if (method === 'Page.fileChooserOpened') tell('DOM.setFileInputFiles', { files: [page.file], backendNodeId: p.backendNodeId }).catch((e) => page.problems.push(String(e)));
        if (method === 'Runtime.exceptionThrown') page.problems.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text);
        if (method === 'Log.entryAdded' && p.entry.level === 'error' && !page.expectNetworkErrors) page.problems.push(p.entry.text);
      });

      Object.assign(page, {
        /** Run a function in the page and get its result. */
        async evaluate(fn, ...args) {
          const { result, exceptionDetails } = await tell('Runtime.evaluate', {
            expression: `(${fn})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true, userGesture: true,
          });
          if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
          return result.value;
        },
        /** Wait until the function gives something true, and return it. */
        async until(fn, ...args) {
          const end = Date.now() + 60_000;
          for (;;) {
            const value = await page.evaluate(fn, ...args);
            if (value) return value;
            if (Date.now() > end) throw new Error(`Waited too long for ${fn}`);
            await sleep(25);
          }
        },
        text: (selector) => page.evaluate((s) => document.querySelector(s)?.innerText ?? null, selector),
        code: () => page.evaluate(() => document.getElementById('code').value),
        /** A real mouse click in the middle of the element, which must be visible and not covered. */
        async click(selector) {
          const at = await page.until((s) => {
            const el = document.querySelector(s);
            if (!el) return null;
            el.scrollIntoView({ block: 'nearest' });
            const r = el.getClientRects()[0];
            if (!r) return null;
            const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
            const top = document.elementFromPoint(x, y);
            return top && (el.contains(top) || top.contains(el)) ? { x, y } : null;
          }, selector);
          for (const type of ['mousePressed', 'mouseReleased']) await tell('Input.dispatchMouseEvent', { type, ...at, button: 'left', clickCount: 1 });
        },
        /** Real key presses. `keys` are names such as Enter, or single characters. */
        async press(...keys) {
          for (const key of keys) {
            const parts = key.length > 1 ? key.split('+') : [key];
            const name = parts.pop() || '+';
            const modifiers = parts.reduce((n, m) => n | { Alt: 1, Control: 2, Meta: 4, Shift: 8 }[m], 0);
            const codes = { Enter: 13, Tab: 9, Escape: 27, Backspace: 8, ArrowLeft: 37 };
            const typed = modifiers & 6 ? undefined : name === 'Enter' ? '\r' : name.length === 1 ? name : undefined;
            const event = { key: name, modifiers, windowsVirtualKeyCode: codes[name] ?? 0, text: typed };
            await tell('Input.dispatchKeyEvent', { type: typed ? 'keyDown' : 'rawKeyDown', ...event });
            await tell('Input.dispatchKeyEvent', { type: 'keyUp', ...event, text: undefined });
          }
        },
        type: (text) => page.press(...[...text].map((c) => (c === '\n' ? 'Enter' : c))),
        /** Replace the code in the editor, as a paste would. */
        async write(code) {
          await page.evaluate(() => { const c = document.getElementById('code'); c.focus(); c.select(); });
          await tell('Input.insertText', { text: code });
        },
        /** Press Run or Check and wait for the answer. */
        async go(button) {
          await page.click(button);
          await page.until(() => !document.getElementById('run').hasAttribute('aria-disabled'));
        },
        /** Press a button that downloads a file. Returns the file's path. */
        async download(selector) {
          const downloadPath = mkdtempSync(path.join(profile, 'download-'));
          await send('Browser.setDownloadBehavior', { behavior: 'allow', browserContextId, downloadPath });
          await page.click(selector);
          for (const end = Date.now() + 10_000; Date.now() < end; await sleep(25)) {
            const [name] = readdirSync(downloadPath).filter((f) => f.endsWith('.json'));
            if (name) return path.join(downloadPath, name);
          }
          throw new Error('Nothing was downloaded');
        },
        /** Press a button that asks for a file, and choose this one. */
        async choose(selector, file) {
          page.file = file;
          await tell('Page.setInterceptFileChooserDialog', { enabled: true });
          await page.click(selector);
        },
        async visit(hash) {
          await page.evaluate((h) => { location.hash = h; }, hash);
          await page.until((h) => decodeURI(location.hash) === h && document.querySelector('h1'), hash);
          await page.evaluate(() => new Promise((r) => { setTimeout(r); }));
        },
        async collect() {
          const { result } = await tell('Profiler.takePreciseCoverage');
          for (const r of result) if (r.functions.some((f) => f.ranges[0].endOffset === script.length)) coverage.push(r.functions);
        },
        async reload(address = url) {
          await page.collect();
          await tell('Page.navigate', { url: 'about:blank' });
          await page.load(address);
        },
        async load(address) {
          await tell('Page.navigate', { url: address });
          await page.until(() => document.readyState === 'complete' && location.href !== 'about:blank' && document.querySelector('h1'));
        },
        resize: (w, h) => tell('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 }),
        async close() {
          await page.collect();
          listeners.delete(sessionId);
          await send('Target.disposeBrowserContext', { browserContextId });
          return page.problems;
        },
      });

      for (const domain of ['Page', 'Runtime', 'Log', 'Profiler']) await tell(`${domain}.enable`);
      await tell('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
      await tell('Profiler.startPreciseCoverage', { callCount: true, detailed: true });
      if (before) await tell('Page.addScriptToEvaluateOnNewDocument', { source: `(${before})()` });
      await page.resize(width, height);
      await page.load(url);
      return page;
    },
    crash: () => child.kill('SIGKILL'),
    async close() {
      socket.close();
      const ended = child.exitCode ?? child.signalCode ? null : new Promise((r) => { child.once('exit', r); });
      child.kill();
      await Promise.race([ended, sleep(5000)]);
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    },
  };
}
export { FILE, script };
