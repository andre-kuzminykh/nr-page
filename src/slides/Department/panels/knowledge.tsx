import { CalendarCheck, Coins, FilePlay, FileText, ListTodo, Target, UserRound, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type CSSProperties } from 'react'
import { Sym } from '../../../components/Kit/Kit'
import { Prompt } from '../../../components/Prompt/Prompt'
import { kmHref } from '../../../config/links'
import type { SoloRenderProps } from '../types'
import './knowledge.css'
import { L } from '../../../i18n/lang'

export interface Source {
  /** What kind of thing it is: a document, a sheet, an email, a message, a recording, an event. */
  icon: LucideIcon
  title: string
  /** The tool it lives in (shown by the turning Management interface). */
  app: string
  /** Where in it: a quote, a section or a moment of a call (shown by the turning interface). */
  note: string
}

export interface Answer {
  q: string
  a: string
  sources: [Source, Source, Source]
}

/** Questions to the company's knowledge, answered from what it already has (illustrative). */
export const ANSWERS: Answer[] = [
  {
    q: L('What did we agree on pilot pricing?', 'О чём мы договорились по цене пилота?'),
    a: L('The pilot price stays fixed for the first three months. It was agreed at the weekly review on Oct 12 and written into the pilot terms.', 'Цена пилота фиксирована на первые три месяца. Договорились на еженедельном обзоре 12 октября и записали в условия пилота.'),
    sources: [
      { icon: FileText, title: L('Pricing notes', 'Заметки о ценах'), app: 'Drive', note: L('“…fixed for three months…”', '«…фиксирована на три месяца…»') },
      { icon: FilePlay, title: L('Weekly review · Oct 12', 'Еженедельный обзор · 12 окт'), app: 'Meet', note: L('Transcript · 14:32', 'Расшифровка · 14:32') },
      { icon: FileText, title: L('Pilot terms', 'Условия пилота'), app: 'Docs', note: L('Section 2 · Price', 'Раздел 2 · Цена') },
    ],
  },
  {
    q: L('Why is the Cyprus AI market review at risk?', 'Почему обзор рынка ИИ на Кипре под угрозой?'),
    a: L('It is 33% done against 60% expected, with 4 days to the deadline. Two tasks under it are still open: Draft the article, and Proofread & publish.', 'Сделано 33% при ожидаемых 60%, до срока 4 дня. Две задачи ещё открыты: «Черновик статьи» и «Вычитка и публикация».'),
    sources: [
      { icon: Target, title: L('Cyprus AI market review', 'Обзор рынка ИИ на Кипре'), app: L('Goals', 'Цели'), note: L('Progress · 33%', 'Прогресс · 33%') },
      { icon: ListTodo, title: L('Draft the article', 'Черновик статьи'), app: L('Tasks', 'Задачи'), note: L('In progress', 'В работе') },
      { icon: ListTodo, title: L('Proofread & publish', 'Вычитка и публикация'), app: L('Tasks', 'Задачи'), note: L('Open', 'Открыта') },
    ],
  },
  {
    q: L('How much do we owe Lena Stone?', 'Сколько мы должны Лене Стоун?'),
    a: L('300.00 EUR to pay, nothing paid yet. It comes from one accrual, for her booking as a designer.', 'К оплате 300,00 EUR, пока ничего не оплачено. Это одно начисление — за её бронирование как дизайнера.'),
    sources: [
      { icon: Coins, title: L('Accrual · 300.00 EUR', 'Начисление · 300,00 EUR'), app: L('Finance', 'Финансы'), note: L('To pay · 300.00 EUR', 'К оплате · 300,00 EUR') },
      { icon: CalendarCheck, title: L('Booking · Lena Stone', 'Бронирование · Лена Стоун'), app: L('Bookings', 'Бронирования'), note: L('Designer', 'Дизайнер') },
      { icon: UserRound, title: L('Lena Stone', 'Лена Стоун'), app: L('People', 'Люди'), note: L('Executor', 'Исполнитель') },
    ],
  },
]

/** One question: typed, searched, answered, its sources arrive; then the next one. */
export const ANSWER_MS = 8000

/**
 * Knowledge Management on its own: no window, just the search. A question is typed into the bar at
 * the bottom, and once its last letter is in it is sent: above the bar the answer streams in, and
 * the three things it was found in arrive — each just its icon and its name. `round` counts the
 * rounds (it ticks every ANSWER_MS); each round mounts afresh and plays the next question, and after
 * the last one comes a round of “Try it yourself”. The visitor can click into the bar at any time:
 * the rounds wait, and a question sent from there opens Knowledge Management with it.
 */
export function KnowledgeSearch({ live, round, hold }: SoloRenderProps) {
  const k = round % (ANSWERS.length + 1)
  const inviting = k === ANSWERS.length
  // the try round keeps the last answer's room, so the bar does not move
  const ans = ANSWERS[Math.min(k, ANSWERS.length - 1)]
  const [sent, setSent] = useState(false)
  const [own, setOwn] = useState(false)
  const [left, setLeft] = useState(false)
  // leaving the block mid-question starts it over next time
  useEffect(() => {
    if (!live) setSent(false)
  }, [live])
  const quiet = inviting || own || left

  return (
    <div className={`kq ${live ? 'is-live' : 'is-still'} ${live && sent && !quiet ? 'is-sent' : ''} ${quiet ? 'is-quiet' : ''}`}>
      <div className="kq-answer" aria-hidden={quiet || undefined}>
        <Sym n={1} className="kq-km" />
        <div className="kq-body">
          <p className="kq-text">
            {ans.a.split(' ').map((word, i) => (
              <span key={i}>
                {i > 0 && ' '}
                <span className="kq-w" style={{ '--i': i } as CSSProperties}>
                  {word}
                </span>
              </span>
            ))}
          </p>
          <ul className="kq-sources" aria-label={L('Sources', 'Источники')}>
            {ans.sources.map((s, i) => {
              const Icon = s.icon
              return (
                <li key={s.title} className="kq-src" style={{ '--k': i, '--cc': `var(--c${i + 1})` } as CSSProperties}>
                  <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
                  <span className="kq-src__title">{s.title}</span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      <Prompt
        label={L('Ask Knowledge Management', 'Вопрос к управлению знаниями')}
        placeholder={L('Ask anything about your business', 'Спросите что угодно о своём бизнесе')}
        href={kmHref}
        text={ans.q}
        live={live}
        sent={sent}
        onSent={() => setSent(true)}
        tryIt={inviting || left}
        onTake={() => {
          setOwn(true)
          setSent(false)
          hold(true)
        }}
        onLeave={() => {
          setOwn(false)
          // the visitor looked and left: “Try it yourself” until the next round
          setLeft(true)
          hold(false)
        }}
      />
    </div>
  )
}
