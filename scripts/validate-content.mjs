// Checks the content written for the 100 AI employees and their 1000 cases:
// src/data/content/features/<department>.json and src/data/content/cases/<department>.json.
// Usage: node scripts/validate-content.mjs [department ...]   (no argument — every file present)
// It checks shape, counts, lengths, language, uniqueness and the words we never use (README → "No invented …").
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dir = join(root, 'src/data/content')
const DEPTS = ['management', 'hr', 'marketing', 'smm', 'sales', 'support', 'analytics', 'design', 'development', 'engineering']
export const INDUSTRIES = ['saas', 'ecommerce', 'retail', 'agency', 'consulting', 'finance', 'healthcare', 'education', 'manufacturing', 'logistics', 'realestate', 'hospitality', 'legal', 'media', 'recruiting', 'services']
const SIZES = ['solo', 'small', 'mid', 'large']

// symbols and numbers come from the site's own registry of 100 AI employees
const src = readFileSync(join(root, 'src/data/departments.ts'), 'utf8')
const SYMBOLS = []
for (const m of src.matchAll(/\[\s*'([A-Z][a-z]{1,2})',\s*'([^']+)'/g)) SYMBOLS.push({ symbol: m[1], name: m[2] })
if (SYMBOLS.length !== 100) throw new Error(`expected 100 AI employees in departments.ts, read ${SYMBOLS.length}`)

const BANNED_EN = ['seamless', 'leverage', 'unlock', 'empower', 'game-changer', 'game changer', 'revolution', 'cutting-edge', 'cutting edge',
  'state-of-the-art', 'robust', "in today's", 'fast-paced', 'harness', 'supercharge', 'effortless', 'elevate', 'streamline', 'synergy',
  'holistic', 'next-level', 'next level', 'transformative', 'delve', 'tapestry', 'boost productivity', 'save time', 'saves time', 'magic',
  'unparalleled', 'world-class', 'best-in-class', 'skyrocket', 'unleash', 'paradigm', 'actionable insights', 'take it to the next', 'empowering']
const BANNED_RU = ['бесшовн', 'революц', 'раскрыть потенциал', 'раскрывает потенциал', 'инновацион', 'в современном мире', 'в эпоху', 'синерги',
  'холистич', 'уникальн', 'волшеб', 'прорыв', 'максимально эффективн', 'оптимизировать процессы', 'оптимизирует процессы', 'экономит время',
  'сэкономить время', 'экономия времени', 'беспрецедент', 'мирового класса', 'по-настоящему', 'значительно повыс', 'кардинально']
const LIMITS = {
  feature: { name: 48, line: 100, about: 340, how: 100, ask: 80, tool: 32 },
  case: { title: 76, who: 70, problem: 270, step: 160, outcome: 210, ask: 110, tag: 34 },
}

let errors = 0
const err = (where, msg) => { errors++; if (errors <= 200) console.log(`✗ ${where}: ${msg}`) }
const isStr = (v) => typeof v === 'string' && v.trim().length > 0
const cyr = (s) => /[А-Яа-яЁё]/.test(s)
function words(where, lang, s) {
  const low = s.toLowerCase()
  for (const b of lang === 'ru' ? BANNED_RU : BANNED_EN) if (low.includes(b)) err(where, `banned «${b}»`)
  if (s.includes('%')) err(where, 'no percentages — nothing measured is claimed')
  if (/\b\d+\s?x\b|\bх\d|\d+\s?раз(а)? быстрее|times faster/i.test(s)) err(where, 'no “N× faster” claims')
  if (/!/.test(s)) err(where, 'no exclamation marks')
  if (lang === 'ru' && !cyr(s) && s.length > 12) err(where, 'Russian text expected')
  if (lang === 'en' && cyr(s)) err(where, 'English text expected')
  if (/\s{2,}/.test(s) || s !== s.trim()) err(where, 'stray spaces')
}
function len(where, s, max) { if (!isStr(s)) err(where, 'missing'); else if (s.length > max) err(where, `${s.length} > ${max} characters`) }

const want = process.argv.slice(2).length ? process.argv.slice(2) : DEPTS.filter((d) => existsSync(join(dir, 'features', d + '.json')) || existsSync(join(dir, 'cases', d + '.json')))
const caseIds = new Map(), titles = new Map()
// ids already used by files not under check still count for uniqueness
for (const d of DEPTS) {
  if (want.includes(d)) continue
  const f = join(dir, 'cases', d + '.json')
  if (existsSync(f)) try { for (const c of JSON.parse(readFileSync(f, 'utf8'))) { caseIds.set(c.id, d); titles.set(c.en?.title, d) } } catch {}
}

for (const d of want) {
  if (!DEPTS.includes(d)) { err(d, 'unknown department'); continue }
  const di = DEPTS.indexOf(d), first = di * 10 + 1
  // ---- features
  const ff = join(dir, 'features', d + '.json')
  if (!existsSync(ff)) err(d, 'features file missing')
  else {
    let F
    try { F = JSON.parse(readFileSync(ff, 'utf8')) } catch (e) { err(ff, 'not JSON: ' + e.message); F = [] }
    if (!Array.isArray(F) || F.length !== 10) err(ff, 'must be an array of 10')
    F.forEach((f, i) => {
      const n = first + i, w = `${d}/features #${n}`
      if (f.n !== n) err(w, `n must be ${n}`)
      if (f.symbol !== SYMBOLS[n - 1].symbol) err(w, `symbol must be ${SYMBOLS[n - 1].symbol}`)
      for (const L of ['en', 'ru']) {
        const x = f[L] || {}
        len(`${w}.${L}.name`, x.name, LIMITS.feature.name)
        len(`${w}.${L}.line`, x.line, LIMITS.feature.line)
        len(`${w}.${L}.about`, x.about, LIMITS.feature.about)
        if (!Array.isArray(x.how) || x.how.length !== 3) err(`${w}.${L}.how`, 'exactly 3 steps')
        else x.how.forEach((s, k) => { len(`${w}.${L}.how[${k}]`, s, LIMITS.feature.how); words(`${w}.${L}.how[${k}]`, L, s) })
        if (!Array.isArray(x.asks) || x.asks.length !== 3) err(`${w}.${L}.asks`, 'exactly 3 example requests')
        else x.asks.forEach((s, k) => { len(`${w}.${L}.asks[${k}]`, s, LIMITS.feature.ask); words(`${w}.${L}.asks[${k}]`, L, s) })
        if (!Array.isArray(x.tools) || x.tools.length < 1 || x.tools.length > 6) err(`${w}.${L}.tools`, '1–6 tools')
        for (const k of ['line', 'about']) if (isStr(x[k])) words(`${w}.${L}.${k}`, L, x[k])
      }
      if (f.en && f.en.name !== SYMBOLS[n - 1].name) err(w, `en.name must stay “${SYMBOLS[n - 1].name}”`)
    })
  }
  // ---- cases
  const cf = join(dir, 'cases', d + '.json')
  if (!existsSync(cf)) { err(d, 'cases file missing'); continue }
  let C
  try { C = JSON.parse(readFileSync(cf, 'utf8')) } catch (e) { err(cf, 'not JSON: ' + e.message); continue }
  if (!Array.isArray(C) || C.length !== 100) err(cf, `must be an array of 100, has ${Array.isArray(C) ? C.length : '—'}`)
  const perN = {}, ind = {}, indN = {}
  C.forEach((c, i) => {
    const w = `${d}/cases[${i}] ${c.id || ''}`
    if (typeof c.id !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+){1,9}$/.test(c.id) || c.id.length > 64) err(w, 'id: lowercase kebab, 2–10 words, ≤ 64')
    const sym = SYMBOLS[(c.n || 1) - 1]?.symbol.toLowerCase()
    if (typeof c.id === 'string' && !c.id.startsWith(sym + '-')) err(w, `id must start with “${sym}-”`)
    if (caseIds.has(c.id)) err(w, `duplicate id (also in ${caseIds.get(c.id)})`); caseIds.set(c.id, d)
    if (!(c.n >= first && c.n < first + 10)) err(w, `n must be ${first}…${first + 9}`)
    perN[c.n] = (perN[c.n] || 0) + 1
    if (!INDUSTRIES.includes(c.industry)) err(w, `industry must be one of ${INDUSTRIES.join(', ')}`)
    ind[c.industry] = (ind[c.industry] || 0) + 1
    ;(indN[c.n] = indN[c.n] || new Set()).add(c.industry)
    if (!SIZES.includes(c.size)) err(w, `size must be one of ${SIZES.join(', ')}`)
    for (const L of ['en', 'ru']) {
      const x = c[L] || {}
      len(`${w}.${L}.title`, x.title, LIMITS.case.title)
      len(`${w}.${L}.who`, x.who, LIMITS.case.who)
      len(`${w}.${L}.problem`, x.problem, LIMITS.case.problem)
      len(`${w}.${L}.outcome`, x.outcome, LIMITS.case.outcome)
      len(`${w}.${L}.ask`, x.ask, LIMITS.case.ask)
      if (!Array.isArray(x.steps) || x.steps.length !== 3) err(`${w}.${L}.steps`, 'exactly 3 steps')
      else x.steps.forEach((s, k) => { len(`${w}.${L}.steps[${k}]`, s, LIMITS.case.step); words(`${w}.${L}.steps[${k}]`, L, s) })
      if (!Array.isArray(x.tags) || x.tags.length < 5 || x.tags.length > 8) err(`${w}.${L}.tags`, '5–8 tags')
      else x.tags.forEach((t) => { if (!isStr(t) || t !== t.toLowerCase() || t.length > LIMITS.case.tag) err(`${w}.${L}.tags`, `tag “${t}” — lowercase, ≤ ${LIMITS.case.tag}`) })
      for (const k of ['title', 'who', 'problem', 'outcome', 'ask']) if (isStr(x[k])) words(`${w}.${L}.${k}`, L, x[k])
      if (isStr(x.title) && /[.]$/.test(x.title)) err(`${w}.${L}.title`, 'no full stop at the end of a title')
    }
    const t = c.en?.title
    if (titles.has(t)) err(w, `duplicate title (also in ${titles.get(t)})`); titles.set(t, d)
  })
  for (let n = first; n < first + 10; n++) {
    if (perN[n] !== 10) err(`${d} #${n}`, `needs 10 cases, has ${perN[n] || 0}`)
    if ((indN[n]?.size || 0) < 5) err(`${d} #${n}`, `its cases cover ${indN[n]?.size || 0} industries — at least 5`)
  }
  const spread = Object.keys(ind).length
  if (spread < 8) err(d, `cases cover only ${spread} industries — spread them over at least 8`)
}

if (errors) { console.log(`\n${errors} problem(s)`); process.exit(1) }
console.log(`CONTENT OK — ${want.join(', ')}`)
