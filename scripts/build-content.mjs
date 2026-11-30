// Builds what the site reads from the content of the 100 AI employees and their cases
// (src/data/content/{features,cases}/<department>.json, written to docs/CONTENT-GUIDE.md):
// one file per language, so a page only ever loads its own language —
//   src/data/generated/features.<lang>.json   all 100 AI employees: name, line, about, how, asks, tools
//   src/data/generated/cases.<lang>.json      every case, in full (the case pages are rendered from it)
//   src/data/generated/search.<lang>.json     every case, short, for the search on /cases/
//   src/data/generated/featured.<lang>.json   the cases that flow by on the landing
//   src/data/generated/meta.json              counts
// A department not written yet falls back to the English line of departments.ts and has no cases.
// Runs before `dev` and `build` (package.json).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = join(root, 'src/data/content')
const out = join(root, 'src/data/generated')
mkdirSync(out, { recursive: true })

const DEPTS = ['management', 'hr', 'marketing', 'smm', 'sales', 'support', 'analytics', 'design', 'development', 'engineering']
const ts = readFileSync(join(root, 'src/data/departments.ts'), 'utf8')
const ROWS = [...ts.matchAll(/\[\s*'([A-Z][a-z]{1,2})',\s*'([^']+)',\s*'([^']+)'/g)].map((m) => ({ symbol: m[1], name: m[2], description: m[3] }))
if (ROWS.length !== 100) throw new Error(`departments.ts: expected 100 AI employees, read ${ROWS.length}`)
const IDS = [...readFileSync(join(root, 'src/data/registry.ts'), 'utf8').matchAll(/^\s+'([a-z0-9-]+)', \/\/ (\d+)$/gm)].map((m) => m[1])
if (IDS.length !== 100) throw new Error(`registry.ts: expected 100 ids, read ${IDS.length}`)

const read = (kind, d) => {
  const f = join(src, kind, `${d}.json`)
  if (!existsSync(f)) return null
  try {
    return JSON.parse(readFileSync(f, 'utf8'))
  } catch (e) {
    console.warn(`! ${kind}/${d}.json is not JSON yet (${e.message}) — skipped`)
    return null
  }
}

const features = { en: [], ru: [] }
const cases = { en: [], ru: [] }
let written = 0
for (const [di, d] of DEPTS.entries()) {
  const F = read('features', d)
  const C = read('cases', d)
  for (let k = 0; k < 10; k++) {
    const n = di * 10 + k + 1
    const row = ROWS[n - 1]
    const f = Array.isArray(F) ? F.find((x) => x && x.n === n) : null
    for (const L of ['en', 'ru']) {
      const x = f?.[L]
      features[L].push({
        n,
        symbol: row.symbol,
        id: IDS[n - 1],
        dept: d,
        name: x?.name || row.name,
        line: x?.line || row.description,
        about: x?.about || row.description,
        how: Array.isArray(x?.how) ? x.how : [],
        asks: Array.isArray(x?.asks) ? x.asks : [],
        tools: Array.isArray(x?.tools) ? x.tools : [],
        ready: !!x,
      })
    }
  }
  if (Array.isArray(C)) {
    written++
    for (const c of C) {
      if (!c || typeof c.id !== 'string' || !c.en || !c.ru) continue
      for (const L of ['en', 'ru']) {
        const x = c[L]
        cases[L].push({ id: c.id, n: c.n, industry: c.industry, size: c.size, title: x.title, who: x.who, problem: x.problem, steps: x.steps, outcome: x.outcome, ask: x.ask, tags: x.tags })
      }
    }
  }
}

// cases in the order of the table: by AI employee, then as written
for (const L of ['en', 'ru']) cases[L].sort((a, b) => a.n - b.n)

/** Cases that flow by on the landing: two from every department, from different AI employees and businesses. */
function pick(list) {
  const chosen = []
  const seen = new Set()
  for (let round = 0; round < 3 && chosen.length < 24; round++) {
    for (let di = 0; di < 10 && chosen.length < 24; di++) {
      const n = di * 10 + ((round * 3 + di) % 10) + 1
      const c = list.find((x) => x.n === n && !seen.has(x.industry + ':' + round + ':' + di))
      if (c && !chosen.includes(c)) {
        chosen.push(c)
        seen.add(c.industry + ':' + round + ':' + di)
      }
    }
  }
  return chosen
}
const featuredIds = pick(cases.en).map((c) => c.id)

for (const L of ['en', 'ru']) {
  writeFileSync(join(out, `features.${L}.json`), JSON.stringify(features[L]))
  writeFileSync(join(out, `cases.${L}.json`), JSON.stringify(cases[L]))
  writeFileSync(
    join(out, `search.${L}.json`),
    JSON.stringify(cases[L].map((c) => [c.id, c.n, c.industry, c.title, c.who, c.problem, (c.tags || []).join(' · ')])),
  )
  const byId = new Map(cases[L].map((c) => [c.id, c]))
  writeFileSync(
    join(out, `featured.${L}.json`),
    JSON.stringify(featuredIds.map((id) => byId.get(id)).filter(Boolean).map((c) => ({ id: c.id, n: c.n, industry: c.industry, title: c.title }))),
  )
}
writeFileSync(join(out, 'meta.json'), JSON.stringify({ cases: cases.en.length, departments: written }))
console.log(`content: 100 AI employees (${features.en.filter((f) => f.ready).length} written), ${cases.en.length} cases from ${written} departments`)
