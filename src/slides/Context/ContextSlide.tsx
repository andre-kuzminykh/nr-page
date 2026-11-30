import { ArrowUpRight } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { Prompt } from '../../components/Prompt/Prompt'
import { useDemo } from '../../components/Prompt/useDemo'
import { useDeck, type SlideProps } from '../../components/SlideController/DeckContext'
import { platformHref, taskHref } from '../../config/links'
import { L } from '../../i18n/lang'
import { Brain, COMMANDS } from './Brain'
import './Context.css'

const d = (ms: number) => ({ '--d': ms }) as CSSProperties

/**
 * The tools of the business are one context — a brain. Commands are typed into the bar below it;
 * each one sends the AI Superagent its own way through the tools it needs, then the next comes.
 * After the last one the bar says “Try it yourself”: a task typed there goes to the platform.
 * While the visitor writes their own task the brain keeps working: the agent walks on, and its way
 * goes through the tools the task names.
 */
export function ContextSlide({ active, shown }: SlideProps) {
  const { reducedMotion } = useDeck()
  const live = active && !reducedMotion
  // the commands play one after another; then “Try it yourself”, and the visitor's task goes to the platform
  const demo = useDemo(COMMANDS.length, { live, shown })
  const [typed, setTyped] = useState('')
  const title = L(['AI Superagent works', 'in your business context'], ['ИИ-суперагент работает', 'в контексте вашего бизнеса'])

  return (
    <div className="slide__frame ctx">
      <div className="ctx__head">
        <h2 className="h2 ctx__title">
          {title.map((line, k) => (
            <span key={k} className="mask" style={d(40 + k * 80)}>
              <span>{line}</span>
            </span>
          ))}
        </h2>
        <a className="more ctx__more rv" style={d(360)} href={platformHref()}>
          {L('About Platform', 'О платформе')}
          <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
        </a>
      </div>
      <div className="ctx__main">
        <div className="ctx__brain">
          <Brain
            active={active}
            shown={shown}
            still={reducedMotion}
            cmd={demo.k}
            go={live && demo.go}
            onDone={demo.next}
            idle={live && (demo.own || demo.bar.tryIt)}
            typed={typed}
          />
        </div>
        <div className="ctx__prompt rv" style={d(700)}>
          <Prompt
            {...demo.bar}
            label={L('A task for the AI Superagent', 'Задача для ИИ-суперагента')}
            placeholder={L('Give the AI Superagent a task', 'Поставьте задачу ИИ-суперагенту')}
            href={taskHref}
            text={COMMANDS[demo.k].text()}
            live={live}
            delay={demo.k === 0 ? 1500 : 450}
            onInput={setTyped}
          />
        </div>
      </div>
    </div>
  )
}
