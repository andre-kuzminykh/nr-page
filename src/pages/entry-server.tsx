/**
 * Renders the pages ahead of time (scripts/prerender.mjs runs it after the build): every AI employee's
 * page, every case's page and the case search, in English and in Russian. Each comes with its own title,
 * description, canonical address and its twin in the other language.
 */
import { renderToString } from 'react-dom/server'
import { caseUrl, employeeUrl } from '../config/links'
import type { CaseItem, Feature } from '../data/content'
import casesEn from '../data/generated/cases.en.json'
import casesRu from '../data/generated/cases.ru.json'
import featuresEn from '../data/generated/features.en.json'
import featuresRu from '../data/generated/features.ru.json'
import { L, loc, setLang, type Lang } from '../i18n/lang'
import { buildData, directoryHtml, routeOf, type PageData } from './data'
import { PageApp } from './Pages'

const F: Record<Lang, Feature[]> = { en: featuresEn as Feature[], ru: featuresRu as Feature[] }
const C: Record<Lang, CaseItem[]> = { en: casesEn as CaseItem[], ru: casesRu as CaseItem[] }
const SITE = 'https://neuronium.ai'

/** Every page to make, in both languages (Knowledge Management keeps its own page). */
export function paths(): string[] {
  const out: string[] = []
  for (const l of ['en', 'ru'] as Lang[]) {
    setLang(l)
    out.push(loc('/cases/'))
    for (const c of C[l]) out.push(loc(`/cases/${c.id}/`))
    for (const f of F[l]) if (f.n !== 1) out.push(loc(`/ai-employees/${f.id}/`))
  }
  return [...new Set(out)]
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const cut = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…`)

function meta(data: PageData, bare: string, l: Lang): { title: string; description: string } {
  if (data.kind === 'case')
    return {
      title: `${data.c.title} — ${L('Neuronium cases', 'кейсы Нейрония')}`,
      description: cut(`${data.c.problem} ${L('How', 'Как')} ${data.f.name} ${L('solves it.', 'решает эту задачу.')}`, 170),
    }
  if (data.kind === 'feature')
    return {
      title: `${data.f.name} — ${L('AI employee', 'ИИ-сотрудник')} · ${L('Neuronium', 'Нейроний')}`,
      description: cut(`${data.f.line} ${data.f.about}`, 170),
    }
  if (data.kind === 'cases')
    return {
      title: L('Cases — how 100 AI employees solve real business problems · Neuronium', 'Кейсы — как 100 ИИ-сотрудников решают задачи бизнеса · Нейроний'),
      description: L(
        'Describe your problem and see how it gets solved: sales, support, HR, marketing, finance, development and more — ten cases for each AI employee.',
        'Опишите свою задачу и посмотрите, как она решается: продажи, поддержка, HR, маркетинг, финансы, разработка и другое — по десять кейсов на каждого ИИ-сотрудника.',
      ),
    }
  void bare
  void l
  return { title: L('Not found — Neuronium', 'Не найдено — Нейроний'), description: '' }
}

/** One page: its markup, its <head> and the data the browser picks it up with. */
export function render(path: string): { html: string; head: string; data: string; lang: Lang; ok: boolean } {
  const l: Lang = /^\/ru(\/|$)/.test(path) ? 'ru' : 'en'
  setLang(l)
  const bare = path.replace(/^\/ru(?=\/|$)/, '') || '/'
  const data = buildData(routeOf(bare), F[l], C[l])
  const directory = data.kind === 'cases' ? directoryHtml(F[l], C[l], caseUrl, employeeUrl) : ''
  const html = renderToString(<PageApp data={data} path={bare} directory={directory} />)
  const m = meta(data, bare, l)
  const en = `${SITE}${loc(bare, 'en')}`
  const ru = `${SITE}${loc(bare, 'ru')}`
  const self = l === 'ru' ? ru : en
  const head = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<link rel="canonical" href="${self}" />`,
    `<link rel="alternate" hreflang="en" href="${en}" />`,
    `<link rel="alternate" hreflang="ru" href="${ru}" />`,
    `<link rel="alternate" hreflang="x-default" href="${en}" />`,
    `<meta property="og:type" content="${data.kind === 'case' ? 'article' : 'website'}" />`,
    `<meta property="og:url" content="${self}" />`,
    `<meta property="og:site_name" content="Neuronium" />`,
    `<meta property="og:locale" content="${l === 'ru' ? 'ru_RU' : 'en_US'}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:card" content="summary" />`,
  ].join('\n    ')
  return { html, head, data: JSON.stringify(data).replace(/</g, '\\u003c'), lang: l, ok: data.kind !== 'missing' }
}
