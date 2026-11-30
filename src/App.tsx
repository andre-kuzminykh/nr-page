import type { ComponentType } from 'react'
import { ContactWidget } from './components/Contact/ContactWidget'
import { Deck } from './components/Deck/Deck'
import { TopNav } from './components/Nav/TopNav'
import type { SlideProps } from './components/SlideController/DeckContext'
import { SLIDES, type SlideMeta } from './data/slides'
import { L } from './i18n/lang'
import { CasesSlide } from './slides/Cases/CasesSlide'
import { ContextSlide } from './slides/Context/ContextSlide'
import { CustomSlide } from './slides/Custom/CustomSlide'
import { DepartmentSlide } from './slides/Department/DepartmentSlide'
import { EmployeesSlide } from './slides/Employees/EmployeesSlide'
import { FinalSlide } from './slides/Final/FinalSlide'
import { HeroSlide } from './slides/Hero/HeroSlide'
import { PricingSlide } from './slides/Pricing/PricingSlide'

const COMPONENTS: Record<string, ComponentType<SlideProps>> = {
  hero: HeroSlide,
  context: ContextSlide,
  employees: EmployeesSlide,
  custom: CustomSlide,
  cases: CasesSlide,
  pricing: PricingSlide,
  start: FinalSlide,
}

const render = (s: SlideMeta, p: SlideProps) => {
  if (s.department) return <DepartmentSlide department={s.department} {...p} />
  const Component = COMPONENTS[s.id]
  return <Component {...p} />
}

const title = (s: SlideMeta, i: number) =>
  i === 0 ? L('Neuronium — AI Operating System', 'Нейроний — ИИ-операционная система') : `${s.label} — ${L('Neuronium', 'Нейроний')}`

/** The landing: its blocks, in the deck. */
export function App() {
  return (
    <Deck slides={SLIDES} render={render} nav={<TopNav />} title={title} skip={{ to: 'context', label: L('Skip to the platform', 'К платформе') }}>
      <ContactWidget />
    </Deck>
  )
}
