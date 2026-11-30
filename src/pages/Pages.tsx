import { ArrowRight, ArrowUpRight, Menu, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { BrandIcon } from '../components/Brand/BrandIcon'
import { ContactWidget } from '../components/Contact/ContactWidget'
import { FAMILY } from '../components/Element/Element'
import { EmployeeUI } from '../components/EmployeeUI/EmployeeUI'
import { LangSwitch } from '../components/Nav/LangSwitch'
import '../components/Nav/Nav.css'
import { Prompt } from '../components/Prompt/Prompt'
import { useDemo } from '../components/Prompt/useDemo'
import { DEPARTMENT_ICON } from '../components/ui/icons'
import { GITHUB_URL, caseUrl, casesUrl, employeeHref, employeeUrl, platformHref } from '../config/links'
import { loadSearch, type SearchRow } from '../data/content'
import { DEPARTMENTS, deptName, rowOf } from '../data/departments'
import { INDUSTRIES, industryName, sizeName } from '../data/industries'
import { L, loc, num } from '../i18n/lang'
import { prepare, search } from '../lib/search'
import { SiteFoot } from '../slides/Final/FinalSlide'
import { PricingPlans } from '../slides/Pricing/PricingSlide'
import type { CaseBrief, CaseData, CasesData, FeatureData, PageData } from './data'
import './pages.css'

const fam = (n: number) => ({ '--fam': FAMILY[rowOf(n)] }) as CSSProperties

/** Motion starts once the page is in the browser (the first draw matches the page made ahead of time). */
function useLive() {
  const [live, setLive] = useState(false)
  useEffect(() => {
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) setLive(true)
  }, [])
  return live
}

/* ---------- the frame of every page ---------- */
function SiteHeader({ path }: { path: string }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const items = [
    { href: loc('/#context'), label: L('Platform', 'Платформа') },
    { href: loc('/#employees'), label: L('AI Employees', 'ИИ-сотрудники') },
    { href: loc('/cases/'), label: L('Cases', 'Кейсы'), on: path.startsWith('/cases') },
    { href: loc('/#pricing'), label: L('Pricing', 'Цены') },
    { href: loc('/#start'), label: L('Contacts', 'Контакты') },
  ]
  const cta = { label: L('Open AI OS', 'Открыть ИИ-ОС'), href: platformHref() }
  return (
    <div className={`page__bar ${scrolled ? 'is-scrolled' : ''}`}>
      <header className="nav nav--page">
        <a className="nav__brand" href={loc('/')} aria-label={L('Neuronium — home', 'Нейроний — на главную')}>
          <span className="nav__logo" aria-hidden="true">
            Nr
          </span>
        </a>
        <nav className="nav__menu" aria-label={L('Main', 'Разделы')}>
          {items.map((it) => (
            <a key={it.href} className={`nav__item ${it.on ? 'is-active' : ''}`} href={it.href} aria-current={it.on ? 'page' : undefined}>
              {it.label}
            </a>
          ))}
        </nav>
        <div className="nav__end">
          <LangSwitch path={path} />
          <a className="nav__oss" href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label={L('Open source on GitHub', 'Открытый код на GitHub')}>
            <BrandIcon brand="github" size={15} />
            <span>{L('Open source', 'Открытый код')}</span>
          </a>
          <a className="nav__cta" href={cta.href}>
            {cta.label}
            <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="nav__burger"
            aria-expanded={open}
            aria-label={open ? L('Close menu', 'Закрыть меню') : L('Open menu', 'Открыть меню')}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={20} strokeWidth={1.6} /> : <Menu size={20} strokeWidth={1.6} />}
          </button>
        </div>
        {open && (
          <div className="nav__sheet" role="dialog" aria-modal="true" aria-label={L('Menu', 'Меню')}>
            <nav className="nav__sheet-main">
              {items.map((it, k) => (
                <a key={it.href} className={`nav__sheet-item ${it.on ? 'is-active' : ''}`} style={{ '--i': k } as CSSProperties} href={it.href}>
                  {it.label}
                </a>
              ))}
            </nav>
            <LangSwitch path={path} />
            <a className="btn btn--primary nav__sheet-cta" href={cta.href}>
              {cta.label}
              <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
            </a>
          </div>
        )}
      </header>
    </div>
  )
}

function Shell({ path, children }: { path: string; children: ReactNode }) {
  return (
    <div className="page" data-shown>
      <div className="page__light" aria-hidden="true" />
      <SiteHeader path={path} />
      <main className="page__main" id="main">
        {children}
      </main>
      <div className="page__foot">
        <SiteFoot />
      </div>
      <ContactWidget />
    </div>
  )
}

/** An element tile: number and symbol in the department's colour. */
function El({ n, symbol, size = 'md' }: { n: number; symbol: string; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={`pg-el pg-el--${size}`} style={fam(n)} aria-hidden="true">
      <span className="pg-el__n">{n}</span>
      <span className="pg-el__sym">{symbol}</span>
    </span>
  )
}

/** A bar that types requests by itself, then invites the visitor; sending opens the product. */
function DemoBar({ asks, n, live, label, goEmpty = false }: { asks: string[]; n: number; live: boolean; label: string; goEmpty?: boolean }) {
  const demo = useDemo(Math.max(1, asks.length), { live, shown: true, after: 1600 })
  return (
    <Prompt
      {...demo.bar}
      label={label}
      placeholder={L('Describe your task', 'Опишите задачу')}
      href={employeeHref(n)}
      text={asks.length ? asks[demo.k] : undefined}
      live={live}
      delay={demo.k === 0 ? 900 : 500}
      goEmpty={goEmpty}
    />
  )
}

function CaseList({ list }: { list: CaseBrief[] }) {
  return (
    <ul className="pg-cases">
      {list.map((c) => (
        <li key={c.id}>
          <a className="pg-case" href={caseUrl(c.id)} style={fam(c.n)}>
            <span className="pg-case__meta mono">
              {industryName(c.industry)}
            </span>
            <span className="pg-case__title">{c.title}</span>
            <span className="pg-case__who">{c.who}</span>
            <ArrowUpRight className="pg-case__go" size={16} strokeWidth={1.8} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  )
}

/* ---------- one AI employee ---------- */
function FeaturePage({ d, path }: { d: FeatureData; path: string }) {
  const live = useLive()
  const { f } = d
  const dept = DEPARTMENTS[rowOf(f.n)]
  const Icon = DEPARTMENT_ICON[dept.id]
  return (
    <Shell path={path}>
      <section className="pg-hero fp-hero" style={fam(f.n)}>
        <div className="fp-hero__text">
          <p className="pg-kicker">
            <Icon size={14} strokeWidth={1.7} aria-hidden="true" />
            <a href={loc('/#employees')}>{deptName(dept)}</a>
            <span className="mono">{L(`${f.n} of 100`, `${f.n} из 100`)}</span>
          </p>
          <div className="fp-title">
            <El n={f.n} symbol={f.symbol} size="lg" />
            <h1 className="pg-h1">{f.name}</h1>
          </div>
          <p className="pg-lead fp-line">{f.line}</p>
          <div className="fp-bar">
            <DemoBar asks={f.asks} n={f.n} live={live} label={L(`A request to ${f.name}`, `Запрос: ${f.name}`)} />
          </div>
          {f.tools.length > 0 && (
            <ul className="fp-tools" aria-label={L('Works with', 'Работает с')}>
              {f.tools.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="fp-hero__ui">
          <EmployeeUI n={f.n} live={live} className="fp-ui" />
          <p className="fp-ui__note mono">{L('Interface preview · sample data', 'Пример интерфейса · данные для примера')}</p>
        </div>
      </section>

      <section className="pg-sec fp-about">
        <h2 className="pg-h2">{L('What it does', 'Что делает')}</h2>
        <p className="pg-text">{f.about}</p>
      </section>

      {f.how.length > 0 && (
        <section className="pg-sec">
          <h2 className="pg-h2">{L('How it works', 'Как это работает')}</h2>
          <ol className="pg-steps" style={fam(f.n)}>
            {f.how.map((s, i) => (
              <li key={i}>
                <span className="pg-steps__n mono">{String(i + 1).padStart(2, '0')}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {d.cases.length > 0 && (
        <section className="pg-sec">
          <div className="pg-sec__head">
            <h2 className="pg-h2">{L('Cases', 'Кейсы')}</h2>
            <a className="more" href={`${casesUrl()}?n=${f.n}`}>
              {L('Search all cases', 'Искать во всех кейсах')}
              <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
            </a>
          </div>
          <CaseList list={d.cases} />
        </section>
      )}

      <section className="pg-sec">
        <h2 className="pg-h2">{L(`Also in ${dept.name}`, `Ещё в отделе «${deptName(dept)}»`)}</h2>
        <ul className="fp-sibs">
          {d.siblings.map((s) => (
            <li key={s.n}>
              <a href={employeeUrl(s.n)}>
                <El n={s.n} symbol={s.symbol} size="sm" />
                <span>{s.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="pg-sec pg-pricing pr" data-shown>
        <h2 className="pg-h2">{L('Pricing', 'Цены')}</h2>
        <PricingPlans />
      </section>

      <section className="pg-end" style={fam(f.n)}>
        <h2 className="pg-h1 pg-end__title">{L(`Put ${f.name} to work`, `Поручите работу: ${f.name}`)}</h2>
        <div className="pg-end__bar">
          <DemoBar asks={[]} n={f.n} live={false} label={L(`A request to ${f.name}`, `Запрос: ${f.name}`)} goEmpty />
        </div>
      </section>
    </Shell>
  )
}

/* ---------- one case ---------- */
function CasePage({ d, path }: { d: CaseData; path: string }) {
  const live = useLive()
  const { c, f } = d
  const dept = DEPARTMENTS[rowOf(c.n)]
  return (
    <Shell path={path}>
      <article className="pg-hero cp" style={fam(c.n)}>
        <nav className="pg-crumbs" aria-label={L('Breadcrumbs', 'Навигация')}>
          <a href={casesUrl()}>{L('Cases', 'Кейсы')}</a>
          <span aria-hidden="true">/</span>
          <a href={`${casesUrl()}?n=${c.n}`}>{f.name}</a>
        </nav>
        <p className="pg-kicker mono">
          {industryName(c.industry)} · {sizeName(c.size)}
        </p>
        <h1 className="pg-h1 cp-title">{c.title}</h1>
        <p className="cp-who">{c.who}</p>

        <div className="cp-grid">
          <section className="cp-block">
            <h2 className="cp-h">{L('The problem', 'Задача')}</h2>
            <p className="pg-text">{c.problem}</p>
          </section>
          <section className="cp-block cp-solve">
            <h2 className="cp-h">
              {L('How it gets solved', 'Как решается')}
              <a className="cp-by" href={employeeUrl(c.n)}>
                <El n={c.n} symbol={f.symbol} size="sm" />
                {f.name}
              </a>
            </h2>
            <ol className="pg-steps">
              {c.steps.map((s, i) => (
                <li key={i}>
                  <span className="pg-steps__n mono">{String(i + 1).padStart(2, '0')}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </section>
          <section className="cp-block cp-outcome">
            <h2 className="cp-h">{L('What changes', 'Что меняется')}</h2>
            <p className="pg-text">{c.outcome}</p>
          </section>
        </div>

        <section className="cp-try">
          <h2 className="cp-h">{L('Try it on your own business', 'Попробуйте на своём бизнесе')}</h2>
          <DemoBar asks={[c.ask]} n={c.n} live={live} label={L(`A request to ${f.name}`, `Запрос: ${f.name}`)} />
          <p className="cp-try__note">
            {L(`It opens ${f.name} in Neuronium with this request.`, `Откроет «${f.name}» в Нейронии с этим запросом.`)}{' '}
            <a href={employeeUrl(c.n)}>
              {L(`About ${f.name}`, `Подробнее: ${f.name}`)} <ArrowRight size={13} strokeWidth={1.8} aria-hidden="true" />
            </a>
          </p>
        </section>
      </article>

      {d.related.length > 0 && (
        <section className="pg-sec">
          <h2 className="pg-h2">{L('Similar cases', 'Похожие кейсы')}</h2>
          <CaseList list={d.related} />
        </section>
      )}

      <p className="pg-sec cp-dept">
        {L('Department:', 'Отдел:')} <a href={loc('/#employees')}>{deptName(dept)}</a>
        <span aria-hidden="true"> · </span>
        <a href={loc('/#pricing')}>{L('Plans from $19 a month, with a free trial', 'Тарифы от $19 в месяц, с бесплатным периодом')}</a>
      </p>
    </Shell>
  )
}

/* ---------- the search ---------- */
function CasesPage({ d, path, directory }: { d: CasesData; path: string; directory: string }) {
  const [q, setQ] = useState('')
  const [n, setN] = useState(0)
  const [dept, setDept] = useState('')
  const [ind, setInd] = useState('')
  const [rows, setRows] = useState<SearchRow[] | null>(null)
  const [shownCount, setShownCount] = useState(30)
  const input = useRef<HTMLInputElement>(null)

  // the address keeps the search: /cases/?q=…&n=…&d=…&i=…
  useEffect(() => {
    const u = new URLSearchParams(window.location.search)
    setQ(u.get('q') ?? '')
    setN(Number(u.get('n')) || 0)
    setDept(u.get('d') ?? '')
    setInd(u.get('i') ?? '')
    loadSearch().then(setRows).catch(() => setRows([]))
    window.setTimeout(() => input.current?.focus({ preventScroll: true }), 60)
  }, [])
  useEffect(() => {
    const u = new URLSearchParams()
    if (q.trim()) u.set('q', q.trim())
    if (n) u.set('n', String(n))
    if (dept) u.set('d', dept)
    if (ind) u.set('i', ind)
    const s = u.toString()
    history.replaceState(null, '', window.location.pathname + (s ? `?${s}` : ''))
    setShownCount(30)
  }, [q, n, dept, ind])

  const names = useMemo(() => new Map(d.employees.map((e) => [e.n, e.name])), [d.employees])
  const docs = useMemo(() => (rows ? prepare(rows, (k) => names.get(k) ?? '', industryName) : null), [rows, names])
  const filtering = !!(q.trim() || n || dept || ind)
  const results = useMemo(() => {
    if (!docs || !rows || !filtering) return null
    const base = q.trim() ? search(docs, q) : rows
    return base.filter((r) => (!n || r[1] === n) && (!dept || DEPARTMENTS[rowOf(r[1])].id === dept) && (!ind || r[2] === ind))
  }, [docs, rows, q, n, dept, ind, filtering])

  useEffect(() => {
    document.documentElement.classList.toggle('is-searching', filtering)
  }, [filtering])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    input.current?.blur()
  }
  const employees = dept ? d.employees.filter((e) => DEPARTMENTS[rowOf(e.n)].id === dept) : d.employees

  return (
    <Shell path={path}>
      <section className="pg-hero cx">
        <h1 className="pg-h1">{L('Cases', 'Кейсы')}</h1>
        <p className="pg-lead">
          {L(
            `${num(d.count)} real situations — ten for each of the 100 AI employees. Describe yours and see how it gets solved.`,
            `${num(d.count)} рабочих ситуаций — по десять на каждого из 100 ИИ-сотрудников. Опишите свою и посмотрите, как она решается.`,
          )}
        </p>
        <form className="cx-find" role="search" onSubmit={submit}>
          <Search size={20} strokeWidth={1.7} aria-hidden="true" />
          <label htmlFor="cx-q" className="sr-only">
            {L('Describe your problem', 'Опишите свою задачу')}
          </label>
          <input
            id="cx-q"
            ref={input}
            type="search"
            value={q}
            maxLength={200}
            enterKeyHint="search"
            autoComplete="off"
            placeholder={L('Describe your problem in your own words…', 'Опишите свою задачу своими словами…')}
            onChange={(e) => setQ(e.target.value)}
          />
          {q && (
            <button type="button" className="cx-find__x" onClick={() => setQ('')} aria-label={L('Clear', 'Очистить')}>
              <X size={16} strokeWidth={1.8} />
            </button>
          )}
        </form>
        <div className="cx-filters">
          <div className="cx-depts" role="group" aria-label={L('Department', 'Отдел')}>
            <button type="button" aria-pressed={!dept} onClick={() => setDept('')}>
              {L('All', 'Все')}
            </button>
            {DEPARTMENTS.map((dp, r) => (
              <button
                key={dp.id}
                type="button"
                aria-pressed={dept === dp.id}
                style={{ '--fam': FAMILY[r] } as CSSProperties}
                onClick={() => {
                  setDept(dept === dp.id ? '' : dp.id)
                  setN(0)
                }}
              >
                {deptName(dp)}
              </button>
            ))}
          </div>
          <div className="cx-selects">
            <label>
              <span className="sr-only">{L('AI employee', 'ИИ-сотрудник')}</span>
              <select value={n} onChange={(e) => setN(Number(e.target.value))}>
                <option value={0}>{L('Every AI employee', 'Все ИИ-сотрудники')}</option>
                {employees.map((e) => (
                  <option key={e.n} value={e.n}>
                    {e.n} · {e.symbol} — {e.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">{L('Business', 'Бизнес')}</span>
              <select value={ind} onChange={(e) => setInd(e.target.value)}>
                <option value="">{L('Every business', 'Любой бизнес')}</option>
                {INDUSTRIES.map((i) => (
                  <option key={i} value={i}>
                    {industryName(i)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </section>

      <section className="pg-sec cx-results" aria-live="polite">
        {results && (
          <>
            <p className="cx-count mono">
              {results.length
                ? L(`${num(results.length)} ${results.length === 1 ? 'case' : 'cases'}`, `Найдено: ${num(results.length)}`)
                : L('Nothing matches yet. Try other words — or write to us, and we will describe your case.', 'Пока ничего не нашлось. Попробуйте другие слова — или напишите нам, и мы разберём ваш случай.')}
            </p>
            <CaseList
              list={results.slice(0, shownCount).map((r) => ({ id: r[0], n: r[1], industry: r[2], title: r[3], who: r[4] }))}
            />
            {results.length > shownCount && (
              <button type="button" className="more cx-more" onClick={() => setShownCount((k) => k + 30)}>
                {L('Show more', 'Показать ещё')} <span className="mono">{num(results.length - shownCount)}</span>
              </button>
            )}
          </>
        )}
      </section>

      {/* every case, by department and AI employee: made once, ahead of time; hidden while searching */}
      <section className="pg-sec cx-dir" aria-label={L('All cases by AI employee', 'Все кейсы по ИИ-сотрудникам')}>
        <h2 className="pg-h2">{L('All cases by AI employee', 'Все кейсы по ИИ-сотрудникам')}</h2>
        <div className="cx-dir__body" dangerouslySetInnerHTML={{ __html: directory }} />
      </section>
    </Shell>
  )
}

function Missing({ path }: { path: string }) {
  return (
    <Shell path={path}>
      <section className="pg-hero">
        <h1 className="pg-h1">{L('Not here', 'Здесь ничего нет')}</h1>
        <p className="pg-lead">
          <a href={loc('/')}>{L('Back to Neuronium', 'Вернуться на главную')}</a>
        </p>
      </section>
    </Shell>
  )
}

/** One of the pages, by its data. `directory` — the case directory under the search (HTML). */
export function PageApp({ data, path, directory = '' }: { data: PageData; path: string; directory?: string }) {
  if (data.kind === 'feature') return <FeaturePage d={data} path={path} />
  if (data.kind === 'case') return <CasePage d={data} path={path} />
  if (data.kind === 'cases') return <CasesPage d={data} path={path} directory={directory} />
  return <Missing path={path} />
}
