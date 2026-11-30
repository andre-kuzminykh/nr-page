import { ArrowUpRight } from 'lucide-react'
import { artOf, symbolOf, toneOf, type CaseCardData } from '../../data/cases'
import { caseUrl } from '../../config/links'
import { Art } from './Art'

/**
 * One case: its picture, and its title under it; it opens the case's page. `hidden` marks the copy
 * that closes a flowing row's loop (it is skipped by Tab and screen readers).
 */
export function CaseCard({ c, i, hidden = false }: { c: CaseCardData; i: number; hidden?: boolean }) {
  const art = artOf(c.n)
  const quiet = hidden ? { 'aria-hidden': true, tabIndex: -1 } : {}
  return (
    <a className="cs-item" href={caseUrl(c.id)} {...quiet}>
      <span className={`cs-pic cs-pic--${toneOf(i)}`}>
        <span className="cs-glow" />
        <Art art={art} sym={symbolOf(c.n)} />
        <span className="cs-el mono" aria-hidden="true">
          {c.n} · {symbolOf(c.n)}
        </span>
      </span>
      <span className="cs-cap">
        <span className="cs-title">{c.title}</span>
        <span className="cs-go">
          <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
        </span>
      </span>
    </a>
  )
}
