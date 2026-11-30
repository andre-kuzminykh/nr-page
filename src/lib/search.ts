/**
 * The case search: the visitor describes their problem in their own words, in English or Russian, and
 * gets the cases that match — by title, tags, problem, who it is for and the AI employee's name.
 * Words are reduced to a rough stem (“leads”, “leading” → “lead”; «клиентов», «клиенты» → «клиент»),
 * and a stem also matches a longer word it starts (“invoic” finds “invoices”), so word forms and typing
 * halfway both work. No index on a server: the ~1 000 cases of one language are searched in the browser.
 */
import type { SearchRow } from '../data/content'

const STOP = new Set(
  (
    'the a an and or of to in on for with we our us i my me is are be been it its that this at by from as do does how what when ' +
    'why who can not no our your you they them their there here into about after before over all any some more most get got ' +
    'и в во на с со по к ко у о об от до за из для не ни но а как что это мы наш наша наши нас я мой моя мои ли же бы то так при ' +
    'или уже еще ещё все всё весь вся они их им нам вам вы его ее её он она оно где когда чем чтобы надо нужно очень'
  ).split(' '),
)

const RU_END = [
  'иями', 'ями', 'ами', 'ией', 'иям', 'иях', 'ого', 'его', 'ому', 'ему', 'ыми', 'ими', 'ость', 'ости', 'ться', 'тся',
  'ешь', 'ует', 'уют', 'ах', 'ях', 'ов', 'ев', 'ий', 'ый', 'ой', 'ая', 'яя', 'ое', 'ее', 'ые', 'ие', 'ую', 'юю', 'ом', 'ем',
  'ам', 'ям', 'ет', 'ют', 'ут', 'ит', 'ат', 'ят', 'ть', 'ся', 'ла', 'ли', 'ло', 'а', 'я', 'ы', 'и', 'у', 'ю', 'е', 'о', 'ь', 'й',
]
const EN_END = ['ations', 'ation', 'ings', 'ing', 'ied', 'ies', 'ed', 'es', 'ers', 'er', 'ly', 's']

/** A rough stem: the longest known ending is cut while at least three letters stay. */
export function stem(w: string): string {
  const ru = /[а-я]/.test(w)
  for (const e of ru ? RU_END : EN_END) {
    if (w.length - e.length >= 3 && w.endsWith(e)) return w.slice(0, -e.length)
  }
  return w
}

const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е')

/** Words of a text, without the small ones, stemmed. */
export function words(s: string): string[] {
  return norm(s)
    .split(/[^a-zа-я0-9]+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(stem)
}

interface Doc {
  row: SearchRow
  fields: [string[], number][]
  title: string
}

/** Ready to search: each case's words by field, with the field's weight. `names` — the AI employees' names. */
export function prepare(rows: SearchRow[], names: (n: number) => string, industry: (id: string) => string): Doc[] {
  return rows.map((row) => {
    const [, n, ind, title, who, problem, tags] = row
    return {
      row,
      title: norm(title),
      fields: [
        [words(title), 3],
        [words(tags), 3],
        [words(names(n)), 2],
        [words(problem), 1.4],
        [words(who), 1],
        [words(industry(ind)), 1],
      ],
    }
  })
}

/** How well a stem matches a word: the same stem 1, one starting the other 0.7 (both at least four letters). */
function match(q: string, w: string): number {
  if (q === w) return 1
  if (q.length >= 4 && w.length >= 4 && (w.startsWith(q) || q.startsWith(w))) return 0.7
  return 0
}

/** The cases that match, best first. */
export function search(docs: Doc[], query: string): SearchRow[] {
  const qs = [...new Set(words(query))]
  if (!qs.length) return []
  const whole = norm(query.trim())
  const scored: [number, SearchRow][] = []
  for (const d of docs) {
    let score = 0
    let hit = 0
    for (const q of qs) {
      let best = 0
      for (const [ws, weight] of d.fields) {
        for (const w of ws) {
          const m = match(q, w) * weight
          if (m > best) best = m
        }
      }
      if (best) hit++
      score += best
    }
    if (!score) continue
    // every word found counts more than one word found many times; the whole phrase in the title most
    score *= 0.55 + (0.45 * hit) / qs.length
    if (whole.length > 3 && d.title.includes(whole)) score += 4
    scored.push([score, d.row])
  }
  return scored.sort((a, b) => b[0] - a[0]).map((x) => x[1])
}
