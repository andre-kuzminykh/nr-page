/**
 * The plans on the Pricing block — a monthly subscription, in US dollars, no decimals anywhere.
 *
 * Neuronium is bought in AI workforce: one unit is about one person's full-time routine work for a
 * month (the owner's definition; the product measures it — andre-kuzminykh/nr · docs/WORKSPACES.md §10a).
 * A month of N units costs the same everywhere the ecosystem sells it, andre.technology included:
 *
 *   price(N) = N × (20 − 10/3 · log10 N)   rounded: under $100 to the dollar, $100–999 to $5, from $1,000 to $10
 *
 * so one unit is $20, and the price per unit falls towards $10 as the team grows:
 * 1 → $20 · 3 → $55 · 10 → $165 · 30 → $450 · 100 → $1,330.
 *
 * Own key runs on the customer's own AI provider key. Pro (a solo builder or a small team, up to 10 people)
 * comes at 1, 3 or 10 units; Team (up to 100 people) at 10, 30 or 100. Enterprise (more than 100 people)
 * is priced with sales. Own key, Pro and Team start with a free trial.
 */
import { L } from '../i18n/lang'

/** The month's price of N units of AI workforce, in dollars. */
export function workforcePrice(units: number): number {
  const raw = units * (20 - (10 / 3) * Math.log10(units))
  if (raw < 100) return Math.round(raw)
  if (raw < 1000) return Math.round(raw / 5) * 5
  return Math.round(raw / 10) * 10
}

export type PlanId = 'own' | 'pro' | 'team' | 'enterprise'

export interface Plan {
  id: PlanId
  name: string
  /** One line: who it is for. */
  line: () => string
  /** A fixed price a month (Own key). */
  price?: number
  /** The amounts of AI workforce chosen inside the card; the price follows workforcePrice. */
  units?: number[]
  /** The amount the card opens on. */
  first?: number
  /** What it includes. `{ not }` is shown crossed out. */
  includes: () => (string | { not: string })[]
  cta: 'trial' | 'sales'
  featured?: boolean
}

const SUPERAGENT = () => L('AI Superagent', 'ИИ-суперагент')
const EMPLOYEES = () => L('100 AI employees', '100 ИИ-сотрудников')
const SHARED = () => L('Shared workspace', 'Общее рабочее пространство')

export const PLANS: Plan[] = [
  {
    id: 'own',
    name: 'Own key',
    line: () => L('Bring your own AI provider key', 'Со своим ключом ИИ-провайдера'),
    price: 19,
    includes: () => [SUPERAGENT(), EMPLOYEES(), L('Your AI costs, on your key', 'Расходы на ИИ — по вашему ключу'), { not: SHARED() }],
    cta: 'trial',
  },
  {
    id: 'pro',
    name: 'Pro',
    line: () => L('For solo builders and small teams · up to 10 people', 'Для соло-предпринимателей и небольших команд · до 10 человек'),
    units: [1, 3, 10],
    first: 3,
    includes: () => [SUPERAGENT(), EMPLOYEES(), SHARED()],
    cta: 'trial',
  },
  {
    id: 'team',
    name: 'Team',
    line: () => L('For teams · up to 100 people', 'Для команд · до 100 человек'),
    units: [10, 30, 100],
    first: 30,
    includes: () => [SUPERAGENT(), EMPLOYEES(), SHARED()],
    cta: 'trial',
    featured: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    line: () => L('More than 100 people', 'Больше 100 человек'),
    includes: () => [SUPERAGENT(), EMPLOYEES(), SHARED(), L('AI workforce to your size', 'Рабочие силы под ваш размер')],
    cta: 'sales',
  },
]

/** “3 workforce units” / «3 рабочие силы». */
export const unitsLabel = (n: number): string =>
  L(`${n} workforce ${n === 1 ? 'unit' : 'units'}`, `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'рабочая сила' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'рабочие силы' : 'рабочих сил'}`)

/** What one unit is, said once, plainly. */
export const UNIT_MEANS = () =>
  L(
    'One workforce unit ≈ one person’s full-time routine work for a month.',
    'Одна рабочая сила ≈ рутинная работа одного сотрудника на полной ставке за месяц.',
  )
