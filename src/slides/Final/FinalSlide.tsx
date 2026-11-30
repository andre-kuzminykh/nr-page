import { ArrowRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import aitLogo from '../../assets/ait-logo.png'
import { BrandIcon } from '../../components/Brand/BrandIcon'
import { Prompt } from '../../components/Prompt/Prompt'
import { isSlideOpen } from '../../data/slides'
import { useDeck, type SlideProps } from '../../components/SlideController/DeckContext'
import { companyUrl, privacyUrl, social, taskHref, termsUrl } from '../../config/links'
import { L } from '../../i18n/lang'
import './Final.css'

const d = (ms: number) => ({ '--d': ms }) as CSSProperties
const ext = { target: '_blank', rel: 'noreferrer' } as const
/** The year beside the name at the foot (the current one). */
const YEAR = new Date().getFullYear()

/** The foot of the last block and of every page: the company, the socials, the legal pages. */
export function SiteFoot({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <footer className={`fin__foot ${className}`} style={style}>
      <div className="fin__brand">
        <a className="fin__by" href={companyUrl()} {...ext}>
          <img src={aitLogo} alt="Andre AI Technologies" width={186} height={96} />
        </a>
        <span className="fin__tm">
          Neuronium<sup>®</sup> {YEAR}
        </span>
      </div>

      <ul className="fin__social" aria-label={L('Neuronium elsewhere', 'Нейроний в соцсетях')}>
        {social().map((s) => (
          <li key={s.brand}>
            <a className="fin__icon" href={s.href} aria-label={s.label} title={s.label} {...ext}>
              <BrandIcon brand={s.brand} size={s.brand === 'github' ? 16 : 17} />
            </a>
          </li>
        ))}
      </ul>

      <nav className="fin__legal" aria-label={L('Legal', 'Документы')}>
        <a href={termsUrl()} {...ext}>
          {L('Terms of Use', 'Условия использования')}
        </a>
        <a href={privacyUrl()} {...ext}>
          {L('Privacy Policy', 'Политика конфиденциальности')}
        </a>
      </nav>
    </footer>
  )
}

/**
 * The last block: try it yourself — the business task goes into the bar and opens the platform with it.
 * “Contacts” in the menu leads here: the foot holds the company, the socials and the legal pages;
 * writing to the team is the widget in the corner.
 */
export function FinalSlide(_: SlideProps) {
  const { goTo } = useDeck()

  return (
    <div className="slide__frame fin">
      <div className="fin__center">
        <h2 className="fin__title">
          <span className="mask" style={d(80)}>
            <span>{L('Run Your AI Business', 'Управляйте ИИ-бизнесом')}</span>
          </span>
        </h2>
        <p className="fin__sub rv" style={d(360)}>
          {L('with Neuronium', 'вместе с Нейронием')}
        </p>

        <div className="fin__bar rv" style={d(480)}>
          <Prompt
            label={L('Your business task', 'Задача вашего бизнеса')}
            placeholder={L('Describe your business task', 'Опишите задачу бизнеса')}
            href={taskHref}
            live={false}
            goEmpty
          />
        </div>

        {isSlideOpen('employees') && (
          <button type="button" className="text-link fin__explore rv rv--fade" style={d(640)} onClick={() => goTo('employees')}>
            {L('Explore 100 AI employees', 'Все 100 ИИ-сотрудников')}
            <ArrowRight size={13} strokeWidth={1.8} aria-hidden="true" />
          </button>
        )}
      </div>

      <SiteFoot className="rv rv--fade" style={d(800)} />
    </div>
  )
}
