/**
 * The content of the 100 AI employees and their cases, as the site reads it: built per language by
 * scripts/build-content.mjs from src/data/content (docs/CONTENT-GUIDE.md). The landing loads it after
 * it has drawn, in its own language only; the pages rendered ahead of time get theirs inline.
 */
import { lang, type Lang } from '../i18n/lang'

export interface Feature {
  n: number
  symbol: string
  /** the product's id (registry.ts) — also the page's address */
  id: string
  dept: string
  name: string
  /** two lines under the title */
  line: string
  about: string
  how: string[]
  /** requests the bar types by itself */
  asks: string[]
  tools: string[]
  /** written in the content (otherwise the English line of departments.ts stands in) */
  ready: boolean
}

export interface CaseItem {
  id: string
  n: number
  industry: string
  size: 'solo' | 'small' | 'mid' | 'large'
  title: string
  who: string
  problem: string
  steps: string[]
  outcome: string
  ask: string
  tags: string[]
}

/** A case for the search: id, AI employee, industry, title, who, problem, tags. */
export type SearchRow = [string, number, string, string, string, string, string]

export interface Featured {
  id: string
  n: number
  industry: string
  title: string
}

const pickDefault = <T,>(m: { default: T }) => m.default

export const loadFeatures = (l: Lang = lang()): Promise<Feature[]> =>
  (l === 'ru' ? import('./generated/features.ru.json') : import('./generated/features.en.json')).then(pickDefault) as Promise<Feature[]>

/** Every case in full — only the dev server needs it (built pages carry their own case). */
export const loadCases = (l: Lang = lang()): Promise<CaseItem[]> =>
  import.meta.env.DEV
    ? ((l === 'ru' ? import('./generated/cases.ru.json') : import('./generated/cases.en.json')).then(pickDefault) as Promise<CaseItem[]>)
    : Promise.resolve([])

export const loadSearch = (l: Lang = lang()): Promise<SearchRow[]> =>
  (l === 'ru' ? import('./generated/search.ru.json') : import('./generated/search.en.json')).then(pickDefault) as Promise<SearchRow[]>

export const loadFeatured = (l: Lang = lang()): Promise<Featured[]> =>
  (l === 'ru' ? import('./generated/featured.ru.json') : import('./generated/featured.en.json')).then(pickDefault) as Promise<Featured[]>
