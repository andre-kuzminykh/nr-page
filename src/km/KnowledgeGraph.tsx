import { L } from '../i18n/lang'
import type { CSSProperties } from 'react'

export type Kind = 'goal' | 'task' | 'person' | 'process' | 'role' | 'booking' | 'money' | 'note'

interface Node {
  id: string
  name: string
  kind: Kind
  /** wide layout and narrow layout positions (centre of the card) */
  at: [number, number]
  sm: [number, number]
}

/** A slice of a company's knowledge graph (the product's demo workspace): records, joined by typed links. */
const NODES: Node[] = [
  { id: 'launch', name: L('Launch Neuronium 1.0', 'Запуск Нейрония 1.0'), kind: 'goal', at: [230, 70], sm: [270, 290] },
  { id: 'cyprus', name: L('Cyprus AI market review', 'Обзор рынка ИИ на Кипре'), kind: 'goal', at: [650, 70], sm: [190, 40] },
  { id: 'demo', name: L('Fund portfolio demo', 'Демо портфеля фонда'), kind: 'task', at: [110, 190], sm: [270, 370] },
  { id: 'am', name: L('Alex Mercer', 'Алекс Мерсер'), kind: 'person', at: [330, 190], sm: [90, 290] },
  { id: 'draft', name: L('Draft the article', 'Черновик статьи'), kind: 'task', at: [560, 190], sm: [95, 120] },
  { id: 'proof', name: L('Proofread & publish', 'Вычитка и публикация'), kind: 'task', at: [790, 190], sm: [285, 120] },
  { id: 'mk', name: L('Maria Kovacs', 'Мария Ковач'), kind: 'person', at: [150, 310], sm: [85, 370] },
  { id: 'book', name: L('Booking', 'Бронирование'), kind: 'booking', at: [400, 310], sm: [110, 450] },
  { id: 'sources', name: L('Collect market sources', 'Собрать источники'), kind: 'task', at: [680, 310], sm: [190, 200] },
  { id: 'ls', name: L('Lena Stone', 'Лена Стоун'), kind: 'person', at: [270, 430], sm: [290, 450] },
  { id: 'acc', name: L('300.00 EUR', '300,00 EUR'), kind: 'money', at: [560, 430], sm: [200, 530] },
]

const EDGES: [string, string][] = [
  ['draft', 'cyprus'],
  ['proof', 'cyprus'],
  ['sources', 'cyprus'],
  ['demo', 'launch'],
  ['am', 'draft'],
  ['am', 'launch'],
  ['mk', 'demo'],
  ['book', 'demo'],
  ['book', 'ls'],
  ['acc', 'ls'],
  ['acc', 'book'],
]

const byId = Object.fromEntries(NODES.map((n) => [n.id, n]))
const w = (n: Node) => n.name.length * 7.6 + 46

function Layout({ narrow, lit, on }: { narrow: boolean; lit: string[]; on: boolean }) {
  const pos = (n: Node) => (narrow ? n.sm : n.at)
  const litEdge = ([a, b]: [string, string]) => lit.includes(a) && lit.includes(b)
  return (
    <svg className={`kg ${narrow ? 'kg--sm' : 'kg--lg'} ${on ? 'is-on' : ''} ${lit.length ? 'is-walking' : ''}`} viewBox={narrow ? '0 0 380 580' : '0 0 920 500'} aria-hidden="true">
      {EDGES.map((e, i) => {
        const [x1, y1] = pos(byId[e[0]])
        const [x2, y2] = pos(byId[e[1]])
        const lit = litEdge(e)
        return (
          <g key={i}>
            <line className={`kg-e ${lit ? 'is-lit' : ''}`} style={{ '--i': i } as CSSProperties} x1={x1} y1={y1} x2={x2} y2={y2} pathLength={1} />
            {/* a spark runs along a lit link, from the record found to the next */}
            {lit && <line className="kg-spark" x1={x2} y1={y2} x2={x1} y2={y1} pathLength={1} />}
          </g>
        )
      })}
      {NODES.map((n, i) => {
        const [x, y] = pos(n)
        const width = w(n) * (narrow ? 0.94 : 1)
        return (
          <g key={n.id} className={`kg-n is-${n.kind} ${lit.includes(n.id) ? 'is-lit' : ''}`} style={{ '--i': i } as CSSProperties} transform={`translate(${x} ${y})`}>
            <rect x={-width / 2} y={-19} width={width} height={38} rx={19} />
            <circle cx={-width / 2 + 18} cy={0} r={4.5} />
            <text x={8} y={5} textAnchor="middle">
              {n.name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/** The graph: it draws itself when `on`, and the records in `lit` light up with the links between them. */
export function KnowledgeGraph({ on, lit }: { on: boolean; lit: string[] }) {
  return (
    <div className="kg-wrap">
      <Layout narrow={false} lit={lit} on={on} />
      <Layout narrow lit={lit} on={on} />
    </div>
  )
}
