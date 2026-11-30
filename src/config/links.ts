/**
 * Where the calls to action and the links go.
 *
 * The landing lives on neuronium.ai; the product is on its own subdomains:
 * - platform.neuronium.ai — the main call to action, the Platform block, every plan, every AI employee's bar and the final block;
 * - management.neuronium.ai/km — Knowledge Management.
 * Each can be pointed elsewhere at build time (VITE_… variables, see .env.example).
 * On Russian pages every link into the product also says `lang=ru`, so the product opens in Russian.
 */
import { employeeId } from '../data/registry'
import { L, lang, loc } from '../i18n/lang'

const env = import.meta.env

export const PLATFORM_URL: string = env.VITE_PLATFORM_URL || 'https://platform.neuronium.ai/'
export const KM_URL: string = env.VITE_KM_URL || 'https://management.neuronium.ai/km'
/** The landing itself, and its page about AI Knowledge Management (“About Knowledge Management”). */
export const homeUrl = () => loc(env.VITE_HOME_URL || '/')
export const kmAboutUrl = () => loc(env.VITE_KM_ABOUT_URL || '/knowledge-management/')
/** Every case, with the search; one case; one AI employee's page. */
export const casesUrl = (q = '') => loc('/cases/') + (q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '')
export const caseUrl = (id: string) => loc(`/cases/${id}/`)
/** An AI employee's page: Knowledge Management has its own; the others share one template. */
export const employeeUrl = (n: number) => (n === 1 ? kmAboutUrl() : loc(`/ai-employees/${employeeId(n)}/`))

export const SUPPORT_EMAIL = 'support@neuronium.ai'

/**
 * “Write to us” sends each message twice, so it reaches the owner even if one way is down:
 * - RELAY_URL — the relay that posts it to the owner's Telegram (and email), see README → Write to us;
 *   empty until the relay is deployed (then set VITE_RELAY_URL in the build);
 * - FORM_URL — FormSubmit, which emails it to the owner's address with no server of ours.
 * The message counts as sent when either answers OK; if both fail, the card offers a plain email.
 */
export const RELAY_URL: string = env.VITE_RELAY_URL || ''
export const FORM_URL: string = env.VITE_FORM_URL || 'https://formsubmit.co/ajax/admin@andre.technology'

const withParams = (base: string, params: Record<string, string | undefined>) => {
  const u = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v as string)}`)
    .join('&')
  if (!u) return base
  return `${base}${base.includes('?') ? '&' : '?'}${u}`
}
const ru = () => (lang() === 'ru' ? 'ru' : undefined)

/** The platform, in the page's language. */
export const platformHref = () => withParams(PLATFORM_URL, { lang: ru() })

/** A question asked on the site opens Knowledge Management with it (`?q=`); empty → just KM. */
export const kmHref = (q: string) => withParams(KM_URL, { q: q.trim(), lang: ru() })

/** The hero, the Superagent and the final block: the business task travels to the platform as ?task=… */
export const taskHref = (task: string) => withParams(PLATFORM_URL, { task: task.trim(), lang: ru() })

/** An AI employee's bar: Knowledge Management opens itself; the others open the platform at that AI employee. */
export const employeeHref = (n: number) => (task: string) =>
  n === 1 ? kmHref(task) : withParams(PLATFORM_URL, { employee: employeeId(n), task: task.trim(), lang: ru() })

/** “Start Free Trial”: the platform, told which plan (and how much workforce) was picked (`?plan=pro&workforce=3`). */
export const trialHref = (plan: string, workforce?: number) =>
  withParams(PLATFORM_URL, { plan, workforce: workforce ? String(workforce) : undefined, lang: ru() })

/** “Contact sales” on Enterprise: a sales page if there is one; empty → the contact widget opens. */
export const SALES_URL: string = env.VITE_SALES_URL || ''

/** Created by Andre AI Technologies; its terms and privacy policy cover the site. */
export const companyUrl = () => L('https://andre.technology/', 'https://andre.technology/?lang=ru')
/** Neuronium is open source: the top menu says so, next to Open AI OS. */
export const GITHUB_URL = 'https://github.com/andre-kuzminykh'
export const termsUrl = () => env.VITE_TERMS_URL || L('https://andre.technology/terms/', 'https://andre.technology/terms/ru/')
export const privacyUrl = () => env.VITE_PRIVACY_URL || L('https://andre.technology/privacy/', 'https://andre.technology/privacy/ru/')

export type SocialBrand = 'linkedin' | 'x' | 'instagram' | 'tiktok' | 'youtube' | 'github' | 'telegram'
/** The same profiles as on andre.technology, by language (its Russian and English accounts differ); GitHub is where the code is open. */
export const social = (): { brand: SocialBrand; label: string; href: string }[] => [
  { brand: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/andre-kuzminykh/' },
  ...(lang() === 'ru'
    ? [{ brand: 'telegram' as const, label: 'Telegram', href: 'https://t.me/andre_dataist' }]
    : [{ brand: 'x' as const, label: 'X', href: 'https://x.com/andre_dataist' }]),
  { brand: 'instagram', label: 'Instagram', href: L('https://www.instagram.com/andre.dataist', 'https://www.instagram.com/andre_dataist') },
  { brand: 'tiktok', label: 'TikTok', href: L('https://www.tiktok.com/@andre.dataist', 'https://www.tiktok.com/@andre_dataist') },
  { brand: 'youtube', label: 'YouTube', href: L('https://www.youtube.com/@andre.dataist', 'https://www.youtube.com/@andre_dataist') },
  { brand: 'github', label: 'GitHub', href: GITHUB_URL },
]
