import type { MouseEvent } from 'react'
import { lang, loc, rememberLang, twinHref, type Lang } from '../../i18n/lang'

/**
 * EN | RU, as on andre.technology: the current language white, the other quiet. Each is a real link to
 * the same page in that language; the choice is remembered. `path` — for pages rendered ahead of time,
 * where there is no address to read yet.
 */
export function LangSwitch({ path, className = '' }: { path?: string; className?: string }) {
  const cur = lang()
  const href = (l: Lang) => (path ? loc(path, l) : twinHref(l))
  const pick = (l: Lang) => (e: MouseEvent<HTMLAnchorElement>) => {
    rememberLang(l)
    if (l === cur) e.preventDefault()
  }
  return (
    <div className={`lang ${className}`} role="group" aria-label="Language / Язык">
      <a href={href('en')} hrefLang="en" lang="en" aria-current={cur === 'en' ? 'true' : undefined} onClick={pick('en')}>
        EN
      </a>
      <span aria-hidden="true">|</span>
      <a href={href('ru')} hrefLang="ru" lang="ru" aria-current={cur === 'ru' ? 'true' : undefined} onClick={pick('ru')}>
        RU
      </a>
    </div>
  )
}
