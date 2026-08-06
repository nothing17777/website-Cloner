#!/usr/bin/env node
// Convert a static clone (build/index.html + build/styles.css) into a
// self-contained Next.js App Router app: every remote asset is downloaded into
// public/assets/ and every reference rewritten, so the output has zero runtime
// dependency on the target's servers.
//
//   node scripts/to-nextjs.mjs targets/apple/iphone/build [--out targets/apple/iphone/next]

import { readFile, writeFile, mkdir, rm, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const buildDir = args[0];
if (!buildDir) {
  console.error('usage: to-nextjs.mjs <build-dir> [--out <dir>]');
  process.exit(1);
}
const outDir = args.includes('--out')
  ? args[args.indexOf('--out') + 1]
  : path.join(path.dirname(buildDir), 'next');

const html = await readFile(path.join(buildDir, 'index.html'), 'utf8');
let css = await readFile(path.join(buildDir, 'styles.css'), 'utf8');

/* ---------------------------------------------------------------- assets -- */

const REMOTE = /https?:\/\/[^\s"')]+\.(?:jpg|jpeg|png|webp|avif|gif|svg|ico|mp4|webm|woff2?|ttf|otf)/gi;

function collectRemote(...sources) {
  const urls = new Set();
  for (const s of sources) for (const m of s.matchAll(REMOTE)) urls.add(m[0]);
  return [...urls];
}

function localName(url, taken) {
  let base = path.basename(new URL(url).pathname).replace(/[^\w.-]/g, '_');
  if (!taken.has(base)) return base;
  const ext = path.extname(base);
  let i = 2;
  while (taken.has(`${path.basename(base, ext)}-${i}${ext}`)) i++;
  return `${path.basename(base, ext)}-${i}${ext}`;
}

async function download(urls, dest) {
  await mkdir(dest, { recursive: true });
  const taken = new Set();
  const map = new Map();
  let ok = 0;
  const failures = [];
  await Promise.all(
    urls.map(async (url) => {
      const name = localName(url, taken);
      taken.add(name);
      map.set(url, `/assets/${name}`);
      const file = path.join(dest, name);
      if (existsSync(file)) { ok++; return; }
      try {
        const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        await writeFile(file, Buffer.from(await res.arrayBuffer()));
        ok++;
      } catch (e) {
        failures.push(`${url} — ${e.message}`);
      }
    })
  );
  return { map, ok, failures };
}

/* ------------------------------------------------------------ jsx transform */

const VOID = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
const RENAME = {
  class: 'className', for: 'htmlFor', srcset: 'srcSet', tabindex: 'tabIndex',
  colspan: 'colSpan', rowspan: 'rowSpan', maxlength: 'maxLength', minlength: 'minLength',
  readonly: 'readOnly', autocomplete: 'autoComplete', autofocus: 'autoFocus',
  novalidate: 'noValidate', enctype: 'encType', usemap: 'useMap',
  crossorigin: 'crossOrigin', datetime: 'dateTime', contenteditable: 'contentEditable',
  spellcheck: 'spellCheck', autoplay: 'autoPlay', playsinline: 'playsInline',
};

const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

function jsxAttrName(name) {
  const lower = name.toLowerCase();
  if (RENAME[lower]) return RENAME[lower];
  if (lower.startsWith('data-') || lower.startsWith('aria-')) return lower;
  if (name.includes('-')) return camel(name);
  return name;
}

function styleToObject(value) {
  const props = value
    .split(';')
    .map((d) => d.trim())
    .filter(Boolean)
    .map((d) => {
      const i = d.indexOf(':');
      const key = d.slice(0, i).trim();
      const val = d.slice(i + 1).trim();
      const jsKey = key.startsWith('--') ? `'${key}'` : camel(key);
      return `${jsKey}: '${val.replace(/'/g, "\\'")}'`;
    });
  return `{ ${props.join(', ')} }`;
}

function toJsx(fragment) {
  let out = fragment;

  // strip HTML comments and <script> blocks (ported by hand as client components)
  const scripts = [...out.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)].map((m) => m[0]);
  out = out.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  out = out.replace(/<!--[\s\S]*?-->/g, '');

  // stray braces in text would be read as JSX expressions — escape before any
  // JSX braces of our own exist
  out = out
    .split(/(<[^>]*>)/)
    .map((part, i) =>
      i % 2 === 1 ? part : part.replace(/\{/g, "{'{'}").replace(/\}/g, "{'}'}")
    )
    .join('');

  // rewrite every opening tag: attribute names, style objects, void self-closing
  out = out.replace(/<([a-zA-Z][\w-]*)((?:\s+[^\s=/>]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*(\/?)>/g,
    (_all, tag, attrs, selfClose) => {
      const rewritten = attrs.replace(
        /(\s+)([^\s=/>]+)(\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g,
        (_m, ws, name, hasVal, dq, sq, bare) => {
          const value = dq ?? sq ?? bare;
          if (name.toLowerCase() === 'style' && hasVal) return `${ws}style={${styleToObject(value)}}`;
          const jsxName = jsxAttrName(name);
          if (!hasVal) return `${ws}${jsxName}`;
          return `${ws}${jsxName}="${String(value).replace(/"/g, '&quot;')}"`;
        }
      );
      const close = VOID.has(tag.toLowerCase()) || selfClose ? ' />' : '>';
      return `<${tag}${rewritten}${close}`;
    }
  );

  return { jsx: out.trim(), scripts };
}

/* ------------------------------------------------- split body into sections */

function topLevelElements(body) {
  const els = [];
  const tagRe = /<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g;
  let depth = 0, start = 0, current = null, m;
  while ((m = tagRe.exec(body))) {
    const [full, slash, tag, attrs] = m;
    if (VOID.has(tag.toLowerCase()) || attrs.trim().endsWith('/')) continue;
    if (tag.toLowerCase() === 'script') { if (!slash) { depth++; if (depth === 1) { start = m.index; current = tag; } } else { depth--; if (depth === 0) els.push({ tag: current, html: body.slice(start, m.index + full.length) }); } continue; }
    if (!slash) {
      if (depth === 0) { start = m.index; current = tag; }
      depth++;
    } else {
      depth--;
      if (depth === 0) els.push({ tag: current, html: body.slice(start, m.index + full.length) });
    }
  }
  return els;
}

function componentName(el, index) {
  const cls = /class="([^"]*)"/.exec(el.html)?.[1] ?? '';
  const named = /\bsection-([\w-]+)/.exec(cls)?.[1];
  const source = named ?? el.tag;
  const pascal = source.split(/[-_]/).map((p) => p[0].toUpperCase() + p.slice(1)).join('');
  return /^[A-Z]/.test(pascal) ? pascal : `Block${index}`;
}

/* --------------------------------------------------------------- pipeline */

const bodyHtml = /<body[^>]*>([\s\S]*)<\/body>/i.exec(html)[1];
const title = /<title>([\s\S]*?)<\/title>/i.exec(html)?.[1].trim() ?? 'Clone';
const description = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html)?.[1] ?? '';
const lang = /<html[^>]*\blang="([^"]*)"/i.exec(html)?.[1] ?? 'en';

const urls = collectRemote(bodyHtml, css);
const { map, ok, failures } = await download(urls, path.join(outDir, 'public/assets'));

let localizedBody = bodyHtml;
for (const [remote, local] of map) {
  localizedBody = localizedBody.split(remote).join(local);
  css = css.split(remote).join(local);
}

// Components whose first line is `// hand-ported` survive regeneration — that's
// where inline <script> behavior gets rewritten as client components.
const componentsDir = path.join(outDir, 'components');
const handPorted = new Map();
if (existsSync(componentsDir)) {
  for (const file of await readdir(componentsDir)) {
    const body = await readFile(path.join(componentsDir, file), 'utf8');
    if (body.startsWith('// hand-ported')) handPorted.set(file, body);
  }
}

await rm(path.join(outDir, 'app'), { recursive: true, force: true });
await rm(componentsDir, { recursive: true, force: true });
await mkdir(path.join(outDir, 'app'), { recursive: true });
await mkdir(componentsDir, { recursive: true });
for (const [file, body] of handPorted) await writeFile(path.join(componentsDir, file), body);

const elements = topLevelElements(localizedBody).filter((e) => e.tag.toLowerCase() !== 'script');
const used = new Set();
const parts = [];
const droppedScripts = [];

for (const [i, el] of elements.entries()) {
  const inner = el.tag.toLowerCase() === 'main'
    ? topLevelElements(/<main[^>]*>([\s\S]*)<\/main>/i.exec(el.html)[1])
    : null;

  let name = inner ? null : componentName(el, i);
  if (name) {
    while (used.has(name)) name = `${name}${i}`;
    used.add(name);
  }

  if (inner) {
    // <main> children each become their own component
    for (const [j, child] of inner.entries()) {
      let childName = componentName(child, j);
      while (used.has(childName)) childName = `${childName}${j}`;
      used.add(childName);
      const { jsx, scripts } = toJsx(child.html);
      droppedScripts.push(...scripts);
      await writeComponent(childName, jsx);
      parts.push({ name: childName, inMain: true });
    }
  } else {
    const { jsx, scripts } = toJsx(el.html);
    droppedScripts.push(...scripts);
    await writeComponent(name, jsx);
    parts.push({ name, inMain: false });
  }
}

async function writeComponent(name, jsx) {
  const file = `${name}.tsx`;
  if (handPorted.has(file)) return;
  await writeFile(
    path.join(componentsDir, file),
    `export default function ${name}() {\n  return (\n${indent(jsx, 4)}\n  );\n}\n`
  );
}

function indent(text, n) {
  const pad = ' '.repeat(n);
  return text.split('\n').map((l) => (l.trim() ? pad + l : l)).join('\n');
}

const imports = parts.map((p) => `import ${p.name} from '@/components/${p.name}';`).join('\n');
const before = parts.filter((p) => !p.inMain && parts.findIndex((q) => q.inMain) > parts.indexOf(p));
const mainParts = parts.filter((p) => p.inMain);
const after = parts.filter((p) => !p.inMain && !before.includes(p));

const page = `${imports}

export default function Page() {
  return (
    <>
${before.map((p) => `      <${p.name} />`).join('\n')}
      <main>
${mainParts.map((p) => `        <${p.name} />`).join('\n')}
      </main>
${after.map((p) => `      <${p.name} />`).join('\n')}
    </>
  );
}
`;

const layout = `import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: ${JSON.stringify(title)},
  description: ${JSON.stringify(description)},
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang=${JSON.stringify(lang)}>
      <body>{children}</body>
    </html>
  );
}
`;

await writeFile(path.join(outDir, 'app/page.tsx'), page);
await writeFile(path.join(outDir, 'app/layout.tsx'), layout);
await writeFile(path.join(outDir, 'app/globals.css'), css);

const pkgPath = path.join(outDir, 'package.json');
if (!existsSync(pkgPath)) {
  await writeFile(pkgPath, JSON.stringify({
    name: path.basename(path.dirname(outDir)) + '-clone',
    private: true,
    scripts: { dev: 'next dev', build: 'next build', start: 'next start' },
    dependencies: { next: '^15.5.4', react: '^19.1.0', 'react-dom': '^19.1.0' },
    devDependencies: { '@types/node': '^24', '@types/react': '^19', '@types/react-dom': '^19', typescript: '^5' },
  }, null, 2) + '\n');
}

await writeFile(path.join(outDir, 'next.config.mjs'), `/** @type {import('next').NextConfig} */\nexport default {};\n`);
await writeFile(path.join(outDir, 'tsconfig.json'), JSON.stringify({
  compilerOptions: {
    target: 'ES2022', lib: ['dom', 'dom.iterable', 'esnext'], allowJs: true,
    skipLibCheck: true, strict: true, noEmit: true, esModuleInterop: true,
    module: 'esnext', moduleResolution: 'bundler', resolveJsonModule: true,
    isolatedModules: true, jsx: 'preserve', incremental: true,
    plugins: [{ name: 'next' }], paths: { '@/*': ['./*'] },
  },
  include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'],
  exclude: ['node_modules'],
}, null, 2) + '\n');
await writeFile(path.join(outDir, '.gitignore'), 'node_modules\n.next\nout\n');

console.log(`✓ ${outDir}`);
console.log(`  assets: ${ok}/${urls.length} localized into public/assets/`);
console.log(`  components: ${parts.length}`);
if (failures.length) console.log(`  ! failed downloads:\n    ${failures.join('\n    ')}`);
if (droppedScripts.length) {
  console.log(`  ! ${droppedScripts.length} <script> block(s) dropped — port by hand as client components:`);
  for (const s of droppedScripts) console.log(`    ${s.slice(0, 120).replace(/\s+/g, ' ')}…`);
}
