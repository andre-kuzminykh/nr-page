import type { SlideMeta } from '../data/slides'
import { L } from '../i18n/lang'

/**
 * The AI Knowledge Management page: its blocks, in order, with the light for each and the menu
 * section it belongs to.
 */
export const KM_SLIDES: SlideMeta[] = [
  { id: 'overview', label: L('AI Knowledge Management', 'ИИ-управление знаниями'), light: { x: 0.72, y: 0.4, radius: 0.58, energy: 1.05, spread: 1.0 } },
  { id: 'how', label: L('How it works', 'Как это работает'), nav: 'how', light: { x: 0.2, y: 0.5, radius: 0.5, energy: 0.8, spread: 1.05 } },
  { id: 'cases', label: L('Use cases', 'Сценарии'), nav: 'cases', light: { x: 0.24, y: 0.32, radius: 0.5, energy: 0.6, spread: 1.1 } },
  { id: 'pricing', label: L('Pricing', 'Цены'), nav: 'pricing', light: { x: 0.5, y: 1.08, radius: 0.55, energy: 0.6, spread: 1.15 } },
  { id: 'start', label: L('Ask your company', 'Спросите свою компанию'), nav: 'start', light: { x: 0.5, y: 0.56, radius: 0.62, energy: 1.25, spread: 0.78 } },
]

export const KM_NAV = [
  { key: 'how', label: L('How it works', 'Как это работает'), target: 'how' },
  { key: 'cases', label: L('Use cases', 'Сценарии'), target: 'cases' },
  { key: 'pricing', label: L('Pricing', 'Цены'), target: 'pricing' },
  { key: 'start', label: L('Contacts', 'Контакты'), target: 'start' },
]
