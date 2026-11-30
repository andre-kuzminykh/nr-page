import { ArrowRight, Search, X } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { FAMILY } from '../../components/Element/Element'
import { EmployeeUI } from '../../components/EmployeeUI/EmployeeUI'
import { Prompt } from '../../components/Prompt/Prompt'
import { useDemo } from '../../components/Prompt/useDemo'
import { useDeck, type SlideProps } from '../../components/SlideController/DeckContext'
import { DEPARTMENT_ICON } from '../../components/ui/icons'
import { employeeHref, employeeUrl } from '../../config/links'
import { loadFeatures, type Feature } from '../../data/content'
import { AI_EMPLOYEES, DEPARTMENTS, deptName, employeeByN, rowOf, type DepartmentId } from '../../data/departments'
import { useInterval } from '../../hooks/useInterval'
import { L } from '../../i18n/lang'
import { onFocusEmployee } from '../../lib/events'
import { ANSWER_MS, KnowledgeSearch } from '../Department/panels/knowledge'
import './Employees.css'

const d = (ms: number) => ({ '--d': ms }) as CSSProperties
/** Until someone picks an element, the block walks one AI employee of each department. */
const TOUR = [1, 12, 22, 32, 44, 51, 61, 74, 87, 99]
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ё/g, 'е')

/* ---------- the content of the 100, loaded once after the landing has drawn ---------- */
let cache: Feature[] | null = null
let pending: Promise<Feature[]> | null = null
function useFeatures(): Feature[] | null {
  const [f, setF] = useState<Feature[] | null>(cache)
  useEffect(() => {
    if (cache) return
    pending ??= loadFeatures().then((x) => (cache = x))
    let alive = true
    pending.then((x) => alive && setF(x)).catch(() => {})
    return () => {
      alive = false
    }
  }, [])
  return f
}

/** The content of one AI employee, or what the table itself knows until the content has arrived. */
function featureOf(all: Feature[] | null, n: number): Feature {
  const found = all?.[n - 1]
  if (found) return found
  const e = employeeByN(n)
  return { n, symbol: e.symbol, id: '', dept: e.department, name: e.name, line: e.description, about: e.description, how: [], asks: [], tools: [], ready: false }
}

/**
 * The bar of an AI employee: its requests type themselves and are sent, then “Try it yourself”.
 * On the tour it plays one request and hands over to the next AI employee.
 */
function EmployeeBar({ f, live, shown, tour, onNext }: { f: Feature; live: boolean; shown: boolean; tour: boolean; onNext: () => void }) {
  const asks = f.asks.length ? f.asks : [L(`Help me with ${f.name.toLowerCase()}`, `Помоги с задачей: ${f.name.toLowerCase()}`)]
  const demo = useDemo(tour ? 1 : asks.length, { live, shown, after: 1500 })
  const next = useRef(onNext)
  next.current = onNext
  useEffect(() => {
    if (tour && demo.bar.tryIt && !demo.own) next.current()
  }, [tour, demo.bar.tryIt, demo.own])
  return (
    <Prompt
      {...demo.bar}
      label={L(`A request to ${f.name}`, `Запрос: ${f.name}`)}
      placeholder={L(`Ask ${f.name}`, `Запрос — ${f.name}`)}
      href={employeeHref(f.n)}
      text={asks[demo.k]}
      live={live}
      delay={500}
    />
  )
}

/**
 * 100 AI employees as one periodic table — Neuronium is element 0 — and beside it the chosen one at work:
 * its name, what it does in two lines, its piece of interface and its bar. The bar types the AI employee's
 * own requests; what the visitor writes there opens the product at that AI employee. Until the visitor
 * picks an element, the block walks one AI employee of each department. Search by name (English or
 * Russian), symbol, number, department or tool. On a phone: the departments as chips, their ten elements,
 * and the chosen one below.
 */
export function EmployeesSlide({ active, shown }: SlideProps) {
  const { reducedMotion } = useDeck()
  const feats = useFeatures()
  const live = active && !reducedMotion
  const [sel, setSel] = useState(1)
  const [tour, setTour] = useState(true)
  const [, setAt] = useState(0)
  const [query, setQuery] = useState('')
  const [hover, setHover] = useState<number | null>(null)
  const [round, setRound] = useState(0)
  const [held, setHeld] = useState(false)
  const hoverT = useRef(0)
  const cells = useRef<(HTMLButtonElement | null)[]>([])

  // leaving the block starts the tour over next time
  useEffect(() => {
    if (!shown) {
      setTour(true)
      setAt(0)
      setSel(TOUR[0])
      setQuery('')
      setHover(null)
      setRound(0)
    }
  }, [shown])

  useEffect(
    () =>
      onFocusEmployee((n) => {
        setTour(false)
        setSel(n)
      }),
    [],
  )

  const nextOnTour = useCallback(() => {
    setAt((a) => {
      const k = (a + 1) % TOUR.length
      setSel(TOUR[k])
      return k
    })
  }, [])

  // Knowledge Management shows its own answers, one every ANSWER_MS; on the tour it hands over after one
  const shownN = hover ?? sel
  const isKm = shownN === 1
  useInterval(() => setRound((r) => r + 1), isKm && live && !held ? ANSWER_MS : null)
  useEffect(() => {
    if (tour && isKm && round > 0) nextOnTour()
    // only when a round ends on the tour
  }, [round])

  const pick = (n: number) => {
    setTour(false)
    setHover(null)
    setSel(n)
    setRound(0)
  }

  /* search: names in both languages, symbol, number, department, tools */
  const q = norm(query.trim())
  const matches = useMemo(() => {
    if (!q) return null
    return new Set(
      AI_EMPLOYEES.filter((e) => {
        const f = featureOf(feats, e.n)
        const hay = norm([e.name, f.name, e.description, f.line, f.about, f.asks.join(' '), deptName(e.department), e.department, f.tools.join(' ')].join(' '))
        return hay.includes(q) || norm(e.symbol) === q || String(e.n) === q
      }).map((e) => e.n),
    )
  }, [q, feats])
  useEffect(() => {
    if (matches && matches.size && !matches.has(sel)) pick(Math.min(...matches))
  }, [matches])

  const onHover = (n: number) => (e: ReactPointerEvent) => {
    if (e.pointerType !== 'mouse') return
    window.clearTimeout(hoverT.current)
    hoverT.current = window.setTimeout(() => setHover(n), 140)
  }
  const offHover = () => {
    window.clearTimeout(hoverT.current)
    hoverT.current = window.setTimeout(() => setHover(null), 220)
  }

  const onGridKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement
    if (!t.dataset.n) return
    const n = Number(t.dataset.n)
    const col = (n - 1) % 10
    let next: number | null = null
    if (e.key === 'ArrowRight') next = Math.min(100, n + 1)
    if (e.key === 'ArrowLeft') next = Math.max(1, n - 1)
    if (e.key === 'ArrowDown') next = n + 10 <= 100 ? n + 10 : n
    if (e.key === 'ArrowUp') next = n - 10 >= 1 ? n - 10 : n
    if (e.key === 'Home') next = n - col
    if (e.key === 'End') next = n - col + 9
    if (next === null) return
    e.preventDefault()
    pick(next)
    cells.current[next]?.focus()
  }

  const cur = employeeByN(shownN)
  const f = featureOf(feats, shownN)
  const row = rowOf(shownN)
  const dept = DEPARTMENTS[row]
  const DeptIcon = DEPARTMENT_ICON[dept.id]
  const phoneDept: DepartmentId = DEPARTMENTS[rowOf(sel)].id

  const table = (
    <div className="pt ae-pt" role="group" aria-label={L('Periodic table of 100 AI employees', 'Таблица 100 ИИ-сотрудников')} onKeyDown={onGridKey} data-own-keys>
      <div className="pt__line pt__line--head rv" style={d(160)}>
        <span className="pt__zero" title={L('Neuronium — the system they all run on', 'Нейроний — система, на которой работают все')}>
          <span className="pt__n">0</span>
          <span className="pt__sym">Nr</span>
        </span>
        <span className="pt__zero-text">
          <b>Neuronium</b> · {L('element zero', 'нулевой элемент')}
        </span>
      </div>
      {DEPARTMENTS.map((dp, r) => {
        const Icon = DEPARTMENT_ICON[dp.id]
        const rowMatches = matches ? dp.members.filter((m) => matches.has(m.n)).length : null
        return (
          <div key={dp.id} className={`pt__line ${rowOf(sel) === r ? 'is-row' : ''}`} style={{ '--fam': FAMILY[r] } as CSSProperties}>
            <button
              type="button"
              className={`pt__label ${rowMatches === 0 ? 'is-dim' : ''} ${row === r ? 'is-active' : ''}`}
              onClick={() => pick(dp.members[0].n)}
              aria-label={L(`${dp.name}: 10 AI employees`, `${deptName(dp)}: 10 ИИ-сотрудников`)}
            >
              <Icon size={14} strokeWidth={1.6} aria-hidden="true" />
              <span className="pt__label-name">{deptName(dp)}</span>
              {rowMatches !== null && rowMatches > 0 && <span className="pt__label-count mono">{rowMatches}</span>}
            </button>
            {dp.members.map((m, c) => {
              const isSel = m.n === sel
              const dim = matches ? !matches.has(m.n) : false
              const mf = featureOf(feats, m.n)
              return (
                <button
                  key={m.n}
                  type="button"
                  ref={(el) => {
                    cells.current[m.n] = el
                  }}
                  data-n={m.n}
                  data-name={mf.name}
                  className={`pt__cell ${isSel ? 'is-sel' : ''} ${dim ? 'is-dim' : ''} ${matches && !dim ? 'is-match' : ''} ${tour && isSel ? 'is-tour' : ''}`}
                  style={{ '--w': r + c, '--c': c } as CSSProperties}
                  tabIndex={isSel ? 0 : -1}
                  aria-pressed={isSel}
                  aria-label={`${m.n}, ${m.symbol}: ${mf.name} — ${deptName(dp)}`}
                  onClick={() => pick(m.n)}
                  onPointerEnter={onHover(m.n)}
                  onPointerLeave={offHover}
                >
                  <span className="pt__n">{m.n}</span>
                  <span className="pt__sym">{m.symbol}</span>
                </button>
              )
            })}
          </div>
        )
      })}
    </div>
  )

  return (
    <div className="slide__frame ae" style={{ '--fam': FAMILY[row] } as CSSProperties}>
      {/* ---------- the table ---------- */}
      <div className="ae__nav">
        <p className="ae__kicker mono rv" style={d(0)}>
          {L('100 AI employees · 10 departments', '100 ИИ-сотрудников · 10 отделов')}
        </p>
        <div className="emp__search ae__search rv" style={d(80)}>
          <Search size={15} strokeWidth={1.7} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setQuery('')
              if (e.key === 'Enter' && matches?.size) pick(Math.min(...matches))
            }}
            placeholder={L('Find an AI employee: sales, Gmail, Sq…', 'Найти ИИ-сотрудника: продажи, Gmail, Sq…')}
            aria-label={L('Search AI employees', 'Поиск ИИ-сотрудников')}
          />
          {matches && <span className={`emp__count mono ${matches.size ? '' : 'is-none'}`}>{matches.size}</span>}
          {query && (
            <button type="button" className="emp__clear" onClick={() => setQuery('')} aria-label={L('Clear search', 'Очистить поиск')}>
              <X size={14} strokeWidth={1.8} />
            </button>
          )}
        </div>

        <div className="ae__table">{table}</div>

        {/* phones: the departments as chips, then the chosen department's ten elements */}
        <div className="ae__chips" role="group" aria-label={L('Departments', 'Отделы')}>
          {DEPARTMENTS.map((dp, r) => {
            const Icon = DEPARTMENT_ICON[dp.id]
            const n = matches ? dp.members.filter((m) => matches.has(m.n)).length : null
            return (
              <button
                key={dp.id}
                type="button"
                className={`ae__chip ${phoneDept === dp.id ? 'is-on' : ''} ${n === 0 ? 'is-dim' : ''}`}
                style={{ '--fam': FAMILY[r] } as CSSProperties}
                aria-pressed={phoneDept === dp.id}
                onClick={() => pick(dp.members[0].n)}
              >
                <Icon size={13} strokeWidth={1.7} aria-hidden="true" />
                {deptName(dp)}
                {n ? <span className="mono">{n}</span> : null}
              </button>
            )
          })}
        </div>
        <div className="ae__row" style={{ '--fam': FAMILY[rowOf(sel)] } as CSSProperties}>
          {DEPARTMENTS[rowOf(sel)].members.map((m, c) => (
            <button
              key={m.n}
              type="button"
              className={`pt__cell ${m.n === sel ? 'is-sel' : ''} ${matches && !matches.has(m.n) ? 'is-dim' : ''}`}
              style={{ '--w': c, '--c': c } as CSSProperties}
              aria-pressed={m.n === sel}
              aria-label={`${m.n}, ${m.symbol}: ${featureOf(feats, m.n).name}`}
              onClick={() => pick(m.n)}
            >
              <span className="pt__n">{m.n}</span>
              <span className="pt__sym">{m.symbol}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ---------- the chosen AI employee at work ---------- */}
      <article className="ae__card" aria-live="polite" aria-label={f.name}>
        <div className="ae__id rv" style={d(120)}>
          <span className="ae__el" aria-hidden="true">
            <span className="ae__el-n">{cur.n}</span>
            <span className="ae__el-sym">{cur.symbol}</span>
          </span>
          <span className="ae__dept">
            <DeptIcon size={13} strokeWidth={1.7} aria-hidden="true" />
            {deptName(dept)}
          </span>
          <span className="ae__of mono">{L(`${cur.n} of 100`, `${cur.n} из 100`)}</span>
        </div>
        <h2 key={`t${shownN}`} className="ae__name">
          {f.name}
        </h2>
        <p key={`l${shownN}`} className="ae__line">
          {f.line}
        </p>

        <div className={`ae__work ${isKm ? 'is-km' : ''}`}>
          {isKm ? (
            <div className="ae__km">
              <KnowledgeSearch sel={1} live={live} round={round} hold={setHeld} />
            </div>
          ) : (
            <>
              <EmployeeUI key={`p${shownN}`} n={shownN} live={live} />
              <div className="ae__bar">
                <EmployeeBar key={`b${shownN}-${tour ? 't' : 'o'}`} f={f} live={live && hover === null} shown={shown} tour={tour} onNext={nextOnTour} />
              </div>
            </>
          )}
        </div>

        <a className="more ae__more" href={employeeUrl(shownN)}>
          {L(`About ${f.name}`, `Подробнее: ${f.name}`)}
          <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
        </a>
      </article>
    </div>
  )
}
