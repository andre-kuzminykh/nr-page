// Browser checks of the built site: every open block and page, in English and Russian, at ten window
// sizes, and what each control does. Nothing leaves the machine: the product, Knowledge Management,
// FormSubmit and the relay are stood in for.
//
// Usage:  npm run build && npm run preview
//         BASE_URL=http://127.0.0.1:4173/ npm run validate:browser
// Output: validation/ (screenshots, contact sheets) and docs/validation/browser-report.{md,json}.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { SLIDES } from '../src/data/slides.ts'

const require = createRequire(import.meta.url)
let chromium
try {
  ;({ chromium } = require('playwright'))
} catch {
  console.error('Playwright is required: npm i -D playwright && npx playwright install chromium')
  process.exit(1)
}

const BASE = (process.env.BASE_URL || 'http://127.0.0.1:4173/').replace(/\/$/, '')
const PLATFORM = 'https://platform.neuronium.ai/'
const KM = 'https://management.neuronium.ai/km'
const FORM = 'https://formsubmit.co/ajax/admin@andre.technology'
const OUT = path.resolve('validation')
const SHOTS = path.join(OUT, 'shots')
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(SHOTS, { recursive: true })
const LAUNCH = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }
const VIEWPORTS = [
  [2560, 1440],
  [1920, 1080],
  [1440, 900],
  [1440, 760],
  [1366, 768],
  [1280, 800],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [360, 640],
]
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const meta = JSON.parse(fs.readFileSync('src/data/generated/meta.json', 'utf8'))
const casesEn = JSON.parse(fs.readFileSync('src/data/generated/cases.en.json', 'utf8'))
const featuresEn = JSON.parse(fs.readFileSync('src/data/generated/features.en.json', 'utf8'))

const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok, detail: String(detail).slice(0, 300) })
  console.log(`${ok ? '✓' : '✗'} ${name}${detail && !ok ? ` — ${String(detail).slice(0, 200)}` : ''}`)
}

/** The product, Knowledge Management, FormSubmit and the relay, stood in for; what was posted is kept. */
const posted = []
let formStatus = 200
async function standIn(ctx) {
  for (const u of [PLATFORM, KM])
    await ctx.route(`${new URL(u).origin}/**`, (r) =>
      r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta charset="utf-8"><title>Stand-in</title><p>${r.request().url()}</p>` }),
    )
  await ctx.route('https://formsubmit.co/**', (r) => {
    posted.push(r.request().postDataJSON())
    return r.fulfill({ status: formStatus, contentType: 'application/json', body: '{"success":"true"}' })
  })
}
async function open(browser, w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...opts })
  await standIn(ctx)
  const page = await ctx.newPage()
  page._errors = []
  page.on('pageerror', (e) => page._errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && page._errors.push(m.text()))
  return page
}

/* ---------- 1. layout: every block and page at every size ---------- */
const PAGES = [
  ...SLIDES.map((s) => ({ name: `landing #${s.id}`, url: `/#${s.id}`, deck: true })),
  ...SLIDES.map((s) => ({ name: `landing RU #${s.id}`, url: `/ru/#${s.id}`, deck: true })),
  ...['overview', 'how', 'cases', 'pricing', 'start'].map((id) => ({ name: `KM #${id}`, url: `/knowledge-management/#${id}`, deck: true })),
  ...['overview', 'pricing'].map((id) => ({ name: `KM RU #${id}`, url: `/ru/knowledge-management/#${id}`, deck: true })),
  { name: 'AI employee page', url: '/ai-employees/personalized-sequences/' },
  { name: 'AI employee page RU', url: '/ru/ai-employees/personalized-sequences/' },
  ...(casesEn.length ? [{ name: 'case page', url: `/cases/${casesEn[0].id}/` }, { name: 'case page RU', url: `/ru/cases/${casesEn[0].id}/` }] : []),
  { name: 'cases search', url: '/cases/' },
  { name: 'cases search RU', url: '/ru/cases/' },
]

async function layoutPass(browser) {
  const bad = []
  let shots = 0
  for (const [w, h] of VIEWPORTS) {
    const page = await open(browser, w, h)
    for (const p of PAGES) {
      // the size checks every page at three sizes and every deck block at all ten
      if (!p.deck && ![1440, 390, 1920].includes(w)) continue
      await page.goto(BASE + p.url, { waitUntil: 'load' })
      await sleep(p.deck ? 1500 : 900)
      const m = await page.evaluate((deck) => {
        const W = document.documentElement.clientWidth
        const doc = document.documentElement.scrollWidth - W
        const out = []
        const scope = deck ? document.querySelector('.slide[data-state="active"]') : document.querySelector('.page__main')
        if (scope)
          for (const el of scope.querySelectorAll('h1, h2, h3, p, a, button, input, li, .pn, .pt__cell, .pr-plan')) {
            const r = el.getBoundingClientRect()
            if (!r.width || !r.height) continue
            // inside a box that clips or scrolls sideways (a flowing row, a chip row, the bar's text) is fine
            let clip = false
            for (let a = el.parentElement; a && a !== scope; a = a.parentElement) {
              const ox = getComputedStyle(a).overflowX
              if (ox === 'hidden' || ox === 'auto' || ox === 'scroll' || ox === 'clip') {
                clip = true
                break
              }
            }
            if (!clip && (r.right > W + 1 || r.left < -1)) out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} ${Math.round(r.left)}…${Math.round(r.right)}`)
          }
        const frame = deck ? scope?.querySelector('.slide__frame') : null
        const inner = frame ? frame.scrollHeight - frame.clientHeight : 0
        // the menu: its sections never run into the buttons on the right
        const menu = document.querySelector('.nav__menu')
        const end = document.querySelector('.nav__end')
        const mr = menu && getComputedStyle(menu).display !== 'none' ? menu.getBoundingClientRect() : null
        const er = end?.getBoundingClientRect()
        const clash = mr && er && mr.width ? mr.right > er.left - 4 : false
        return { doc, out: out.slice(0, 4), inner, clash }
      }, !!p.deck)
      const problems = []
      if (m.doc > 1) problems.push(`page scrolls sideways by ${m.doc}px`)
      if (m.out.length) problems.push(`outside the window: ${m.out.join('; ')}`)
      if (m.inner > 2) problems.push(`block scrolls inside by ${m.inner}px`)
      if (m.clash) problems.push('menu runs into the buttons')
      if (page._errors.length) problems.push(`errors: ${page._errors.slice(0, 2).join(' | ')}`)
      page._errors.length = 0
      if (problems.length) bad.push(`${p.name} @${w}×${h}: ${problems.join(' · ')}`)
      if ([1440, 390, 1920, 2560].includes(w) && shots < 160) {
        const name = `${w}x${h}-${p.url.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'home'}.jpg`
        await page.screenshot({ path: path.join(SHOTS, name), type: 'jpeg', quality: 72 })
        shots++
      }
    }
    await page.context().close()
  }
  check(`Layout: ${PAGES.length} blocks and pages × ${VIEWPORTS.length} sizes — no sideways scroll, nothing outside the window, no block scrolling inside, the menu clear of its buttons, no errors`, bad.length === 0, bad.slice(0, 6).join('\n'))
}

/* ---------- 2. what the controls do ---------- */
async function landing(browser) {
  const page = await open(browser, 1440, 900)
  await page.goto(`${BASE}/`, { waitUntil: 'load' })
  await sleep(1200)

  // the menu and the two languages
  const nav = await page.evaluate(() => ({
    items: [...document.querySelectorAll('.nav__menu .nav__item')].map((b) => b.textContent.trim()),
    lang: [...document.querySelectorAll('.nav__end .lang a')].map((a) => [a.textContent.trim(), a.getAttribute('href'), a.getAttribute('aria-current')]),
    cta: document.querySelector('.nav__cta')?.textContent.trim(),
    html: document.documentElement.lang,
    alt: [...document.querySelectorAll('link[rel="alternate"]')].map((l) => l.hreflang + ' ' + l.href),
  }))
  check(
    'Menu: Platform · AI Employees · Cases · Pricing · Contacts, then EN | RU, Open source and Open AI OS; no FAQ, no Management',
    nav.items.join('|') === 'Platform|AI Employees|Cases|Pricing|Contacts' && nav.cta === 'Open AI OS' && nav.lang[0][0] === 'EN' && nav.lang[0][2] === 'true' && /\/ru\//.test(nav.lang[1][1]) && nav.html === 'en',
    JSON.stringify(nav),
  )
  check('The landing names its Russian twin (hreflang en, ru, x-default)', nav.alt.length === 3 && nav.alt.some((a) => /^ru .*\/ru\/$/.test(a)), nav.alt.join(', '))

  // AI Employees: the table, the search, the chosen one and its bar
  await page.goto(`${BASE}/#employees`, { waitUntil: 'load' })
  await sleep(1500)
  const table = await page.evaluate(() => ({ cells: document.querySelectorAll('.ae-pt .pt__cell').length, zero: !!document.querySelector('.ae-pt .pt__zero'), name: document.querySelector('.ae__name')?.textContent }))
  check('AI Employees: 100 elements and Nr, Knowledge Management first', table.cells === 100 && table.zero && table.name === 'Knowledge Management', JSON.stringify(table))
  await page.fill('.ae__search input', 'gmail')
  await sleep(500)
  const gm = await page.evaluate(() => ({ n: document.querySelectorAll('.ae-pt .pt__cell.is-match').length, count: document.querySelector('.emp__count')?.textContent }))
  check('AI Employees: search by a tool (“gmail”) lights the AI employees that use it', gm.n > 0 && String(gm.n) === gm.count, JSON.stringify(gm))
  await page.fill('.ae__search input', '')
  await page.click('.ae-pt [data-n="44"]')
  await sleep(1200)
  const sq = await page.evaluate(() => ({ name: document.querySelector('.ae__name')?.textContent, line: document.querySelector('.ae__line')?.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(document.querySelector('.ae__line')).lineHeight), ui: !!document.querySelector('.ae__card .pn'), more: document.querySelector('.ae__more')?.getAttribute('href') }))
  check(
    'AI Employees: picking 44 · Sq shows Personalized Sequences, its line on two lines at most, its interface and its page',
    sq.name === 'Personalized Sequences' && sq.line <= sq.lh * 2 + 2 && sq.ui && sq.more === '/ai-employees/personalized-sequences/',
    JSON.stringify(sq),
  )
  await page.click('.ae__bar .prompt__input')
  await page.keyboard.type('Write to the new leads from the webinar')
  const [nav44] = await Promise.all([page.waitForURL(/platform\.neuronium\.ai/, { timeout: 5000 }).then(() => page.url()).catch(() => ''), page.keyboard.press('Enter')])
  check(
    'AI Employees: the bar opens the product at that AI employee with the task',
    /employee=personalized-sequences/.test(nav44) && /task=Write%20to%20the%20new%20leads/.test(nav44),
    nav44,
  )

  // the brain keeps working while the visitor writes
  await page.goto(`${BASE}/#context`, { waitUntil: 'load' })
  await sleep(1200)
  await page.click('.ctx__prompt .prompt__input')
  await page.keyboard.type('Send the weekly report to Slack', { delay: 30 })
  // the agent walks: core → Docs (“report”) → Slack; watch for a few seconds
  let brain = { way: 0, on: [] }
  for (let t = 0; t < 16 && !brain.on.includes('Slack'); t++) {
    await sleep(500)
    brain = await page.evaluate(() => ({
      // the brain draws its way on a canvas and counts the lit connections on itself
      way: Number(document.querySelector('.cb')?.dataset.way || 0),
      on: [...document.querySelectorAll('.cb-n.is-on .cb-lab')].map((l) => l.textContent),
    }))
  }
  check('Platform: while the visitor writes a task the brain keeps moving, and its way goes through the tool the task names (Slack)', brain.way > 0 && brain.on.includes('Slack'), JSON.stringify(brain))

  // pricing: the one formula
  await page.goto(`${BASE}/#pricing`, { waitUntil: 'load' })
  await sleep(1400)
  const price = async (plan) => page.evaluate((k) => document.querySelectorAll('.pr-plan')[k].querySelector('.pr-plan__num').textContent.trim(), plan)
  const pick = async (plan, units) => {
    await page.locator('.pr-plan').nth(plan).locator(`[data-units="${units}"]`).click()
    await sleep(250)
  }
  const got = { own: await price(0), pro3: await price(1), team30: await price(2) }
  await pick(1, 1)
  got.pro1 = await price(1)
  await pick(1, 10)
  got.pro10 = await price(1)
  await pick(2, 100)
  got.team100 = await price(2)
  const trial = await page.evaluate(() => [...document.querySelectorAll('.pr-plan__cta')].map((a) => a.getAttribute('href')))
  check(
    'Pricing: Own key $19; Pro 1 / 3 / 10 → $20 / $55 / $165; Team 30 / 100 → $450 / $1,330; no decimals',
    got.own === '19' && got.pro1 === '20' && got.pro3 === '55' && got.pro10 === '165' && got.team30 === '450' && got.team100 === '1,330',
    JSON.stringify(got),
  )
  check('Pricing: Start Free Trial tells the platform the plan and the workforce', /plan=pro&workforce=10/.test(trial[1]) && /plan=team&workforce=100/.test(trial[2]) && /plan=own/.test(trial[0]), trial.join(' '))

  // write to us: Enterprise opens it about the plan; it posts; a failure offers an email
  await page.locator('.pr-plan').nth(3).locator('.pr-plan__cta').click()
  await sleep(400)
  const subject = await page.inputValue('.cw__card input[name="subject"]')
  await page.fill('.cw__card input[name="contact"]', '@anna_k')
  await page.fill('.cw__card textarea', 'We are 140 people.')
  posted.length = 0
  await page.click('.cw__send')
  await sleep(900)
  const sent = await page.evaluate(() => document.querySelector('.cw__done')?.textContent ?? '')
  check(
    'Write to us: Contact sales opens it about Enterprise; it reaches FormSubmit with contact, subject and message, and says where the reply goes',
    subject === 'Enterprise plan' && posted[0]?.contact === '@anna_k' && posted[0]?.subject === 'Enterprise plan' && /We are 140/.test(posted[0]?.message) && /@anna_k/.test(sent),
    JSON.stringify({ subject, posted: posted[0], sent }),
  )
  formStatus = 500
  await page.click('.cw__again')
  await page.fill('.cw__card input[name="subject"]', 'Hello')
  await page.click('.cw__send')
  await sleep(900)
  const failed = await page.evaluate(() => document.querySelector('.cw__status a')?.getAttribute('href') ?? '')
  formStatus = 200
  // the stand-in's 500 is logged by the browser as a failed request: that one was on purpose
  page._errors = page._errors.filter((e) => !/status of 500/.test(e))
  check('Write to us: when sending fails it offers a plain email with the subject', /^mailto:support@neuronium\.ai\?subject=Hello/.test(failed), failed)
  await page.keyboard.press('Escape')

  // cases: from the base, each opens its page; the search takes one's own words
  await page.goto(`${BASE}/#cases`, { waitUntil: 'load' })
  await sleep(1500)
  const cs = await page.evaluate(() => ({ cards: [...document.querySelectorAll('.cs-item:not([aria-hidden])')].map((a) => a.getAttribute('href')), all: document.querySelector('.cs-all')?.getAttribute('href') }))
  check(
    `Cases: the cards come from the case base (${meta.cases} cases) and open their pages; All cases opens the search`,
    (!meta.cases || (cs.cards.length > 0 && cs.cards.every((h) => /^\/cases\/[a-z0-9-]+\/$/.test(h)))) && cs.all === '/cases/',
    JSON.stringify(cs).slice(0, 200),
  )
  await page.fill('#cs-find', 'leads go cold')
  const [found] = await Promise.all([page.waitForURL(/\/cases\/\?q=/, { timeout: 5000 }).then(() => page.url()).catch(() => ''), page.press('#cs-find', 'Enter')])
  check('Cases: describing a problem on the landing opens the search with it', /\/cases\/\?q=leads(%20|\+)go(%20|\+)cold/.test(found), found)
  check('Landing: no errors in the console', page._errors.length === 0, page._errors.join(' | '))
  await page.context().close()

  // Russian
  const ru = await open(browser, 1440, 900)
  await ru.goto(`${BASE}/ru/`, { waitUntil: 'load' })
  await sleep(1200)
  const r = await ru.evaluate(() => ({
    items: [...document.querySelectorAll('.nav__menu .nav__item')].map((b) => b.textContent.trim()),
    lang: document.documentElement.lang,
    title: document.title,
    current: document.querySelector('.nav__end .lang a[aria-current="true"]')?.textContent,
    line: document.querySelector('.hero__line')?.textContent,
  }))
  check(
    'Russian landing: lang="ru", the menu Платформа · ИИ-сотрудники · Кейсы · Цены · Контакты, RU current, the hero in Russian',
    r.lang === 'ru' && r.items.join('|') === 'Платформа|ИИ-сотрудники|Кейсы|Цены|Контакты' && r.current === 'RU' && /Управляйте ИИ-бизнесом/.test(r.line) && /Нейроний/.test(r.title),
    JSON.stringify(r),
  )
  // the choice is remembered: an English address goes to its Russian twin
  await ru.locator('.nav__end .lang a', { hasText: 'RU' }).click()
  await ru.goto(`${BASE}/cases/`, { waitUntil: 'load' })
  await sleep(600)
  check('Language: after choosing RU, an English address opens its Russian twin', /\/ru\/cases\/$/.test(ru.url()), ru.url())
  await ru.evaluate(() => localStorage.removeItem('nr:lang'))
  check('Russian pages: no errors in the console', ru._errors.length === 0, ru._errors.join(' | '))
  await ru.context().close()
}

async function pages(browser) {
  const page = await open(browser, 1440, 900)
  // an AI employee's page
  await page.goto(`${BASE}/ai-employees/personalized-sequences/`, { waitUntil: 'load' })
  await sleep(1200)
  const f = await page.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent,
    canonical: document.querySelector('link[rel="canonical"]')?.href,
    alt: document.querySelectorAll('link[rel="alternate"]').length,
    cases: document.querySelectorAll('.pg-cases .pg-case').length,
    sibs: document.querySelectorAll('.fp-sibs a').length,
    plans: document.querySelectorAll('.pr-plan').length,
    ui: !!document.querySelector('.fp-ui .pn'),
    data: !!document.getElementById('nr-data'),
  }))
  const sqCases = casesEn.filter((c) => c.n === 44).length
  check(
    'AI employee page: its name, canonical and hreflang, its interface, its cases, the other nine of its department, pricing',
    f.h1 === 'Personalized Sequences' && /\/ai-employees\/personalized-sequences\/$/.test(f.canonical) && f.alt === 3 && f.ui && f.cases === sqCases && f.sibs === 9 && f.plans === 4 && f.data,
    JSON.stringify(f),
  )
  // a case's page
  if (casesEn.length) {
    const c = casesEn[0]
    await page.goto(`${BASE}/cases/${c.id}/`, { waitUntil: 'load' })
    await sleep(1000)
    const cp = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent,
      steps: document.querySelectorAll('.cp-solve .pg-steps li').length,
      outcome: document.querySelector('.cp-outcome p')?.textContent,
      by: document.querySelector('.cp-by')?.getAttribute('href'),
    }))
    check('Case page: the title, three steps, what changes, and who solves it', cp.h1 === c.title && cp.steps === 3 && cp.outcome === c.outcome && /^\/(ai-employees\/[a-z0-9-]+|knowledge-management)\/$/.test(cp.by), JSON.stringify(cp))
    await page.click('.cp-try .prompt__input')
    await page.keyboard.type('x')
    const [to] = await Promise.all([page.waitForURL(/neuronium\.ai/, { timeout: 5000 }).then(() => page.url()).catch(() => ''), page.keyboard.press('Enter')])
    const id = featuresEn[c.n - 1].id
    check('Case page: its bar opens the product at the AI employee', c.n === 1 ? /management\.neuronium\.ai\/km\?q=x/.test(to) : new RegExp(`employee=${id}&task=x`).test(to), to)
  }
  // the search
  await page.goto(`${BASE}/cases/?q=invoice`, { waitUntil: 'load' })
  await sleep(1400)
  const s1 = await page.evaluate(() => ({ n: document.querySelectorAll('.cx-results .pg-case').length, count: document.querySelector('.cx-count')?.textContent, dir: getComputedStyle(document.querySelector('.cx-dir')).display }))
  check('Search: “invoice” finds cases, the directory steps aside while searching', !meta.cases || (s1.n > 0 && s1.dir === 'none'), JSON.stringify(s1))
  await page.fill('#cx-q', '')
  await sleep(400)
  const s0 = await page.evaluate(() => ({ dir: document.querySelectorAll('.cx-dir details').length, url: location.search }))
  check(`Search: with nothing typed, every case is listed by AI employee (${meta.cases} cases)`, s0.dir === new Set(casesEn.map((c) => c.n)).size && s0.url === '', JSON.stringify(s0))
  await page.context().close()

  const ru = await open(browser, 390, 844)
  await ru.goto(`${BASE}/ru/cases/?q=${encodeURIComponent('клиенты не отвечают')}`, { waitUntil: 'load' })
  await sleep(1400)
  const s2 = await ru.evaluate(() => ({ n: document.querySelectorAll('.cx-results .pg-case').length, lang: document.documentElement.lang }))
  check('Search in Russian: «клиенты не отвечают» finds cases (word forms are matched)', s2.lang === 'ru' && (!meta.cases || s2.n > 0), JSON.stringify(s2))
  check('Pages: no errors in the console', page._errors.length === 0 && ru._errors.length === 0, [...page._errors, ...ru._errors].join(' | '))
  await ru.context().close()

  const sm = await fetch(`${BASE}/sitemap.xml`).then((r) => r.text())
  const robots = await fetch(`${BASE}/robots.txt`).then((r) => r.text())
  check('Sitemap: every page in both languages with hreflang; robots.txt points to it', /\/ru\/cases\/<\/loc>/.test(sm) && /hreflang="ru"/.test(sm) && /Sitemap: https:\/\/neuronium\.ai\/sitemap\.xml/.test(robots), sm.length)
}

const browser = await chromium.launch(LAUNCH)
try {
  await landing(browser)
  await pages(browser)
  await layoutPass(browser)
} finally {
  await browser.close()
}

const passed = results.filter((r) => r.ok).length
const md = [
  '# Browser report',
  '',
  `${passed} / ${results.length} checks passed — ${new Date().toISOString().slice(0, 10)}, production build, headless Chromium.`,
  '',
  ...results.map((r) => `- ${r.ok ? '✅' : '❌'} ${r.name}${r.ok ? '' : `\n  \`${r.detail.replace(/\n/g, ' / ')}\``}`),
  '',
].join('\n')
fs.mkdirSync('docs/validation', { recursive: true })
fs.writeFileSync('docs/validation/browser-report.md', md)
fs.writeFileSync('docs/validation/browser-report.json', JSON.stringify({ passed, total: results.length, results }, null, 2))
console.log(`\n${passed} / ${results.length} checks passed`)
process.exit(passed === results.length ? 0 : 1)
