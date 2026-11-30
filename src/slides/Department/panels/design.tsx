import { Palette, Route, Smartphone } from 'lucide-react'
import { Hot } from '../../../components/Kit/Kit'
import type { DepartmentStage } from '../types'
import { L } from '../../../i18n/lang'

export const design: DepartmentStage = {
  layout: 'tall-left',
  panels: [
    {
      title: L('Prototype', 'Прототип'),
      icon: Smartphone,
      meta: L('6 screens', '6 экранов'),
      members: [78, 79, 80],
      area: 'a',
      render: ({ sel, live }) => (
        <div className="ds-proto">
          <Hot on={[78]} sel={sel} className="ds-proto__phone-wrap">
            <div className="ds-phone" role="img" aria-label="Phone prototype showing a list of reports">
              <span className="ds-phone__bar" />
              <span className="ds-phone__title">{L('Reports', 'Отчёты')}</span>
              {[L('Northwind · Monday', 'Northwind · понедельник'), L('Acme · Monthly', 'Acme · ежемесячно'), L('Globex · Q3', 'Globex · Q3')].map((t, k) => (
                <span key={t} className={`ds-phone__card ${k === 0 ? 'is-hot' : ''}`}>
                  {t}
                </span>
              ))}
              <span className="ds-phone__btn">{L('Export', 'Выгрузка')}</span>
              {live && <span className="ds-tap" />}
            </div>
          </Hot>
          <div className="ds-proto__side">
            <Hot on={[79]} sel={sel}>
              <p className="k-label">{L('Simulated users', 'Смоделированные пользователи')}</p>
              <div className="k-list">
                <div className="k-row">
                  <span className="k-dot is-ok" /> <span className="k-grow">{L('Account manager', 'Аккаунт-менеджер')}</span> <span className="k-mono">2:10</span>
                </div>
                <div className="k-row">
                  <span className="k-dot" style={{ background: '#f9894b' }} /> <span className="k-grow">{L('New client', 'Новый клиент')}</span> <span className="k-mono">{L('stuck', 'застрял')}</span>
                </div>
                <div className="k-row">
                  <span className="k-dot is-ok" /> <span className="k-grow">{L('Agency owner', 'Владелец агентства')}</span> <span className="k-mono">1:45</span>
                </div>
              </div>
            </Hot>
            <Hot on={[80]} sel={sel}>
              <div className="k-row">
                <span className="k-tag is-warn">{L('High', 'Высокая')}</span>
                <span className="k-grow k-muted">{L('Export is hard to find', 'Выгрузку трудно найти')}</span>
              </div>
              <p className="k-mono k-muted ds-fix">{L('Move to the report header', 'Перенести в шапку отчёта')}</p>
            </Hot>
          </div>
        </div>
      ),
    },
    {
      title: L('Design system', 'Дизайн-система'),
      icon: Palette,
      meta: 'Brightline',
      members: [71, 72],
      area: 'b',
      render: ({ sel }) => (
        <>
          <Hot on={[71]} sel={sel}>
            <div className="ds-dirs">
              {['A', 'B', 'C'].map((l, k) => (
                <span key={l} className={`ds-dir ds-dir--${k} ${k === 1 ? 'is-pick' : ''}`}>
                  {l}
                </span>
              ))}
            </div>
          </Hot>
          <Hot on={[72]} sel={sel}>
            <div className="k-row ds-tokens">
              {['#16132a', '#7c5cff', '#c9b5ff', '#ffb36b', '#f4f1ff'].map((c) => (
                <span key={c} className="ds-swatch" style={{ background: c }} />
              ))}
              <span className="ds-scale">
                <b>Aa</b>
                <span>Aa</span>
                <small>Aa</small>
              </span>
            </div>
            <div className="k-row ds-comps">
              <span className="ds-btn">{L('Get report', 'Получить отчёт')}</span>
              <span className="ds-input">client@agency.com</span>
            </div>
          </Hot>
        </>
      ),
    },
    {
      title: L('Flows and pages', 'Сценарии и страницы'),
      icon: Route,
      meta: L('Onboarding', 'Онбординг'),
      members: [73, 74, 75, 76, 77],
      area: 'c',
      render: ({ sel }) => (
        <>
          <Hot on={[75, 76]} sel={sel}>
            <div className="ds-flow">
              {[L('Sign up', 'Регистрация'), L('Connect data', 'Подключить данные'), L('First report', 'Первый отчёт')].map((s, k) => (
                <span key={s} className="ds-flow__node">
                  {k > 0 && <span className="ds-flow__line" aria-hidden="true" />}
                  {s}
                </span>
              ))}
            </div>
          </Hot>
          <div className="ds-thumbs">
            <Hot on={[74]} sel={sel} className="ds-thumb">
              <span className="ds-wire ds-wire--hero" />
              <span className="ds-wire" />
              <span className="ds-wire ds-wire--short" />
              <span className="k-label">{L('Landing', 'Лендинг')}</span>
            </Hot>
            <Hot on={[73]} sel={sel} className="ds-thumb">
              <span className="ds-slide" />
              <span className="k-label">{L('Deck', 'Презентация')}</span>
            </Hot>
            <Hot on={[77]} sel={sel} className="ds-thumb">
              <span className="ds-ui">
                <i />
                <i />
                <i />
              </span>
              <span className="k-label">UI</span>
            </Hot>
          </div>
        </>
      ),
    },
  ],
}
