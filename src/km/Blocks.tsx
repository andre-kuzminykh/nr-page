import { useState, type CSSProperties } from 'react'
import { Prompt } from '../components/Prompt/Prompt'
import { useDemo } from '../components/Prompt/useDemo'
import { useDeck, type SlideProps } from '../components/SlideController/DeckContext'
import { kmHref } from '../config/links'
import { L } from '../i18n/lang'
import { SiteFoot } from '../slides/Final/FinalSlide'
import '../slides/Final/Final.css'
import { scenarios } from './content'
import { HOW_STEPS, HowDemo } from './HowDemo'
import './km.css'

const d = (ms: number) => ({ '--d': ms }) as CSSProperties

/** A block's title: its lines rise through their masks, as on the landing. */
function Title({ lines, className = '' }: { lines: string[]; className?: string }) {
  return (
    <h2 className={`h2 kd-title ${className}`}>
      {lines.map((line, k) => (
        <span key={k} className="mask" style={d(40 + k * 80)}>
          <span>{line}</span>
        </span>
      ))}
    </h2>
  )
}


/* ---------- 01 · the name, and the bar ---------- */
export function KmOverview({ active, shown }: SlideProps) {
  const { reducedMotion } = useDeck()
  const live = active && !reducedMotion
  const asks = scenarios().map((s) => s.query)
  const demo = useDemo(asks.length, { live, shown, after: 1400 })
  return (
    <div className="slide__frame kd kd--overview">
      <h1 className="kd-h1">
        {L(['AI Knowledge', 'Management'], ['ИИ-управление', 'знаниями']).map((line, k) => (
          <span key={k} className="mask" style={d(80 + k * 90)}>
            <span>{line}</span>
          </span>
        ))}
      </h1>
      <p className="kd-lead rv" style={d(380)}>
        {L(
          'Ask about goals, tasks, people or money in plain words. Get a report with figures, findings and sources, ready to print.',
          'Спрашивайте о целях, задачах, людях и деньгах простыми словами. Получайте отчёт с цифрами, выводами и источниками — готовый к печати.',
        )}
      </p>
      <div className="kd-hero-bar rv" style={d(520)}>
        <Prompt
          {...demo.bar}
          label={L('Ask Knowledge Management', 'Вопрос к управлению знаниями')}
          placeholder={L('Ask anything about your company', 'Спросите что угодно о своей компании')}
          href={kmHref}
          text={asks[demo.k]}
          live={live}
          delay={demo.k === 0 ? 1600 : 500}
        />
      </div>
    </div>
  )
}

/* ---------- 02 · how it works: a report made step by step ---------- */
export function KmHow({ active, shown }: SlideProps) {
  const { reducedMotion } = useDeck()
  const [step, setStep] = useState(-1)
  return (
    <div className="slide__frame kd kd--how">
      <div className="kd-side">
        <Title lines={L(['From a question', 'to a report'], ['От вопроса', 'к отчёту'])} />
        <ol className="kh-steps rv" style={d(300)} aria-label={L('How it works', 'Как это работает')}>
          {HOW_STEPS.map((x, i) => (
            <li key={x} className={i === step ? 'is-now' : i < step ? 'is-done' : ''}>
              {x}
            </li>
          ))}
        </ol>
      </div>
      <div className="kd-how__demo rv" style={d(200)}>
        {shown && <HowDemo live={active && !reducedMotion} onStep={setStep} />}
      </div>
    </div>
  )
}

/* ---------- 06 · ask your company ---------- */
export function KmEnd(_: SlideProps) {
  return (
    <div className="slide__frame fin kd--end">
      <div className="fin__center">
        <h2 className="fin__title kd-end__title">
          <span className="mask" style={d(80)}>
            <span>{L('Ask your company', 'Спросите свою компанию')}</span>
          </span>
        </h2>
        <p className="fin__sub rv" style={d(360)}>
          {L('with AI Knowledge Management', 'с ИИ-управлением знаниями')}
        </p>
        <div className="fin__bar rv" style={d(480)}>
          <Prompt
            label={L('Ask Knowledge Management', 'Вопрос к управлению знаниями')}
            placeholder={L('Why is a goal at risk? How much do we owe?', 'Почему цель под угрозой? Сколько мы должны?')}
            href={kmHref}
            live={false}
            goEmpty
          />
        </div>
      </div>

      <SiteFoot className="rv rv--fade" style={d(800)} />
    </div>
  )
}
