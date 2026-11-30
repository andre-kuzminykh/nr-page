import { Bug, Inbox, Ticket } from 'lucide-react'
import { Bars, Hot, Sym, Type } from '../../../components/Kit/Kit'
import type { DepartmentStage } from '../types'
import { L } from '../../../i18n/lang'

export const support: DepartmentStage = {
  layout: 'tall-left',
  panels: [
    {
      title: L('Inbox', 'Входящие'),
      icon: Inbox,
      meta: L('Email · web · messengers', 'Почта · сайт · мессенджеры'),
      members: [51, 52, 53, 54],
      area: 'a',
      render: ({ sel, live }) => (
        <>
          <div className="k-list sp-threads">
            <Hot on={[52]} sel={sel}>
              <div className="k-row">
                <span className="k-tag">{L('Email', 'Почта')}</span>
                <span className="k-grow">{L('How do I export a report to PDF?', 'Как выгрузить отчёт в PDF?')}</span>
                <span className="k-mono k-muted">{L('2m', '2 мин')}</span>
              </div>
            </Hot>
            <Hot on={[53]} sel={sel}>
              <div className="k-row">
                <span className="k-tag">{L('Web', 'Сайт')}</span>
                <span className="k-grow">{L('Can I invite my client as a viewer?', 'Можно пригласить клиента только на просмотр?')}</span>
                <span className="k-mono k-muted">{L('6m', '6 мин')}</span>
              </div>
            </Hot>
            <Hot on={[54]} sel={sel}>
              <div className="k-row">
                <span className="k-tag">Telegram</span>
                <span className="k-grow">{L('Sync stopped after password change', 'Синхронизация остановилась после смены пароля')}</span>
                <span className="k-mono k-muted">{L('9m', '9 мин')}</span>
              </div>
              <div className="k-row">
                <span className="k-tag">WhatsApp</span>
                <span className="k-grow">{L('Where do I find invoices?', 'Где найти счета?')}</span>
                <span className="k-mono k-muted">{L('14m', '14 мин')}</span>
              </div>
            </Hot>
          </div>
          <Hot on={[51]} sel={sel}>
            <p className="k-label">{L('Answer · from verified knowledge', 'Ответ · из проверенных знаний')}</p>
            <p className="sp-answer">
              <Type
                text="Open the report, choose Share → Export, then PDF. Large reports arrive by email within a minute."
                play={live && (sel === 51 || sel === 52)}
                speed={16}
              />
            </p>
            <span className="k-chip">{L('Help center · Export', 'Справка · Выгрузка')}</span>
          </Hot>
        </>
      ),
    },
    {
      title: L('Ticket 2481', 'Заявка 2481'),
      icon: Ticket,
      meta: L('Sync stopped', 'Синхронизация остановилась'),
      members: [55, 56, 59],
      area: 'b',
      render: ({ sel }) => (
        <>
          <Hot on={[56]} sel={sel}>
            <div className="k-chips">
              <span className="k-chip is-on">{L('Intent · Access', 'Намерение · доступ')}</span>
              <span className="k-chip is-on">{L('Urgency · High', 'Срочность · высокая')}</span>
              <span className="k-chip">{L('Route · Tech', 'Куда · техподдержка')}</span>
            </div>
          </Hot>
          <Hot on={[55]} sel={sel}>
            <div className="sp-states">
              {[L('Open', 'Открыта'), L('Assigned', 'Назначена'), L('Waiting', 'Ждёт ответа'), L('Resolved', 'Решена')].map((s, k) => (
                <span key={s} className={`sp-state ${k <= 1 ? 'is-done' : ''} ${k === 1 ? 'is-now' : ''}`}>
                  {s}
                </span>
              ))}
            </div>
          </Hot>
          <Hot on={[59]} sel={sel}>
            <div className="k-row">
              <span className="k-tag is-warn">{L('2nd line', '2-я линия')}</span>
              <span className="k-grow k-muted">{L('Tech lead · reply within 2 h', 'Техлид · ответ в течение 2 ч')}</span>
            </div>
          </Hot>
        </>
      ),
    },
    {
      title: L('Into the product', 'В продукт'),
      icon: Bug,
      meta: L('Tasks for Management', 'Задачи для менеджмента'),
      members: [57, 58, 60],
      area: 'c',
      render: ({ sel }) => (
        <>
          <Hot on={[57]} sel={sel}>
            <div className="k-row">
              <span className="k-tag is-warn">{L('Bug', 'Баг')}</span>
              <span className="k-grow">{L('Export fails above 50 pages', 'Выгрузка падает на отчётах длиннее 50 страниц')}</span>
            </div>
            <p className="k-mono k-muted sp-steps">{L('1 Open report · 2 Export PDF · 3 Timeout', '1 Открыть отчёт · 2 Выгрузить PDF · 3 Тайм-аут')}</p>
          </Hot>
          <Hot on={[58]} sel={sel}>
            <div className="k-row">
              <span className="k-tag">{L('Idea', 'Идея')}</span>
              <span className="k-grow">{L('Scheduled exports', 'Выгрузка по расписанию')}</span>
              <span className="k-mono k-muted">{L('12 asked', 'Просили 12 раз')}</span>
            </div>
          </Hot>
          <Hot on={[60]} sel={sel}>
            <Bars values={[34, 21, 14, 9]} labels={[L('Export', 'Выгрузка'), L('Access', 'Доступ'), L('Billing', 'Оплата'), L('Sync', 'Синхронизация')]} />
          </Hot>
          <div className="k-row sp-handoff">
            <Sym n={4} />
            <span className="k-grow k-muted">{L('New tasks in Task Management', 'Новые задачи в управлении задачами')}</span>
          </div>
        </>
      ),
    },
  ],
}
