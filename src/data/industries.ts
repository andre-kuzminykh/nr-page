/** The businesses the cases come from (docs/CONTENT-GUIDE.md → industry), in both languages. */
import { L } from '../i18n/lang'

export const INDUSTRIES = [
  'saas',
  'ecommerce',
  'retail',
  'agency',
  'consulting',
  'finance',
  'healthcare',
  'education',
  'manufacturing',
  'logistics',
  'realestate',
  'hospitality',
  'legal',
  'media',
  'recruiting',
  'services',
] as const
export type Industry = (typeof INDUSTRIES)[number]

const NAMES: Record<Industry, [string, string]> = {
  saas: ['Software & SaaS', 'IT и SaaS'],
  ecommerce: ['E-commerce', 'Интернет-магазины'],
  retail: ['Retail', 'Розница'],
  agency: ['Agencies', 'Агентства'],
  consulting: ['Consulting & services', 'Консалтинг и услуги'],
  finance: ['Finance & accounting', 'Финансы и бухгалтерия'],
  healthcare: ['Healthcare & clinics', 'Медицина и клиники'],
  education: ['Education', 'Образование'],
  manufacturing: ['Manufacturing', 'Производство'],
  logistics: ['Logistics', 'Логистика'],
  realestate: ['Real estate & construction', 'Недвижимость и стройка'],
  hospitality: ['Restaurants & hotels', 'Рестораны и отели'],
  legal: ['Legal', 'Юристы'],
  media: ['Media & creators', 'Медиа и блогеры'],
  recruiting: ['Recruiting', 'Рекрутинг'],
  services: ['Local services', 'Локальный сервис'],
}

export const industryName = (id: string): string => {
  const n = NAMES[id as Industry]
  return n ? L(n[0], n[1]) : id
}

const SIZES: Record<string, [string, string]> = {
  solo: ['Solo', 'Один человек'],
  small: ['Up to 20 people', 'До 20 человек'],
  mid: ['21–250 people', '21–250 человек'],
  large: ['250+ people', '250+ человек'],
}
export const sizeName = (id: string): string => {
  const n = SIZES[id]
  return n ? L(n[0], n[1]) : id
}
