import { Check, MessageCircle, Sparkles, X } from 'lucide-react'
import { useState, type CSSProperties, type KeyboardEvent } from 'react'
import type { SlideProps } from '../../components/SlideController/DeckContext'
import { SALES_URL, trialHref } from '../../config/links'
import { PLANS, UNIT_MEANS, unitsLabel, workforcePrice, type Plan } from '../../data/pricing'
import { L, num } from '../../i18n/lang'
import { openContact } from '../../lib/events'
import './Pricing.css'

const d = (ms: number) => ({ '--d': ms }) as CSSProperties

/**
 * An amount's mark: three bars of a meter, one lit for the smallest amount, all three for the largest.
 * The unlit bars stay faintly drawn, so every mark has the same width and sits right by its number.
 */
function Level({ n }: { n: number }) {
  return (
    <svg className="pr-meter" width="13" height="12" viewBox="0 0 13 12" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <rect key={i} className={i < n ? 'is-lit' : ''} x={i * 5} y={8 - i * 4} width="3" height={4 + i * 4} rx="1" />
      ))}
    </svg>
  )
}

/** A plan: its name, its price for the chosen amount of AI workforce, who it is for, the amounts, what it includes, one button. */
function PlanCard({ p, k }: { p: Plan; k: number }) {
  const amounts = p.units ?? []
  const [units, setUnits] = useState<number | undefined>(p.first ?? amounts[0])
  const price = units ? workforcePrice(units) : p.price
  const at = units ? amounts.indexOf(units) : 0

  // ← → move between the amounts, as in any group of options
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const next = amounts[(at + step + amounts.length) % amounts.length]
    setUnits(next)
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-units="${next}"]`)?.focus()
  }

  const items: { label: string; off: boolean; unit?: boolean }[] = [
    ...(units ? [{ label: unitsLabel(units), off: false, unit: true }] : []),
    ...p.includes().map((x) => (typeof x === 'string' ? { label: x, off: false } : { label: x.not, off: true })),
  ]

  return (
    <article className={`pr-plan rv ${p.featured ? 'is-featured' : ''}`} style={d(220 + k * 90)}>
      <h3 className="pr-plan__name">{p.name}</h3>
      <p className="pr-plan__price" aria-live="polite">
        {price === undefined ? (
          <span className="pr-plan__num pr-plan__num--word">{L('Contact us', 'По запросу')}</span>
        ) : (
          <>
            <span className="pr-plan__cur">$</span>
            <span key={price} className="pr-plan__num">
              {num(price)}
            </span>
            <span className="pr-plan__per">{L('/ month', '/ мес')}</span>
          </>
        )}
      </p>
      <p className="pr-plan__line">{p.line()}</p>

      {amounts.length ? (
        <div className="pr-level">
          <div
            className="pr-tiers"
            role="radiogroup"
            aria-label={`${p.name}: ${L('AI workforce', 'рабочие силы')}`}
            style={{ '--n': amounts.length, '--i': at } as CSSProperties}
            onKeyDown={onKey}
            data-own-keys
          >
            <span className="pr-tiers__ink" aria-hidden="true" />
            {amounts.map((u, i) => (
              <button
                key={u}
                type="button"
                role="radio"
                data-units={u}
                aria-checked={u === units}
                aria-label={unitsLabel(u)}
                tabIndex={u === units ? 0 : -1}
                className={`pr-tiers__opt ${u === units ? 'is-on' : ''}`}
                onClick={() => setUnits(u)}
              >
                <Level n={i + 1} />
                <span className="pr-tiers__l">{u}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        // keeps the cards' lists level with each other
        <div className="pr-level is-blank" aria-hidden="true" />
      )}

      <ul className="pr-plan__list">
        {items.map((item) =>
          item.off ? (
            <li key={item.label} className="is-off">
              <X size={14} strokeWidth={2.2} aria-hidden="true" />
              <span className="sr-only">{L('Not included: ', 'Не входит: ')}</span>
              {item.label}
            </li>
          ) : (
            <li key={item.label} className={item.unit ? 'is-unit' : undefined} title={item.unit ? UNIT_MEANS() : undefined}>
              <Check size={14} strokeWidth={2.2} aria-hidden="true" />
              {item.label}
            </li>
          ),
        )}
      </ul>

      {p.cta === 'trial' ? (
        <a className="btn pr-plan__cta" href={trialHref(p.id, units)}>
          <Sparkles size={16} strokeWidth={1.8} aria-hidden="true" />
          <span>{L('Start Free Trial', 'Попробовать бесплатно')}</span>
        </a>
      ) : SALES_URL ? (
        <a className="btn pr-plan__cta" href={SALES_URL}>
          <MessageCircle size={16} strokeWidth={1.8} aria-hidden="true" />
          <span>{L('Contact sales', 'Связаться с нами')}</span>
        </a>
      ) : (
        // no sales page: the widget in the corner opens, already about this plan
        <button type="button" className="btn pr-plan__cta" onClick={() => openContact(L(`${p.name} plan`, `Тариф ${p.name}`))}>
          <MessageCircle size={16} strokeWidth={1.8} aria-hidden="true" />
          <span>{L('Contact sales', 'Связаться с нами')}</span>
        </button>
      )}
    </article>
  )
}

/** The four plans, and what one unit of AI workforce is — on the landing and on every page. */
export function PricingPlans() {
  return (
    <>
      <div className="pr__plans">
        {PLANS.map((p, k) => (
          <PlanCard key={p.id} p={p} k={k} />
        ))}
      </div>
      <p className="pr__note rv" style={d(620)}>
        {UNIT_MEANS()} {L('Billed monthly.', 'Оплата помесячно.')}
      </p>
    </>
  )
}

/** Own key; Pro and Team, each with the AI workforce chosen inside the card; and Enterprise, priced with you. */
export function PricingSlide(_: SlideProps) {
  return (
    <div className="slide__frame pr">
      <h2 className="h2 pr__title">
        <span className="mask" style={d(40)}>
          <span>{L('Pricing', 'Цены')}</span>
        </span>
      </h2>
      <PricingPlans />
    </div>
  )
}
