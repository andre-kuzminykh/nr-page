import { LayoutGrid, Play, Send, WandSparkles } from 'lucide-react'
import { Bars, Hot, Type } from '../../../components/Kit/Kit'
import type { DepartmentStage } from '../types'
import { L } from '../../../i18n/lang'

const CH = { blog: L('Blog', 'Блог'), tg: 'Telegram', li: 'LinkedIn', ig: 'Instagram' } as const
type Ch = keyof typeof CH
const WEEK: [string, Ch[]][] = [
  [L('Mon', 'Пн'), ['li', 'tg']],
  [L('Tue', 'Вт'), ['ig']],
  [L('Wed', 'Ср'), ['blog', 'li']],
  [L('Thu', 'Чт'), ['ig', 'tg']],
  [L('Fri', 'Пт'), ['li']],
  [L('Sat', 'Сб'), ['ig']],
  [L('Sun', 'Вс'), []],
]

export const smm: DepartmentStage = {
  layout: 'top-wide',
  panels: [
    {
      title: L('Content plan', 'Контент-план'),
      icon: LayoutGrid,
      meta: L('Week 46', 'Неделя 46'),
      members: [31, 32, 33],
      area: 'a',
      render: ({ sel }) => (
        <div className="sm-plan">
          <Hot on={[32]} sel={sel} className="sm-plan__week">
            <div className="sm-week">
              {WEEK.map(([day, posts]) => (
                <div key={day} className="sm-day">
                  <span className="k-label">{day}</span>
                  {posts.map((p, k) => (
                    <span key={k} className={`sm-post sm-post--${p}`}>
                      {CH[p]}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </Hot>
          <div className="sm-plan__side">
            <Hot on={[31]} sel={sel}>
              <p className="k-label">{L('Engagement by channel', 'Вовлечённость по каналам')}</p>
              <Bars values={[42, 68, 35, 80]} labels={[L('Blog', 'Блог'), 'TG', 'LI', 'IG']} />
            </Hot>
            <Hot on={[33]} sel={sel}>
              <div className="k-row">
                <span className="k-tag">{L('Blog', 'Блог')}</span>
                <span className="k-grow">{L('How agencies win back a day a week', 'Как агентства возвращают себе день в неделю')}</span>
              </div>
            </Hot>
          </div>
        </div>
      ),
    },
    {
      title: L('Studio', 'Студия'),
      icon: WandSparkles,
      meta: L('Instagram post', 'Пост в Instagram'),
      members: [34, 35, 36, 37],
      area: 'b',
      render: ({ sel, live }) => (
        <>
          <Hot on={[35, 36]} sel={sel}>
            <div className={`sm-art ${sel === 36 ? 'is-video' : ''}`} role="img" aria-label="Generated visual for the post">
              <span className="sm-art__glow" />
              <span className="sm-art__title">{L('Reports in minutes', 'Отчёты за минуты')}</span>
              {sel === 36 && (
                <span className="sm-art__play">
                  <Play size={14} strokeWidth={2} fill="currentColor" />
                </span>
              )}
            </div>
          </Hot>
          <Hot on={[37]} sel={sel}>
            <div className="sm-clips" aria-hidden="true">
              <span style={{ flex: 3 }} />
              <span style={{ flex: 2 }} />
              <span style={{ flex: 4 }} />
              <span style={{ flex: 1.5 }} />
              <i className="sm-clips__head" />
            </div>
          </Hot>
          <Hot on={[34]} sel={sel}>
            <p className="sm-caption">
              <Type text="Your clients want answers, not spreadsheets. Here’s how we ship reports in minutes →" play={live && sel === 34} speed={18} />
            </p>
          </Hot>
        </>
      ),
    },
    {
      title: L('Publish and listen', 'Публикация и отклик'),
      icon: Send,
      meta: L('3 channels', '3 канала'),
      members: [38, 39, 40],
      area: 'c',
      render: ({ sel }) => (
        <>
          <Hot on={[38]} sel={sel}>
            <div className="k-list">
              {[
                [L('Today 10:00', 'Сегодня 10:00'), 'LinkedIn', true],
                [L('Today 18:30', 'Сегодня 18:30'), 'Instagram', false],
                [L('Tue 09:00', 'Вт 09:00'), 'Telegram', false],
              ].map(([t, c, done]) => (
                <div key={t as string} className="k-row">
                  <span className={`k-dot ${done ? 'is-ok' : ''}`} />
                  <span className="k-mono k-muted">{t}</span>
                  <span className="k-grow">{c}</span>
                </div>
              ))}
            </div>
          </Hot>
          <Hot on={[39]} sel={sel}>
            <p className="sm-comment">
              <span className="k-muted">{L('“Does it work with Google Sheets?”', '«А с Google Sheets работает?»')}</span>
              <span className="sm-reply">{L('Yes — connect a sheet and the report updates itself.', 'Да — подключите таблицу, и отчёт обновляется сам.')}</span>
            </p>
          </Hot>
          <Hot on={[40]} sel={sel}>
            <div className="k-row">
              <span className="k-tag">{L('Insight', 'Вывод')}</span>
              <span className="k-grow k-muted">{L('Carousels get the most saves this week', 'На этой неделе больше всего сохраняют карусели')}</span>
            </div>
          </Hot>
        </>
      ),
    },
  ],
}
