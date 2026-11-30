import { FileSearch, FileText, Scale } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Hot, Spark } from '../../../components/Kit/Kit'
import type { DepartmentStage } from '../types'
import { L } from '../../../i18n/lang'

const DOCS = {
  PRD: [L('Goal · reports in under 15 minutes', 'Цель · отчёт быстрее 15 минут'), L('Users · agency account managers', 'Пользователи · аккаунт-менеджеры агентств'), L('Must · Sheets and Looker import', 'Обязательно · импорт из Sheets и Looker'), L('Success · 5 pilots weekly active', 'Успех · 5 пилотов активны каждую неделю')],
  BRD: [L('Process · Monday client reporting', 'Процесс · понедельничные отчёты клиентам'), L('Policy · client data stays in EU', 'Правило · данные клиентов остаются в ЕС'), L('Owner · Head of Delivery', 'Владелец · руководитель delivery'), L('Accept · signed off by 3 pilots', 'Приёмка · подтвердили 3 пилота')],
  TRD: [L('API · import jobs, 60 s timeout', 'API · задачи импорта, тайм-аут 60 с'), L('Data · 50 MB per report', 'Данные · 50 МБ на отчёт'), L('Security · SSO and audit log', 'Безопасность · SSO и журнал действий'), L('Latency · p95 under 2 s', 'Задержка · p95 до 2 с')],
} as const
type Doc = keyof typeof DOCS
const docFor = (sel: number): Doc => (sel === 64 ? 'BRD' : sel === 65 ? 'TRD' : 'PRD')

export const analytics: DepartmentStage = {
  layout: 'tall-right',
  panels: [
    {
      title: L('Deep research', 'Глубокое исследование'),
      icon: FileSearch,
      meta: L('12 sources', '12 источников'),
      members: [61, 62],
      area: 'a',
      render: ({ sel }) => (
        <>
          <Hot on={[61]} sel={sel}>
            <ul className="an-findings">
              <li>
                {L('Interviewed agencies lose most of Monday to reports', 'Опрошенные агентства тратят почти весь понедельник на отчёты')} <sup>1</sup>
              </li>
              <li>
                {L('Their reports usually start in spreadsheets', 'Их отчёты обычно начинаются в таблицах')} <sup>2</sup>
              </li>
            </ul>
            <div className="k-chips">
              <span className="k-chip">{L('Interviews · 9', 'Интервью · 9')}</span>
              <span className="k-chip">{L('Industry report', 'Отраслевой отчёт')}</span>
            </div>
          </Hot>
          <Hot on={[62]} sel={sel}>
            <div className="an-flow">
              <span className="an-flow__box">
                <span className="k-label">{L('Today', 'Сейчас')}</span>{L('6 h by hand', '6 ч вручную')}
              </span>
              <span className="an-flow__arrow" aria-hidden="true" />
              <span className="an-flow__box is-to">
                <span className="k-label">{L('Target', 'Цель')}</span>{L('15 min', '15 мин')}
              </span>
            </div>
          </Hot>
        </>
      ),
    },
    {
      title: L('Decide', 'Решение'),
      icon: Scale,
      meta: L('Pilot pricing', 'Цена пилота'),
      members: [67, 68, 70],
      area: 'b',
      render: ({ sel }) => (
        <>
          <div className="an-decide">
            <Hot on={[68]} sel={sel} className="an-decide__chart">
              <p className="k-label">{L('Activation', 'Активация')}</p>
              <Spark values={[12, 14, 13, 18, 22, 21, 27, 31]} />
            </Hot>
            <Hot on={[67]} sel={sel} className="an-decide__risk">
              <div className="an-risk" role="img" aria-label="Risk matrix">
                {Array.from({ length: 9 }, (_, k) => (
                  <span key={k} className={`an-risk__cell ${[2, 4].includes(k) ? 'is-mid' : ''} ${k === 2 ? 'is-risk' : ''}`} />
                ))}
              </div>
            </Hot>
          </div>
          <Hot on={[70]} sel={sel}>
            <div className="an-options">
              <span className="an-opt">
                <span className="k-label">A</span>{L('Free pilot', 'Бесплатный пилот')}
              </span>
              <span className="an-opt is-pick">
                <span className="k-label">{L('B · recommended', 'Б · рекомендуем')}</span>{L('Paid pilot, 50% off', 'Платный пилот, скидка 50%')}
              </span>
            </div>
          </Hot>
        </>
      ),
    },
    {
      title: L('Requirements', 'Требования'),
      icon: FileText,
      meta: L('Mobile App', 'Приложение'),
      members: [63, 64, 65, 66, 69],
      area: 'c',
      render: ({ sel }) => {
        const doc = docFor(sel)
        return (
          <>
            <Hot on={[63, 64, 65]} sel={sel}>
              <div className="an-tabs" role="presentation">
                {(Object.keys(DOCS) as Doc[]).map((k) => (
                  <span key={k} className={`an-tab ${k === doc ? 'is-on' : ''}`}>
                    {k}
                  </span>
                ))}
              </div>
              <ul key={doc} className="an-doc">
                {DOCS[doc].map((line, k) => (
                  <li key={line} className="k-in" style={{ '--i': k } as CSSProperties}>
                    {line}
                  </li>
                ))}
              </ul>
            </Hot>
            <Hot on={[66]} sel={sel}>
              <p className="k-label">{L('Backlog', 'Бэклог')}</p>
              <div className="k-list">
                {[
                  ['IMP-1', L('Import from Google Sheets', 'Импорт из Google Sheets'), '5'],
                  ['REP-4', L('Export report to PDF', 'Выгрузка отчёта в PDF'), '3'],
                  ['AUT-2', L('Sign in with Google', 'Вход через Google'), '2'],
                ].map(([id, t, pts]) => (
                  <div key={id} className="k-row">
                    <span className="k-mono k-muted">{id}</span>
                    <span className="k-grow">{t}</span>
                    <span className="k-tag">{pts} pts</span>
                  </div>
                ))}
              </div>
            </Hot>
            <Hot on={[69]} sel={sel}>
              <div className="k-row">
                <span className="k-tag">{L('Report', 'Отчёт')}</span>
                <span className="k-grow k-muted">{L('Weekly product report · 4 charts', 'Еженедельный отчёт по продукту · 4 графика')}</span>
              </div>
            </Hot>
          </>
        )
      },
    },
  ],
}
