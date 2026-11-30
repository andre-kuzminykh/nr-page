import { Lightbulb, Map, Quote } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Hot, Spark, Type } from '../../../components/Kit/Kit'
import type { DepartmentStage } from '../types'
import { L } from '../../../i18n/lang'

const DOTS: [string, number, number][] = [
  ['A', 22, 30],
  ['B', 70, 24],
  ['C', 58, 66],
  ['D', 30, 74],
]

export const marketing: DepartmentStage = {
  layout: 'tall-right',
  panels: [
    {
      title: L('Market map', 'Карта рынка'),
      icon: Map,
      meta: L('AI tools for agencies', 'ИИ-инструменты для агентств'),
      members: [21, 22],
      area: 'a',
      render: ({ sel }) => (
        <>
          <Hot on={[21]} sel={sel}>
            <div className="mk-map" role="img" aria-label="Positioning map with four competitors and an open opportunity">
              <span className="mk-map__ax mk-map__ax--x k-label">{L('Price →', 'Цена →')}</span>
              <span className="mk-map__ax mk-map__ax--y k-label">{L('Depth →', 'Глубина →')}</span>
              <span className="mk-map__gap">{L('Opportunity', 'Возможность')}</span>
              {DOTS.map(([l, x, y], k) => (
                <span key={l} className="mk-map__dot" style={{ left: `${x}%`, top: `${y}%`, '--i': k } as CSSProperties}>
                  {l}
                </span>
              ))}
            </div>
          </Hot>
          <Hot on={[22]} sel={sel}>
            <div className="k-row">
              <span className="k-tag">B</span>
              <span className="k-grow k-muted">{L('Changed pricing · new free plan', 'Сменили цены · новый бесплатный тариф')}</span>
              <span className="k-mono">{L('2d', '2 дн')}</span>
            </div>
          </Hot>
        </>
      ),
    },
    {
      title: L('Customers', 'Клиенты'),
      icon: Quote,
      meta: L('Small agencies', 'Небольшие агентства'),
      members: [23, 28, 30],
      area: 'b',
      render: ({ sel }) => (
        <>
          <Hot on={[23, 30]} sel={sel}>
            <p className="mk-quote">{L('“We lose a day every week on client reports.”', '«Каждую неделю теряем день на отчёты клиентам»')}</p>
            <div className="k-chips">
              <span className="k-chip is-on">{L('Pain · 14 mentions', 'Боль · 14 упоминаний')}</span>
              <span className="k-chip">{L('5–20 people', '5–20 человек')}</span>
            </div>
          </Hot>
          <Hot on={[28]} sel={sel}>
            <div className="mk-journey">
              {[L('Aware', 'Узнал'), L('Consider', 'Сравнивает'), L('Buy', 'Покупает'), L('Use', 'Пользуется')].map((s, k) => (
                <span key={s} className={`mk-step ${k === 2 ? 'is-friction' : ''}`}>
                  {s}
                </span>
              ))}
            </div>
          </Hot>
        </>
      ),
    },
    {
      title: L('Product concept', 'Концепция продукта'),
      icon: Lightbulb,
      meta: 'v1',
      members: [24, 25, 26, 27, 29],
      area: 'c',
      render: ({ sel, live }) => (
        <>
          <Hot on={[24]} sel={sel}>
            <p className="k-label">{L('Positioning', 'Позиционирование')}</p>
            <p className="mk-statement">
              <Type
                text="For small agencies who lose time on reporting, Brightline turns client data into ready reports in minutes."
                play={live && sel === 24}
                speed={16}
              />
            </p>
          </Hot>
          <Hot on={[25]} sel={sel}>
            <div className="mk-model">
              <span>
                <span className="k-label">{L('Value', 'Ценность')}</span>{L('Reports in minutes', 'Отчёты за минуты')}
              </span>
              <span>
                <span className="k-label">{L('Channel', 'Канал')}</span>{L('Agency partners', 'Партнёры-агентства')}
              </span>
              <span>
                <span className="k-label">{L('Revenue', 'Выручка')}</span>{L('Per seat', 'За место')}
              </span>
            </div>
          </Hot>
          <Hot on={[26]} sel={sel}>
            <div className="k-row mk-brand">
              <span className="mk-sw" style={{ background: '#1d1a3a' }} />
              <span className="mk-sw" style={{ background: '#7c5cff' }} />
              <span className="mk-sw" style={{ background: '#ffb36b' }} />
              <span className="mk-aa">Aa</span>
              <span className="k-grow k-muted">{L('Clear · warm · expert', 'Ясно · тепло · экспертно')}</span>
            </div>
          </Hot>
          <Hot on={[27]} sel={sel}>
            <div className="mk-gtm">
              {[
                [L('Pilot', 'Пилот'), L('Nov', 'Ноя')],
                [L('Launch', 'Запуск'), L('Jan', 'Янв')],
                [L('Partners', 'Партнёры'), L('Mar', 'Мар')],
              ].map(([s, m]) => (
                <span key={s} className="mk-gtm__step">
                  <span className="k-dot" />
                  {s}
                  <span className="k-mono k-muted">{m}</span>
                </span>
              ))}
            </div>
          </Hot>
          <Hot on={[29]} sel={sel}>
            <div className="k-row">
              <span className="k-grow k-muted">{L('Sign-ups per week', 'Регистраций в неделю')}</span>
            </div>
            <Spark values={[3, 4, 4, 6, 5, 8, 9, 12, 11, 15]} />
          </Hot>
        </>
      ),
    },
  ],
}
