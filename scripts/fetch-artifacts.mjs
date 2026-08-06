#!/usr/bin/env node
// Capture the four clone inputs from a URL alone: the rendered DOM, every
// stylesheet, a full-page screenshot, and the URL itself.
//
// Uses a real browser, so JS-rendered pages produce the DOM you actually see
// rather than the shell the server returns.
//
//   node scripts/fetch-artifacts.mjs https://stripe.com/pricing
//   → targets/stripe/pricing/artifacts/{url.txt,page.html,screenshot.png,css/*}
//
// Bring your own screenshot — a nicer capture, a state the crawler can't reach —
// and it is copied in verbatim instead of being taken:
//
//   node scripts/fetch-artifacts.mjs <url> --screenshot ~/Downloads/page.png

import { writeFile, mkdir, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const url = args[0];
if (!url || !/^https?:\/\//.test(url)) {
  console.error('usage: fetch-artifacts.mjs <url> [--screenshot <path>] [--out <dir>] [--width 1440]');
  process.exit(1);
}

const suppliedShot = args.includes('--screenshot') ? args[args.indexOf('--screenshot') + 1] : null;
if (suppliedShot && !existsSync(suppliedShot)) {
  console.error(`screenshot not found: ${suppliedShot}`);
  process.exit(1);
}

const width = Number(args.includes('--width') ? args[args.indexOf('--width') + 1] : 1440);

/** targets/<site>/[<page>/] — same derivation the skill uses. */
function targetDir(rawUrl) {
  const u = new URL(rawUrl);
  const host = u.hostname.replace(/^www\./, '');
  const site = host.split('.').slice(0, -1).pop() || host;
  const page = u.pathname.split('/').filter(Boolean).join('-');
  return path.join('targets', site, page || '');
}

const outDir = args.includes('--out')
  ? args[args.indexOf('--out') + 1]
  : path.join(targetDir(url), 'artifacts');

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error('playwright is not installed. Run: npm install');
  process.exit(1);
}

await mkdir(path.join(outDir, 'css'), { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width, height: 1080 } });
const page = await context.newPage();

// Every stylesheet the page actually loads, captured as it arrives — this
// catches @import chains and JS-injected <link>s that scraping HTML misses.
const sheets = new Map();
page.on('response', async (res) => {
  const type = res.headers()['content-type'] ?? '';
  if (!type.includes('text/css')) return;
  try {
    sheets.set(res.url(), await res.text());
  } catch { /* body already consumed or navigation raced it */ }
});

await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });

// Walk the page so lazy-loaded images and scroll-triggered sections render.
const height = await page.evaluate(() => document.body.scrollHeight);
for (let y = 0; y < height; y += 800) {
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await page.waitForTimeout(150);
}
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(500);
await page
  .waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 20000 })
  .catch(() => console.warn('  ! some images never finished loading'));

const html = await page.evaluate(() => document.documentElement.outerHTML);
const inline = await page.evaluate(() =>
  [...document.querySelectorAll('style')].map((s) => s.textContent ?? '')
);

const shotPath = path.join(outDir, 'screenshot.png');
if (suppliedShot) {
  await copyFile(suppliedShot, shotPath);
} else {
  await page.screenshot({ path: shotPath, fullPage: true });
}
await browser.close();

await writeFile(path.join(outDir, 'url.txt'), url + '\n');
await writeFile(path.join(outDir, 'page.html'), html);

const taken = new Set();
let n = 0;
for (const [href, body] of sheets) {
  let name = path.basename(new URL(href).pathname).replace(/[^\w.-]/g, '_') || `sheet-${n}.css`;
  if (!name.endsWith('.css')) name += '.css';
  while (taken.has(name)) name = `${n}-${name}`;
  taken.add(name);
  await writeFile(path.join(outDir, 'css', name), body);
  n++;
}
for (const [i, body] of inline.entries()) {
  if (!body.trim()) continue;
  await writeFile(path.join(outDir, 'css', `inline-${i}.css`), body);
  n++;
}

console.log(`✓ ${outDir}`);
console.log(`  page.html      ${(html.length / 1024).toFixed(0)} KB (rendered DOM)`);
console.log(`  css/           ${n} stylesheet(s)`);
console.log(
  suppliedShot
    ? `  screenshot.png copied from ${suppliedShot}`
    : `  screenshot.png full page @ ${width}px`
);
if (!n) console.log('  ! no stylesheets captured — the page may style itself inline only');
