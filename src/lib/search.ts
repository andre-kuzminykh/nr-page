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
    'why who can not no our your you they them their there here into about after before over all any some more most get got gets ' +
    'go goes going gone make makes made have has had one two new just than then also every each very too so if out up down off ' +
    'и в во на с со по к ко у о об от до за из для не ни но а как что это мы наш наша наши нас я мой моя мои ли же бы то так при ' +
    'или уже еще ещё все всё весь вся они их им нам вам вы его ее её он она оно где когда чем чтобы надо нужно очень ' +
    'быть есть был была были будет будут может можно сам сама свой своя свои своих там тут вот только даже потом после перед'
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

export interface Index {
  docs: Doc[]
}

/** Ready to search: each case's words by field, with the field's weight. `names` — the AI employees' names. */
export function prepare(rows: SearchRow[], names: (n: number) => string, industry: (id: string) => string): Index {
  const docs = rows.map((row) => {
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
      ] as [string[], number][],
    }
  })
  return { docs }
}

/**
 * People say the same problem in different words: a request word also looks for its neighbours here,
 * at a lower weight (“leads go cold” also finds “no reply”, «счета» also finds «оплата»). Stems, both languages.
 */
const RAW_SYN: string[][] = [
  ['lead', 'prospect', 'inquir', 'enquir', 'request'],
  ['cold', 'silent', 'quiet', 'ghost', 'disappear', 'vanish', 'lost', 'stall'],
  ['invoic', 'invoice', 'bill', 'payment', 'pay', 'paid', 'unpaid', 'overdu'],
  ['customer', 'client', 'buyer', 'patient', 'guest', 'student'],
  ['hire', 'hiring', 'recruit', 'candidat', 'vacanc', 'interview'],
  ['onboard', 'newcom', 'first day', 'new hire'],
  ['meeting', 'call', 'demo', 'appointment', 'presentation', 'viewing'],
  ['report', 'dashboard', 'summar'],
  ['deadlin', 'late', 'delay', 'overdu', 'slip'],
  ['server', 'site', 'websit', 'downtim', 'outag', 'crash', 'down'],
  ['complaint', 'review', 'negativ', 'angry'],
  ['post', 'content', 'publish', 'social'],
  ['лид', 'заявк', 'обращен', 'запрос'],
  ['клиент', 'покупател', 'пациент', 'гост', 'студент', 'заказчик'],
  ['пропада', 'пропал', 'исчеза', 'молч', 'игнор', 'теря', 'потерян'],
  ['счет', 'оплат', 'оплач', 'неоплач', 'плат', 'долг', 'деньг', 'дебитор'],
  ['найм', 'ваканси', 'кандидат', 'собеседован', 'резюм', 'нанима'],
  ['новичк', 'новенк', 'онбординг', 'адаптац', 'стажер'],
  ['встреч', 'созвон', 'звонк', 'звонок', 'демо', 'показ', 'презентац'],
  ['отчет', 'сводк', 'дашборд'],
  ['срок', 'дедлайн', 'опазд', 'задерж', 'срыв'],
  ['сервер', 'сайт', 'упал', 'сбо', 'авари', 'лежит'],
  ['жалоб', 'отзыв', 'негатив', 'недовол'],
  ['пост', 'контент', 'публикац', 'соцсет'],
]
/** The neighbours as stems, the way the words of a request become stems. */
const SYN: string[][] = RAW_SYN.map((g) => [...new Set(g.map((w) => (w.includes(' ') ? w : stem(w))))])
const near = (q: string): string[] => {
  const out = new Set<string>()
  for (const g of SYN)
    if (g.some((m) => (q.startsWith(m) && m.length >= 3) || (m.startsWith(q) && q.length >= 4))) for (const m of g) if (m !== q && !m.includes(' ')) out.add(m)
  return [...out]
}

/** How well a stem matches a word: the same stem 1, one starting the other 0.7 (both at least four letters). */
function match(q: string, w: string): number {
  if (q === w) return 1
  if (q.length >= 4 && w.length >= 4 && (w.startsWith(q) || q.startsWith(w))) return 0.7
  return 0
}

/**
 * The cases that match, best first. A rare word counts more than a common one (“cold” more than “client”),
 * every word of the request found counts more than one word found, and the whole phrase in a title most;
 * what scores under a fifth of the best match is left out.
 */
export function search(index: Index, query: string): SearchRow[] {
  const qs = [...new Set(words(query))]
  if (!qs.length) return []
  const { docs } = index
  const N = docs.length || 1
  // each word of the request, and its neighbours at a lower weight
  const alts = qs.map((q) => [[q, 1] as [string, number], ...near(q).map((m) => [m, 0.55] as [string, number])])
  // each doc's best match for each word of the request
  const best = docs.map((d) =>
    alts.map((alt) => {
      let b = 0
      for (const [q, aw] of alt) {
        for (const [ws, weight] of d.fields) {
          for (const w of ws) {
            const m = match(q, w) * weight * aw
            if (m > b) b = m
          }
        }
      }
      return b
    }),
  )
  // how rare each word is among the cases
  const idf = qs.map((_, k) => {
    let df = 0
    for (const b of best) if (b[k] > 0) df++
    return Math.log(1 + N / (1 + df))
  })
  const all = idf.reduce((a, b) => a + b, 0) || 1
  const whole = norm(query.trim())
  const scored: [number, SearchRow][] = []
  docs.forEach((d, i) => {
    let score = 0
    let found = 0
    best[i].forEach((b, k) => {
      if (!b) return
      score += b * idf[k]
      found += idf[k]
    })
    if (!score) return
    score *= 0.35 + (0.65 * found) / all
    if (whole.length > 3 && d.title.includes(whole)) score *= 1.6
    scored.push([score, d.row])
  })
  scored.sort((a, b) => b[0] - a[0])
  const top = scored[0]?.[0] ?? 0
  return scored.filter((x) => x[0] >= top * 0.22).map((x) => x[1])
}
