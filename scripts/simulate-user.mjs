// Simulated visitors: they browse the built landing the way people do — a trackpad on a laptop, swipes on a
// phone, the keyboard alone — and every step is recorded with a screenshot and what was expected.
// The product, Knowledge Management and FormSubmit are stood in for, so nothing leaves the machine.
//
// Usage:  npm run build && npm run preview
//         BASE_URL=http://127.0.0.1:4173/ npm run simulate
// Output: validation/walkthrough/*.jpg and docs/validation/user-walkthrough.md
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
const OUT = path.resolve('validation/walkthrough')
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })
const LAUNCH = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const steps = []
const errors = []
let shot = 0
const at = (id) => SLIDES.findIndex((s) => s.id === id)
const idx = (p) => p.evaluate(() => Number(document.querySelector('.slide[data-state="active"]')?.dataset.slide ?? -1))

async function step(page, who, action, expect, ok, detail = '') {
  const file = `${String(++shot).padStart(3, '0')}-${who}.jpg`
  await page.screenshot({ path: path.join(OUT, file), type: 'jpeg', quality: 74 })
  steps.push({ who, action, expect, ok: !!ok, detail, file })
  console.log(`${ok ? '✓' : '✗'} [${who}] ${action} → ${expect}${detail ? ` (${detail})` : ''}`)
}

async function open(browser, opts, who) {
  const ctx = await browser.newContext(opts)
  for (const host of ['https://platform.neuronium.ai', 'https://management.neuronium.ai'])
    await ctx.route(`${host}/**`, (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><title>Stand-in</title><p>Stand-in</p>' }))
  await ctx.route('https://formsubmit.co/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"success":"true"}' }))
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(`${who}: ${e.message}`))
  page.on('console', (m) => m.type() === 'error' && errors.push(`${who}: ${m.text()}`))
  return page
}

/** A trackpad flick: a burst of wheel events that decays, as a real gesture does, timed by the events themselves. */
async function flick(page, dir = 1) {
  page._cdp ??= await page.context().newCDPSession(page)
  const { width, height } = page.viewportSize()
  const t0 = Date.now()
  for (let i = 0; i < 60; i++) {
    const wait = t0 + i * 16 - Date.now()
    if (wait > 0) await sleep(wait)
    await page._cdp.send('Input.dispatchMouseEvent', {
      type: 'mouseWheel',
      x: Math.round(width * 0.5),
      y: Math.round(height * 0.2),
      deltaX: 0,
      deltaY: dir * Math.max(1, 70 * Math.exp(-i / 14)),
      timestamp: (t0 + i * 16) / 1000,
    })
  }
}

/** Does something that leaves the page, waits for where it lands, and comes back. */
async function leave(page, act, want) {
  const [url] = await Promise.all([page.waitForURL(want, { timeout: 6000 }).then(() => page.url()).catch(() => ''), act()])
  return url
}

const browser = await chromium.launch(LAUNCH)

/* ---------- 1. a laptop and a trackpad ---------- */
{
  const page = await open(browser, { viewport: { width: 1440, height: 900 } }, 'desktop')
  await page.goto(`${BASE}/`, { waitUntil: 'load' })
  await sleep(1600)
  await step(page, 'desktop', 'Opens neuronium.ai', 'The hero: NEURONIUM, the line, the bar typing a task', (await idx(page)) === 0)

  const task = await leave(
    page,
    async () => {
      await page.click('.hero__bar .prompt__input')
      await page.keyboard.type('Prepare the board meeting pack')
      await page.keyboard.press('Enter')
    },
    /platform\.neuronium\.ai/,
  )
  await step(page, 'desktop', 'Writes a task into the hero bar and sends it', 'The platform opens with the task', /task=Prepare%20the%20board/.test(task), task)
  await page.goto(`${BASE}/`, { waitUntil: 'load' })
  await sleep(1400)

  for (let i = 1; i < SLIDES.length; i++) {
    await flick(page, 1)
    await sleep(1150)
    const now = await idx(page)
    await step(page, 'desktop', `One flick down`, `Exactly one block on: ${SLIDES[i].label}`, now === i, `at ${now}`)
  }

  // AI employees: search, pick, ask
  await page.goto(`${BASE}/#employees`, { waitUntil: 'load' })
  await sleep(1400)
  await page.fill('.ae__search input', 'meeting')
  await page.keyboard.press('Enter')
  await sleep(900)
  const picked = await page.evaluate(() => ({ name: document.querySelector('.ae__name')?.textContent, n: document.querySelectorAll('.ae-pt .pt__cell.is-match').length }))
  await step(page, 'desktop', 'Searches the table for “meeting” and presses Enter', 'The first match is chosen, its name and interface beside the table', picked.n > 0 && !!picked.name, JSON.stringify(picked))
  const ask = await leave(
    page,
    async () => {
      await page.click('.ae__card .prompt__input')
      await page.keyboard.type('Chase the unpaid invoices from October')
      await page.keyboard.press('Enter')
    },
    /neuronium\.ai/,
  )
  await step(page, 'desktop', 'Writes into the chosen AI employee’s bar', 'The product opens at that AI employee with the task', /(employee=|km\?q=)/.test(ask) && /Chase%20the%20unpaid/.test(ask), ask)

  // a case
  await page.goto(`${BASE}/#cases`, { waitUntil: 'load' })
  await sleep(1500)
  const first = page.locator('.cs-item:not([aria-hidden])').first()
  if (await first.count()) {
    let title = ''
    // pointing at a row holds it; then the card stands still for the click
    const box = await first.boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await sleep(700)
    const still = await first.boundingBox()
    await Promise.all([page.waitForURL(/\/cases\/[a-z0-9-]+\/$/, { timeout: 6000 }).catch(() => {}), page.mouse.click(still.x + still.width / 2, still.y + still.height / 3)])
    await sleep(900)
    const h1 = (await page.locator('h1').first().textContent())?.trim() ?? ''
    title = h1
    await step(page, 'desktop', 'Points at the flowing cases and opens one', 'The row holds; a case page opens', /\/cases\/[a-z0-9-]+\/$/.test(page.url()) && !!h1, `${title}`)
  }

  // pricing → trial
  await page.goto(`${BASE}/#pricing`, { waitUntil: 'load' })
  await sleep(1400)
  await page.locator('.pr-plan').nth(2).locator('[data-units="100"]').click()
  await sleep(300)
  const team = await page.locator('.pr-plan').nth(2).locator('.pr-plan__num').textContent()
  const trial = await leave(page, () => page.locator('.pr-plan').nth(2).locator('.pr-plan__cta').click(), /platform\.neuronium\.ai/)
  await step(page, 'desktop', 'Picks Team at 100 workforce units and starts the trial', '$1,330 a month; the platform opens with plan=team&workforce=100', team === '1,330' && /plan=team&workforce=100/.test(trial), `${team} · ${trial}`)

  // write to us
  await page.goto(`${BASE}/#pricing`, { waitUntil: 'load' })
  await sleep(1300)
  await page.locator('.pr-plan').nth(3).locator('.pr-plan__cta').click()
  await sleep(400)
  await page.fill('.cw__card input[name="contact"]', 'ops@example.com')
  await page.fill('.cw__card textarea', 'About 300 people, three offices.')
  await page.click('.cw__send')
  await sleep(900)
  const done = await page.evaluate(() => document.querySelector('.cw__done')?.textContent ?? '')
  await step(page, 'desktop', 'Contact sales on Enterprise, fills the card and sends', 'Sent; the reply goes to ops@example.com', /ops@example\.com/.test(done), done)
  await page.context().close()
}

/* ---------- 2. a phone and a thumb ---------- */
{
  const page = await open(browser, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, 'phone')
  await page.goto(`${BASE}/`, { waitUntil: 'load' })
  await sleep(1600)
  const cdp = await page.context().newCDPSession(page)
  const swipe = async (y0, y1, x = 195) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] })
    for (let k = 1; k <= 5; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + ((y1 - y0) * k) / 5 }] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  for (let i = 1; i < SLIDES.length; i++) {
    let tries = 0
    while (tries < 4 && (await idx(page)) === i - 1) {
      // like a thumb: start on the block, not on a text field (a swipe that starts in a field belongs to it)
      const y0 = await page.evaluate(() => {
        for (const y of [700, 760, 620, 520, 420]) {
          const el = document.elementFromPoint(195, y)
          if (el && !el.closest('input, textarea, [data-no-swipe]')) return y
        }
        return 700
      })
      await swipe(y0, Math.max(80, y0 - 340))
      await sleep(1250)
      tries++
    }
    const now = await idx(page)
    const side = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    await step(page, 'phone', `Swipes up`, `${SLIDES[i].label}, no sideways scroll`, now === i && side <= 0 && tries <= 2, `${tries} swipe(s)`)
  }
  await page.goto(`${BASE}/#employees`, { waitUntil: 'load' })
  await sleep(1400)
  await page.locator('.ae__chip').nth(4).tap()
  await sleep(500)
  await page.locator('.ae__row .pt__cell').nth(3).tap()
  await sleep(900)
  const ph = await page.evaluate(() => ({ name: document.querySelector('.ae__name')?.textContent, chips: document.querySelector('.ae__chip.is-on')?.textContent }))
  await step(page, 'phone', 'Taps the Sales chip, then its fourth element', '44 · Sq, Personalized Sequences, with its bar', ph.name === 'Personalized Sequences' && /Sales/.test(ph.chips ?? ''), JSON.stringify(ph))
  await page.getByRole('button', { name: 'Open menu' }).tap()
  await sleep(500)
  await Promise.all([page.waitForURL(/\/ru\//, { timeout: 6000 }).catch(() => {}), page.locator('#nav-sheet .lang a', { hasText: 'RU' }).tap()])
  await sleep(1300)
  const ru = await page.evaluate(() => ({ lang: document.documentElement.lang, name: document.querySelector('.slide[data-state="active"]')?.innerText.slice(0, 80) }))
  await step(page, 'phone', 'Opens the menu and taps RU', 'The same block in Russian, at /ru/', ru.lang === 'ru' && /\/ru\//.test(page.url()), page.url())
  await page.evaluate(() => localStorage.removeItem('nr:lang'))
  await page.context().close()
}

/* ---------- 3. the keyboard alone ---------- */
{
  const page = await open(browser, { viewport: { width: 1280, height: 800 } }, 'keyboard')
  await page.goto(`${BASE}/`, { waitUntil: 'load' })
  await sleep(1400)
  await page.keyboard.press('PageDown')
  await sleep(900)
  await step(page, 'keyboard', 'PageDown', 'The next block: the AI Superagent', (await idx(page)) === 1)
  await page.keyboard.press('PageDown')
  await sleep(900)
  await step(page, 'keyboard', 'PageDown again', 'AI Employees', (await idx(page)) === at('employees'))
  // into the table: the first element takes focus; arrows move across it
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab')
    if (await page.evaluate(() => !!document.activeElement?.closest('.ae-pt .pt__cell'))) break
  }
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowRight')
  await sleep(700)
  const k = await page.evaluate(() => ({ focus: document.activeElement?.getAttribute('data-n'), name: document.querySelector('.ae__name')?.textContent }))
  await step(page, 'keyboard', 'Tabs into the table, presses ↓ and →', 'Element 12 · Cs is chosen and focused; its card follows', k.focus === '12' && !!k.name, JSON.stringify(k))
  await page.keyboard.press('End')
  await sleep(400)
  const end = await page.evaluate(() => document.activeElement?.getAttribute('data-n'))
  await step(page, 'keyboard', 'End inside the table', 'The last element of the row (20 · Rv); the deck stays', end === '20' && (await idx(page)) === at('employees'), `focus ${end}`)
  await page.keyboard.press('Escape')
  await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur())
  await page.keyboard.press('End')
  await sleep(1000)
  await step(page, 'keyboard', 'End outside the table', 'The last block', (await idx(page)) === SLIDES.length - 1, `block ${await idx(page)}`)
  await page.context().close()
}

await browser.close()

const passed = steps.filter((s) => s.ok).length
const md = [
  '# Simulated visitors',
  '',
  `${passed} / ${steps.length} steps behaved as expected — ${new Date().toISOString().slice(0, 10)}, production build, headless Chromium.`,
  errors.length ? `\nErrors: ${errors.length}\n\n${errors.slice(0, 10).map((e) => `- \`${e}\``).join('\n')}` : '\nNo errors in the console.',
  '',
  '| # | Who | Did | Expected | OK |',
  '|---|---|---|---|---|',
  ...steps.map((s, i) => `| ${i + 1} | ${s.who} | ${s.action} | ${s.expect}${s.detail ? ` — ${s.detail.replace(/\|/g, '/')}` : ''} | ${s.ok ? '✅' : '❌'} |`),
  '',
].join('\n')
fs.mkdirSync('docs/validation', { recursive: true })
fs.writeFileSync('docs/validation/user-walkthrough.md', md)
console.log(`\n${passed} / ${steps.length} steps · ${errors.length} console errors`)
process.exit(passed === steps.length && !errors.length ? 0 : 1)
