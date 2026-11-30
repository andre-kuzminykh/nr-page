/**
 * English and Russian. The language is the address: Russian pages live under /ru/ (/ru/, /ru/cases/…,
 * /ru/ai-employees/…), English ones at the same paths without it — so each language is its own page
 * for search engines (hreflang links both ways). The switch in the menu goes to the same page in the
 * other language and remembers the choice: an English address opened later by someone who chose
 * Russian goes to its Russian twin (the script in each page's <head> does that before anything draws).
 *
 * `L(en, ru)` picks the text for the current language at render time. Pages rendered ahead of time
 * (scripts/prerender.mjs) set the language per page with `setLang` before rendering.
 */
export type Lang = 'en' | 'ru'

const RU_PATH = /^\/ru(\/|$)/
let cur: Lang = typeof location !== 'undefined' && RU_PATH.test(location.pathname) ? 'ru' : 'en'

export const lang = (): Lang => cur
export const isRu = (): boolean => cur === 'ru'
/** For pages rendered ahead of time: the language of the page being rendered. */
export const setLang = (l: Lang) => {
  cur = l
}

/** The text in the current language. */
export function L<T>(en: T, ru: T): T {
  return cur === 'ru' ? ru : en
}

/** A path of this site in the current language: '/cases/' → '/ru/cases/' on Russian pages. */
export function loc(path: string, l: Lang = cur): string {
  if (!path.startsWith('/')) return path
  const bare = path.replace(RU_PATH, '/')
  if (l === 'en') return bare
  return bare === '/' ? '/ru/' : `/ru${bare}`
}

/** The same page in the other language (keeps the block, ?q= and the like). */
export function twinHref(target: Lang = cur === 'ru' ? 'en' : 'ru'): string {
  if (typeof location === 'undefined') return '/'
  return loc(location.pathname, target) + location.search + location.hash
}

const KEY = 'nr:lang'
/** Remember the visitor's choice (read by the inline script in each page's <head>). */
export function rememberLang(l: Lang) {
  try {
    localStorage.setItem(KEY, l)
  } catch {
    /* private mode: the choice lasts the visit */
  }
}

/** 1330 → “1,330” in English, “1 330” in Russian (the space does not break). */
export function num(n: number): string {
  const s = String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, cur === 'ru' ? ' ' : ',')
  return n < 0 ? `−${s}` : s
}

/** Russian plural: plural(5, 'сила', 'силы', 'сил') → 'сил'. */
export function plural(n: number, one: string, few: string, many: string): string {
  const a = Math.abs(n) % 100
  const b = a % 10
  if (a > 10 && a < 20) return many
  if (b === 1) return one
  if (b >= 2 && b <= 4) return few
  return many
}
