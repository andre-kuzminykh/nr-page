import type { ComponentType } from 'react'
import { ContactWidget } from '../components/Contact/ContactWidget'
import { Deck } from '../components/Deck/Deck'
import { TopNav } from '../components/Nav/TopNav'
import type { SlideProps } from '../components/SlideController/DeckContext'
import { homeUrl } from '../config/links'
import type { SlideMeta } from '../data/slides'
import { CasesSlide } from '../slides/Cases/CasesSlide'
import { PricingSlide } from '../slides/Pricing/PricingSlide'
import { L } from '../i18n/lang'
import { KmEnd, KmHow, KmOverview } from './Blocks'
import { KM_NAV, KM_SLIDES } from './slides'

/** The landing's Cases block, with only this AI employee's cases; “All cases” opens the search filtered by it. */
const KmCases = (p: SlideProps) => <CasesSlide {...p} n={1} title={L('Use cases', 'Сценарии')} />

const BLOCKS: Record<string, ComponentType<SlideProps>> = {
  overview: KmOverview,
  how: KmHow,
  cases: KmCases,
  pricing: PricingSlide,
  start: KmEnd,
}

const render = (s: SlideMeta, p: SlideProps) => {
  const Block = BLOCKS[s.id]
  return <Block {...p} />
}

const title = (s: SlideMeta, i: number) =>
  i === 0
    ? L('AI Knowledge Management — Neuronium', 'ИИ-управление знаниями — Нейроний')
    : `${s.label} — ${L('AI Knowledge Management', 'ИИ-управление знаниями')}`

/** The AI Knowledge Management page: a deck of its own, with the landing's motion, menu and light. */
export function KmApp() {
  return (
    <Deck
      slides={KM_SLIDES}
      render={render}
      nav={<TopNav slides={KM_SLIDES} items={KM_NAV} home={homeUrl()} />}
      title={title}
      skip={{ to: 'how', label: L('Skip to how it works', 'К тому, как это работает') }}
    >
      <ContactWidget />
    </Deck>
  )
}
