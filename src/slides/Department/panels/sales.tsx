import { Briefcase, Funnel, Mail, MessagesSquare } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Bar, Hot, Type } from '../../../components/Kit/Kit'
import type { DepartmentStage } from '../types'
import { L } from '../../../i18n/lang'

const FUNNEL: [string, number][] = [
  [L('Contacts', 'Контакты'), 312],
  [L('Sent', 'Отправлено'), 280],
  [L('Replies', 'Ответы'), 41],
  [L('Qualified', 'Квалифицированы'), 18],
  [L('Meetings', 'Встречи'), 9],
  [L('Purchases', 'Покупки'), 3],
]

export const sales: DepartmentStage = {
  layout: 'quad',
  panels: [
    {
      title: L('Offers and audience', 'Офферы и аудитория'),
      icon: Briefcase,
      meta: 'Apollo',
      members: [41, 42, 43],
      area: 'a',
      render: ({ sel }) => (
        <>
          <Hot on={[41]} sel={sel}>
            <div className="k-row sl-product-row">
              <span className="sl-product">Brightline Pro</span>
              <span className="k-grow" />
              <span className="k-mono">{L('€49 / seat', '€49 / место')}</span>
            </div>
            <div className="k-chips sl-gap">
              <span className="k-chip is-on">{L('Small agencies', 'Небольшие агентства')}</span>
              <span className="k-chip">{L('Case · 2 days saved', 'Кейс · 2 дня в месяц')}</span>
              <span className="k-chip">{L('FAQ · 6', 'Вопросы · 6')}</span>
            </div>
          </Hot>
          <Hot on={[42]} sel={sel}>
            <div className="k-chips">
              <span className="k-chip">{L('Agencies', 'Агентства')}</span>
              <span className="k-chip">{L('5–50 people', '5–50 человек')}</span>
              <span className="k-chip">EU</span>
            </div>
            <p className="k-muted sl-note">{L('312 companies · 18 duplicates removed', '312 компаний · убрано 18 дублей')}</p>
          </Hot>
          <Hot on={[43]} sel={sel}>
            <p className="sl-fact">
              {L('Northwind Studio builds client reports in Sheets every Monday.', 'Northwind Studio собирает отчёты клиентам в Sheets каждый понедельник.')}
              <span className="k-mono k-muted"> {L('Source · website', 'Источник · сайт')}</span>
            </p>
          </Hot>
        </>
      ),
    },
    {
      title: L('Sequence', 'Цепочка'),
      icon: Mail,
      meta: 'Northwind Studio',
      members: [44, 45],
      area: 'b',
      render: ({ sel, live }) => (
        <>
          <Hot on={[44]} sel={sel}>
            <div className="sl-seq">
              <span className="k-tag">{L('Day 0', 'День 0')}</span>
              <span className="sl-subject">
                <Type text={L('Your Monday reports, done by 9:00', 'Ваши понедельничные отчёты — готовы к 9:00')} play={live && sel === 44} speed={28} />
              </span>
            </div>
            <div className="sl-seq is-next">
              <span className="k-tag">{L('Day 3', 'День 3')}</span>
              <span className="k-muted">{L('Follow-up · a 2-minute example', 'Напоминание · пример на 2 минуты')}</span>
            </div>
            <div className="sl-seq is-next">
              <span className="k-tag">{L('Day 7', 'День 7')}</span>
              <span className="k-muted">{L('Last touch · case study', 'Последнее касание · кейс')}</span>
            </div>
          </Hot>
          <Hot on={[45]} sel={sel}>
            <div className="k-row">
              <span className="k-dot is-ok" />
              <span className="k-grow k-muted">{L('3 mailboxes · stops on reply, unsubscribe or bounce', '3 ящика · стоп при ответе, отписке или недоставке')}</span>
            </div>
          </Hot>
        </>
      ),
    },
    {
      title: L('Conversations', 'Переписка'),
      icon: MessagesSquare,
      meta: L('Email · Telegram · WhatsApp', 'Почта · Telegram · WhatsApp'),
      members: [46, 48],
      area: 'c',
      render: ({ sel, live }) => (
        <>
          <Hot on={[46]} sel={sel}>
            <div className="sl-chat">
              <p className="sl-msg">{L('Sounds good, but we already use Looker.', 'Звучит хорошо, но мы уже пользуемся Looker.')}</p>
              <p className="sl-msg is-ai">{L('Brightline reads Looker exports too. Shall I share three slots for a 15-minute demo?', 'Brightline читает и выгрузки из Looker. Предложить три слота для демо на 15 минут?')}</p>
            </div>
            <span className="k-chip sl-hand">{L('Hand over to you', 'Передать вам')}</span>
          </Hot>
          <Hot on={[48]} sel={sel}>
            <p className="k-label">{L('LinkedIn · you send it', 'LinkedIn · отправляете вы')}</p>
            <p className="sl-li">
              <Type text={L('Thanks for the reply — happy to show how agencies cut reporting to minutes. Free on Thursday?', 'Спасибо за ответ — покажу, как агентства сокращают отчёты до минут. Удобно в четверг?')} play={live && sel === 48} speed={18} />
            </p>
          </Hot>
        </>
      ),
    },
    {
      title: L('Qualify, book, measure', 'Квалификация, встречи, итоги'),
      icon: Funnel,
      meta: L('This month', 'Этот месяц'),
      members: [47, 49, 50],
      area: 'd',
      render: ({ sel }) => (
        <>
          <Hot on={[47]} sel={sel}>
            <div className="sl-classes">
              <span className="sl-class is-match">
                {L('Small business', 'Малый бизнес')} <span className="k-muted">{L('→ Starter', '→ Старт')}</span>
              </span>
              <span className="sl-class">
                {L('Medium business', 'Средний бизнес')} <span className="k-muted">{L('→ Pro', L('→ Pro', '→ Pro'))}</span>
              </span>
            </div>
          </Hot>
          <Hot on={[49]} sel={sel}>
            <div className="sl-slots">
              {[L('Tue 10:00', 'Вт 10:00'), L('Tue 14:30', 'Вт 14:30'), L('Wed 11:00', 'Ср 11:00')].map((s, k) => (
                <span key={s} className={`sl-slot ${k === 1 ? 'is-booked' : ''}`}>
                  {s}
                </span>
              ))}
              <span className="k-mono k-muted">Google Meet</span>
            </div>
          </Hot>
          <Hot on={[50]} sel={sel}>
            <div className="sl-funnel">
              {FUNNEL.map(([label, v], k) => (
                <span key={label} className="sl-funnel__row" style={{ '--i': k } as CSSProperties}>
                  <span className="sl-funnel__label">{label}</span>
                  <Bar v={v / FUNNEL[0][1]} />
                  <span className="k-mono">{v}</span>
                </span>
              ))}
            </div>
          </Hot>
        </>
      ),
    },
  ],
}
