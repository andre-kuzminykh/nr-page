/**
 * The AI Knowledge Management page: what it says. Taken from the feature's description
 * (NR Management · feature M5 · “Knowledge & Insight”), in plain words. The example reports use the
 * product's demo workspace (its goals, tasks and people are samples).
 */

import { lang } from '../i18n/lang'

export type Tone = 'ok' | 'warn' | 'bad' | 'plain'
export type Status = 'Calculated' | 'Confirmed' | 'Hypothesis'

/** A finding's status as the report says it. */
export const STATUS_RU: Record<Status, string> = { Calculated: 'Рассчитано', Confirmed: 'Подтверждено', Hypothesis: 'Гипотеза' }

export interface Figure {
  value: number
  /** shown after the number, e.g. “%” or “ pp” */
  unit?: string
  /** a sign in front of a positive number */
  plus?: boolean
  label: string
  tone: Tone
}

export interface Finding {
  status: Status
  text: string
  cites: string[]
}

export interface Scenario {
  id: string
  /** the template's name */
  template: string
  query: string
  intent: 'cause' | 'sum' | 'status' | 'lookup' | 'effect' | 'overview'
  /** how many records the walk through the company graph takes in */
  walked: number
  title: string
  prepared: string
  summary: string
  figures: Figure[]
  /** progress against plan: value and the level expected by now (one: a ring; more: bars) */
  chart?: { label: string; value: number; expected: number }[]
  findings: Finding[]
  limits: string[]
  sources: string[]
  /** labels of the report's parts, in the language of the request */
  words: { findings: string; limits: string; sources: string; expected: string }
  /** How it works plays it step by step: the words it recognises, the records it walks, the sum it does */
  how?: {
    marks: string[]
    walk: string[]
    calc: { a: string; op: '−' | '+'; b: string; result: string }
  }
}

const EN = { findings: 'Findings', limits: 'Limitations', sources: 'Sources', expected: 'expected' }

const SCENARIOS_EN: Scenario[] = [
  {
    id: 'cause',
    template: 'Why is a goal at risk',
    query: 'Why is the Cyprus AI market review at risk?',
    intent: 'cause',
    walked: 46,
    title: 'Root-cause report — Cyprus AI market review',
    prepared: 'Prepared for Operator, workspace owner · Nov 7, 2026',
    summary: 'Cyprus AI market review is at risk: 33% done against 60% expected by elapsed time (−27 pp).',
    figures: [
      { value: -27, unit: ' pp', label: 'Against plan', tone: 'bad' },
      { value: 4, label: 'Days to deadline', tone: 'warn' },
      { value: 7, label: 'Sources', tone: 'plain' },
    ],
    chart: [{ label: 'Done', value: 33, expected: 60 }],
    findings: [
      { status: 'Calculated', text: 'At risk: 33% done against 60% expected by elapsed time, by the goal rules.', cites: ['c1', 'c2'] },
      { status: 'Confirmed', text: 'Open work under the goal: Draft the article, Proofread & publish.', cites: ['c3', 'c4'] },
    ],
    limits: ['No Decision records: the Ideas & Decisions module is not connected yet.'],
    sources: ['Goal · Cyprus AI market review · progress', 'Rule · goal verdict', 'Task · Draft the article', 'Task · Proofread & publish'],
    words: EN,
    how: {
      marks: ['Why', 'Cyprus AI market review', 'at risk'],
      walk: ['cyprus', 'draft', 'proof', 'sources'],
      calc: { a: '33%', op: '−', b: '60%', result: '−27 pp' },
    },
  },
  {
    id: 'overview',
    template: 'Company overview',
    query: 'Company overview report',
    intent: 'overview',
    walked: 58,
    title: 'Company report — Neuronium',
    prepared: 'Prepared for Operator, workspace owner · Nov 7, 2026',
    summary: '3 goals at 19% on average, 2 off plan; 11 open tasks; 4 people.',
    figures: [
      { value: 19, unit: '%', label: 'Average progress', tone: 'warn' },
      { value: 2, label: 'Goals off plan', tone: 'bad' },
      { value: 11, label: 'Open tasks', tone: 'plain' },
      { value: 4, label: 'People', tone: 'ok' },
    ],
    chart: [
      { label: 'Launch Neuronium 1.0', value: 25, expected: 29 },
      { label: 'Cyprus AI market review', value: 33, expected: 60 },
    ],
    findings: [
      { status: 'Calculated', text: 'Goals: 3, 19% on average; 2 off plan.', cites: ['c1'] },
      { status: 'Confirmed', text: 'Work: 11 open tasks across the board’s processes.', cites: ['c2', 'c3'] },
    ],
    limits: ['Not connected yet: team pulse (HR), market share, profit, bugs, uptime. Their modules come later.'],
    sources: ['Goals · all', 'Tasks · by status', 'People · workspace'],
    words: EN,
  },
  {
    id: 'sum',
    template: 'Work in progress',
    query: 'How many tasks are in progress?',
    intent: 'sum',
    walked: 31,
    title: 'Calculation report',
    prepared: 'Prepared for Operator, workspace owner · Nov 7, 2026',
    summary: 'Counted 3 task records with status in progress.',
    figures: [
      { value: 3, label: 'Records', tone: 'ok' },
      { value: 3, label: 'Sources', tone: 'plain' },
    ],
    findings: [
      { status: 'Calculated', text: 'In progress: Draft the article, Cyprus bank AI audit, Fund portfolio demo.', cites: ['c1', 'c2', 'c3'] },
    ],
    limits: [],
    sources: ['Task · Draft the article · status', 'Task · Cyprus bank AI audit · status', 'Task · Fund portfolio demo · status'],
    words: EN,
  },
  {
    id: 'gap',
    template: 'Profit',
    query: 'What was profit last month?',
    intent: 'sum',
    walked: 12,
    title: 'Calculation report',
    prepared: 'Prepared for Operator, workspace owner · Nov 7, 2026',
    summary: 'No figure: Profit & margin records come from the Finance module, which is not connected yet.',
    figures: [],
    findings: [],
    limits: ['Profit & margin records come from the Finance module, which is not connected yet. No number is made up in its place.'],
    sources: [],
    words: EN,
  },
  {
    id: 'owe',
    template: 'What we owe',
    query: 'How much do we owe Lena Stone?',
    intent: 'sum',
    walked: 12,
    title: 'Calculation report — Lena Stone',
    prepared: 'Prepared for Operator, workspace owner · Nov 7, 2026',
    summary: 'Sum of 1 accrual record linked to Lena Stone: 300.00 EUR to pay, nothing paid yet.',
    figures: [
      { value: 300, unit: ' EUR', label: 'To pay', tone: 'warn' },
      { value: 0, unit: ' EUR', label: 'Paid', tone: 'plain' },
      { value: 1, label: 'Accrual', tone: 'plain' },
    ],
    findings: [
      { status: 'Calculated', text: 'To pay: 300.00 EUR, summed per currency from 1 accrual record.', cites: ['c1'] },
      { status: 'Confirmed', text: 'The accrual is based on her booking as a designer.', cites: ['c1', 'c2'] },
    ],
    limits: [],
    sources: ['Accrual · 300.00 EUR', 'Booking · Lena Stone'],
    words: EN,
    how: {
      marks: ['How much', 'owe', 'Lena Stone'],
      walk: ['ls', 'book', 'acc'],
      calc: { a: '300.00', op: '−', b: '0.00', result: '300.00 EUR' },
    },
  },
]

const RU = { findings: 'Выводы', limits: 'Ограничения', sources: 'Источники', expected: 'ожидалось' }
const PREPARED_RU = 'Для: Оператор, владелец пространства · 7 ноября 2026'

/** The same reports, asked in Russian (the product answers in the language of the question). */
const SCENARIOS_RU: Scenario[] = [
  {
    id: 'cause',
    template: 'Почему цель под угрозой',
    query: 'Почему обзор рынка ИИ на Кипре под угрозой?',
    intent: 'cause',
    walked: 46,
    title: 'Отчёт о причинах — обзор рынка ИИ на Кипре',
    prepared: PREPARED_RU,
    summary: 'Обзор рынка ИИ на Кипре под угрозой: сделано 33% при ожидаемых 60% по прошедшему времени (−27 п. п.).',
    figures: [
      { value: -27, unit: ' п. п.', label: 'Отставание от плана', tone: 'bad' },
      { value: 4, label: 'Дня до срока', tone: 'warn' },
      { value: 7, label: 'Источников', tone: 'plain' },
    ],
    chart: [{ label: 'Сделано', value: 33, expected: 60 }],
    findings: [
      { status: 'Calculated', text: 'Под угрозой: сделано 33% при ожидаемых 60% по прошедшему времени — по правилам целей.', cites: ['c1', 'c2'] },
      { status: 'Confirmed', text: 'Открытая работа по цели: «Черновик статьи», «Вычитка и публикация».', cites: ['c3', 'c4'] },
    ],
    limits: ['Нет записей о решениях: модуль «Идеи и решения» ещё не подключён.'],
    sources: ['Цель · Обзор рынка ИИ на Кипре · прогресс', 'Правило · оценка цели', 'Задача · Черновик статьи', 'Задача · Вычитка и публикация'],
    words: RU,
    how: {
      marks: ['Почему', 'обзор рынка ИИ на Кипре', 'под угрозой'],
      walk: ['cyprus', 'draft', 'proof', 'sources'],
      calc: { a: '33%', op: '−', b: '60%', result: '−27 п. п.' },
    },
  },
  {
    id: 'overview',
    template: 'Обзор компании',
    query: 'Отчёт о компании',
    intent: 'overview',
    walked: 58,
    title: 'Отчёт о компании — Нейроний',
    prepared: PREPARED_RU,
    summary: '3 цели, в среднем 19%, две отстают от плана; 11 открытых задач; 4 человека.',
    figures: [
      { value: 19, unit: '%', label: 'Средний прогресс', tone: 'warn' },
      { value: 2, label: 'Цели отстают', tone: 'bad' },
      { value: 11, label: 'Открытых задач', tone: 'plain' },
      { value: 4, label: 'Человека', tone: 'ok' },
    ],
    chart: [
      { label: 'Запуск Нейрония 1.0', value: 25, expected: 29 },
      { label: 'Обзор рынка ИИ на Кипре', value: 33, expected: 60 },
    ],
    findings: [
      { status: 'Calculated', text: 'Цели: 3, в среднем 19%; две отстают от плана.', cites: ['c1'] },
      { status: 'Confirmed', text: 'Работа: 11 открытых задач по процессам доски.', cites: ['c2', 'c3'] },
    ],
    limits: ['Ещё не подключены: пульс команды (HR), доля рынка, прибыль, баги, аптайм. Их модули появятся позже.'],
    sources: ['Цели · все', 'Задачи · по статусам', 'Люди · пространство'],
    words: RU,
  },
  {
    id: 'sum',
    template: 'Работа в процессе',
    query: 'Сколько задач сейчас в работе?',
    intent: 'sum',
    walked: 31,
    title: 'Расчётный отчёт',
    prepared: PREPARED_RU,
    summary: 'Посчитаны 3 задачи со статусом «в работе».',
    figures: [
      { value: 3, label: 'Записи', tone: 'ok' },
      { value: 3, label: 'Источника', tone: 'plain' },
    ],
    findings: [
      { status: 'Calculated', text: 'В работе: Черновик статьи, ИИ-аудит кипрского банка, Демо портфеля фонда.', cites: ['c1', 'c2', 'c3'] },
    ],
    limits: [],
    sources: ['Задача · Черновик статьи · статус', 'Задача · ИИ-аудит кипрского банка · статус', 'Задача · Демо портфеля фонда · статус'],
    words: RU,
  },
  {
    id: 'gap',
    template: 'Прибыль',
    query: 'Какой была прибыль в прошлом месяце?',
    intent: 'sum',
    walked: 12,
    title: 'Расчётный отчёт',
    prepared: PREPARED_RU,
    summary: 'Цифры нет: записи о прибыли и марже приходят из модуля «Финансы», а он ещё не подключён.',
    figures: [],
    findings: [],
    limits: ['Записи о прибыли и марже приходят из модуля «Финансы», а он ещё не подключён. Число вместо них не выдумывается.'],
    sources: [],
    words: RU,
  },
  {
    id: 'owe',
    template: 'Что мы должны',
    query: 'Сколько мы должны Лене Стоун?',
    intent: 'sum',
    walked: 12,
    title: 'Расчётный отчёт — Лена Стоун',
    prepared: PREPARED_RU,
    summary: 'Сумма по 1 начислению, связанному с Леной Стоун: к оплате 300,00 EUR, пока ничего не оплачено.',
    figures: [
      { value: 300, unit: ' EUR', label: 'К оплате', tone: 'warn' },
      { value: 0, unit: ' EUR', label: 'Оплачено', tone: 'plain' },
      { value: 1, label: 'Начисление', tone: 'plain' },
    ],
    findings: [
      { status: 'Calculated', text: 'К оплате: 300,00 EUR, сумма по валютам из 1 начисления.', cites: ['c1'] },
      { status: 'Confirmed', text: 'Начисление основано на её бронировании как дизайнера.', cites: ['c1', 'c2'] },
    ],
    limits: [],
    sources: ['Начисление · 300,00 EUR', 'Бронирование · Лена Стоун'],
    words: RU,
    how: {
      marks: ['Сколько', 'должны', 'Лене Стоун'],
      walk: ['ls', 'book', 'acc'],
      calc: { a: '300,00', op: '−', b: '0,00', result: '300,00 EUR' },
    },
  },
]

/** The example reports in the page's language. */
export const scenarios = (): Scenario[] => (lang() === 'ru' ? SCENARIOS_RU : SCENARIOS_EN)
