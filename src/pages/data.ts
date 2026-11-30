/**
 * The pages besides the two decks — every AI employee's page, every case's page and the case search —
 * and what each needs to be drawn. scripts/prerender.mjs renders each one ahead of time with this data
 * (and puts the data into the page, so the browser picks the page up without a second request); the dev
 * server builds the same data in the browser.
 */
import type { CaseItem, Feature } from '../data/content'
import { DEPARTMENTS, deptName } from '../data/departments'
import { industryName } from '../data/industries'
import { L } from '../i18n/lang'

export type Route = { kind: 'feature'; id: string } | { kind: 'case'; id: string } | { kind: 'cases' } | { kind: 'missing' }

/** The page an address shows (the address without /ru). */
export function routeOf(path: string): Route {
  const p = path.replace(/^\/ru(?=\/|$)/, '') || '/'
  let m = p.match(/^\/ai-employees\/([a-z0-9-]+)\/?$/)
  if (m) return { kind: 'feature', id: m[1] }
  m = p.match(/^\/cases\/([a-z0-9-]+)\/?$/)
  if (m) return { kind: 'case', id: m[1] }
  if (/^\/cases\/?$/.test(p)) return { kind: 'cases' }
  return { kind: 'missing' }
}

export interface Brief {
  n: number
  symbol: string
  name: string
  id: string
}
export interface CaseBrief {
  id: string
  n: number
  title: string
  who: string
  industry: string
}

export interface FeatureData {
  kind: 'feature'
  f: Feature
  cases: CaseBrief[]
  /** the other nine of its department */
  siblings: Brief[]
}
export interface CaseData {
  kind: 'case'
  c: CaseItem
  f: Feature
  related: CaseBrief[]
}
export interface CasesData {
  kind: 'cases'
  count: number
  /** the AI employees, for the filter */
  employees: Brief[]
}
export type PageData = FeatureData | CaseData | CasesData | { kind: 'missing' }

const brief = (f: Feature): Brief => ({ n: f.n, symbol: f.symbol, name: f.name, id: f.id })
const caseBrief = (c: CaseItem): CaseBrief => ({ id: c.id, n: c.n, title: c.title, who: c.who, industry: c.industry })

export function buildData(route: Route, features: Feature[], cases: CaseItem[]): PageData {
  if (route.kind === 'feature') {
    const f = features.find((x) => x.id === route.id)
    if (!f || f.n === 1) return { kind: 'missing' }
    const row = Math.floor((f.n - 1) / 10)
    return {
      kind: 'feature',
      f,
      cases: cases.filter((c) => c.n === f.n).map(caseBrief),
      siblings: features.filter((x) => Math.floor((x.n - 1) / 10) === row && x.n !== f.n).map(brief),
    }
  }
  if (route.kind === 'case') {
    const c = cases.find((x) => x.id === route.id)
    if (!c) return { kind: 'missing' }
    const f = features[c.n - 1]
    const same = cases.filter((x) => x.n === c.n && x.id !== c.id).slice(0, 3)
    const near = cases.filter((x) => x.industry === c.industry && x.n !== c.n && Math.floor((x.n - 1) / 10) !== Math.floor((c.n - 1) / 10))
    // three more from the same business, from other departments, spread out
    const step = Math.max(1, Math.floor(near.length / 3))
    const more = [0, 1, 2].map((k) => near[(k * step + c.n) % Math.max(1, near.length)]).filter(Boolean)
    return { kind: 'case', c, f, related: [...same, ...more].filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i).map(caseBrief) }
  }
  if (route.kind === 'cases') return { kind: 'cases', count: cases.length, employees: features.map(brief) }
  return { kind: 'missing' }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Every case, by department and AI employee — plain links under the search on /cases/. It is HTML made
 * once (the browser keeps it as it is), so the page stays light and every case is one click from search engines.
 */
export function directoryHtml(features: Feature[], cases: CaseItem[], href: (id: string) => string, employeeHref: (n: number) => string): string {
  const by = new Map<number, CaseItem[]>()
  for (const c of cases) by.set(c.n, [...(by.get(c.n) ?? []), c])
  return DEPARTMENTS.map((d, r) => {
    const name = deptName(d)
    const items = d.members
      .map((m) => {
        const f = features[m.n - 1]
        const list = by.get(m.n) ?? []
        if (!list.length) return ''
        return `<details class="cx-dir__emp"><summary><span class="cx-dir__el">${m.n} · ${esc(m.symbol)}</span>${esc(f?.name ?? m.name)}<span class="cx-dir__n">${list.length}</span></summary><ul>${list
          .map((c) => `<li><a href="${href(c.id)}">${esc(c.title)}</a><span>${esc(industryName(c.industry))}</span></li>`)
          .join('')}</ul><a class="cx-dir__more" href="${employeeHref(m.n)}">${esc(L('About', 'Подробнее:'))} ${esc(f?.name ?? m.name)} →</a></details>`
      })
      .join('')
    if (!items) return ''
    return `<section class="cx-dir__dept" style="--fam:${FAM[r]}"><h3>${esc(name)}</h3>${items}</section>`
  }).join('')
}

const FAM = ['#8b55f6', '#a24cf5', '#b944f3', '#cf3fe0', '#e23fc0', '#ef43a3', '#f44f8a', '#f66173', '#f8745f', '#f9894b']
