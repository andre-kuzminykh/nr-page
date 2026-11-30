// After `vite build` (the browser's bundles) and `vite build --ssr src/pages/entry-server.tsx --outDir .ssr`
// (the same pages for Node), writes out every address the static host serves:
//   /ru/ and /ru/knowledge-management/          the two decks in Russian (the app reads the language from the address)
//   /cases/, /cases/<id>/, /ai-employees/<id>/  rendered ahead of time, in English and under /ru/ in Russian
//   /sitemap.xml, /robots.txt                   every address with its twin in the other language
// and adds hreflang links to the English decks. GitHub Pages serves files only, so every page is a file.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const SITE = 'https://neuronium.ai'
const write = (rel, html) => {
  const f = join(dist, rel)
  mkdirSync(dirname(f), { recursive: true })
  writeFileSync(f, html)
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/* ---------- the decks: hreflang both ways, and their Russian copies ---------- */
const DECKS = [
  {
    path: '/',
    file: 'index.html',
    ru: {
      title: 'Нейроний — ИИ-операционная система',
      description:
        'Управляйте ИИ-бизнесом с ИИ-операционной системой: общий контекст бизнеса, ИИ-суперагент и 100 готовых ИИ-сотрудников в десяти отделах.',
      og: 'Нейроний — управляйте ИИ-бизнесом с ИИ-операционной системой.',
      noscript: 'Нейроний — ИИ-операционная система. Для этой интерактивной презентации нужен JavaScript.',
    },
  },
  {
    path: '/knowledge-management/',
    file: 'knowledge-management/index.html',
    ru: {
      title: 'ИИ-управление знаниями — Нейроний',
      description:
        'Закажите любой отчёт о компании своими словами и получите документ: сводку, ключевые цифры, график против плана, выводы и пронумерованные источники.',
      og: 'ИИ-управление знаниями — Нейроний',
      noscript: 'ИИ-управление знаниями от Нейрония: закажите любой отчёт о компании своими словами.',
    },
  },
]

const alternates = (path) =>
  [
    `<link rel="alternate" hreflang="en" href="${SITE}${path}" />`,
    `<link rel="alternate" hreflang="ru" href="${SITE}/ru${path}" />`,
    `<link rel="alternate" hreflang="x-default" href="${SITE}${path}" />`,
  ].join('\n    ')

for (const d of DECKS) {
  const f = join(dist, d.file)
  if (!existsSync(f)) continue
  let en = readFileSync(f, 'utf8')
  en = en.replace(/(<link rel="canonical"[^>]*>)/, `$1\n    ${alternates(d.path)}`)
  writeFileSync(f, en)
  const ru = en
    .replace('<html lang="en"', '<html lang="ru"')
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(d.ru.title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(d.ru.description)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${SITE}/ru${d.path}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${SITE}/ru${d.path}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(d.ru.og)}$2`)
    .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${esc(d.ru.description)}$2`)
    .replace(/<noscript>[\s\S]*?<\/noscript>/, `<noscript>${esc(d.ru.noscript)}</noscript>`)
  write(join('ru', d.file), ru)
}

/* ---------- the pages, rendered ahead of time ---------- */
const tplFile = join(dist, 'pages/index.html')
const tpl = readFileSync(tplFile, 'utf8')
const ssr = await import(pathToFileURL(join(root, '.ssr/entry-server.js')).href)
const paths = ssr.paths()
let made = 0
for (const p of paths) {
  const r = ssr.render(p)
  if (!r.ok) continue
  const html = tpl
    .replace('<html lang="en"', `<html lang="${r.lang}"`)
    .replace('<!--head-->', r.head)
    .replace('<!--app-->', r.html)
    .replace('<!--data-->', `<script id="nr-data" type="application/json">${r.data}</script>`)
  write(join(p.slice(1), 'index.html'), html)
  made++
}
rmSync(join(dist, 'pages'), { recursive: true, force: true })

/* ---------- sitemap and robots ---------- */
const bare = [...new Set(paths.map((p) => p.replace(/^\/ru(?=\/)/, '')))]
const all = ['/', '/knowledge-management/', ...bare]
const today = new Date().toISOString().slice(0, 10)
const url = (p, l) => `${SITE}${l === 'ru' ? `/ru${p}` : p}`
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${all
  .flatMap((p) =>
    ['en', 'ru'].map(
      (l) =>
        `  <url><loc>${url(p, l)}</loc><lastmod>${today}</lastmod><xhtml:link rel="alternate" hreflang="en" href="${url(p, 'en')}"/><xhtml:link rel="alternate" hreflang="ru" href="${url(p, 'ru')}"/></url>`,
    ),
  )
  .join('\n')}
</urlset>
`
write('sitemap.xml', sitemap)
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
console.log(`prerender: ${made} pages, ${all.length * 2} addresses in the sitemap, the decks in Russian`)
