import { ArrowUpRight, Search } from 'lucide-react'
import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from 'react'
import { useDeck, type SlideProps } from '../../components/SlideController/DeckContext'
import { casesUrl } from '../../config/links'
import { loadFeatured, loadSearch } from '../../data/content'
import type { CaseCardData } from '../../data/cases'
import meta from '../../data/generated/meta.json'
import { L, num } from '../../i18n/lang'
import { CaseCard } from './CaseCard'
import './Cases.css'

const d = (ms: number) => ({ '--d': ms }) as CSSProperties
const ROWS = 2
/** A row holds at least this many cards before it loops, so it always runs past the window. */
const MIN_RUN = 8
/** Fewer cases than this stand still in one row instead of flowing (one case never repeats itself). */
const MIN_FLOW = 3

/**
 * The cases of each flowing row. With many cases the rows share them out; with few, each row
 * shows them all, starting from a different one. Then the run repeats until it is long enough.
 * `own` counts the cards of a row that are its own (the rest repeat): only those take focus, so
 * every case is reached once by Tab.
 */
function rows(list: CaseCardData[]): { run: CaseCardData[]; own: number }[] {
  const split = list.length >= 12
  return Array.from({ length: ROWS }, (_, r) => {
    let run = split ? list.filter((_, i) => i % ROWS === r) : list.map((_, i) => list[(i + r * Math.ceil(list.length / 2)) % list.length])
    const own = split || r === 0 ? run.length : 0
    while (run.length && run.length < MIN_RUN) run = run.concat(run)
    return { run, own }
  })
}

/**
 * Cases: they flow by in two rows, one each way — a picture and a title each; a card opens its case.
 * Above them, a search: the visitor describes their own problem and lands on every case that matches.
 * With `n` (an AI employee's page) only its cases flow by, and “All cases” opens the search filtered by it.
 */
export function CasesSlide({ active, n, title }: SlideProps & { n?: number; title?: string }) {
  const { reducedMotion } = useDeck()
  const [list, setList] = useState<CaseCardData[]>([])
  const [q, setQ] = useState('')

  useEffect(() => {
    let alive = true
    const got = n
      ? loadSearch().then((all) => all.filter((r) => r[1] === n).map((r) => ({ id: r[0], n: r[1], industry: r[2], title: r[3] })))
      : loadFeatured()
    got.then((x) => alive && setList(x)).catch(() => {})
    return () => {
      alive = false
    }
  }, [n])

  const still = list.length < MIN_FLOW
  const runs = useMemo(() => (still ? [{ run: list, own: list.length }] : rows(list)), [list, still])
  const all = n ? `${casesUrl()}?n=${n}` : casesUrl()

  const search = (e: FormEvent) => {
    e.preventDefault()
    window.location.assign(casesUrl(q) + (n ? `&n=${n}` : ''))
  }

  return (
    <div className={`slide__frame cs ${active && !reducedMotion ? 'is-live' : ''} ${still ? 'is-still' : ''}`}>
      <div className="cs__head">
        <h2 className="h2 cs__title">
          <span className="mask" style={d(40)}>
            <span>{title ?? L('Cases', 'Кейсы')}</span>
          </span>
        </h2>
        <form className="cs-find rv" style={d(200)} onSubmit={search} role="search">
          <Search size={16} strokeWidth={1.7} aria-hidden="true" />
          <label className="sr-only" htmlFor="cs-find">
            {L('Describe your problem', 'Опишите свою задачу')}
          </label>
          <input
            id="cs-find"
            type="search"
            value={q}
            maxLength={200}
            enterKeyHint="search"
            placeholder={L('Describe your problem — e.g. “leads go cold after the demo”', 'Опишите задачу — например, «клиенты пропадают после демо»')}
            onChange={(e) => setQ(e.target.value)}
          />
          <button type="submit" className="cs-find__go">
            {L('Find', 'Найти')}
          </button>
        </form>
      </div>

      {list.length > 0 && (
        <div className="cs__rows">
          {runs.map(({ run, own }, r) => (
            <div key={r} className={`cs-row rv ${r % 2 ? 'is-back' : ''}`} style={{ '--d': 300 + r * 140, '--items': run.length } as CSSProperties}>
              <div className="cs-track">
                {(still ? [0] : [0, 1]).map((copy) => run.map((c, i) => <CaseCard key={`${copy}-${i}-${c.id}`} c={c} i={i + r} hidden={copy === 1 || i >= own} />))}
              </div>
            </div>
          ))}
        </div>
      )}

      <a className="more cs-all rv" style={d(520)} href={all}>
        {n ? L('All its cases', 'Все его кейсы') : L('All cases', 'Все кейсы')}
        <span className="cs-all__n">{n ? list.length || '' : meta.cases ? num(meta.cases) : ''}</span>
        <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
      </a>
    </div>
  )
}
