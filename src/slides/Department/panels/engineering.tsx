import { Activity, Rocket, ShieldCheck, Siren } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Check, Hot, Spark } from '../../../components/Kit/Kit'
import type { DepartmentStage } from '../types'
import { L } from '../../../i18n/lang'

const ROLES = [L('Admin', 'Админ'), L('Developer', 'Разработчик'), L('Support', 'Поддержка')]
const RES = ['Prod', 'Staging', L('Billing', 'Оплата')]
const GRANTS = [
  [1, 1, 1],
  [0, 1, 0],
  [0, 0, 1],
]

export const engineering: DepartmentStage = {
  layout: 'quad',
  panels: [
    {
      title: L('Pipeline', 'Конвейер'),
      icon: Rocket,
      meta: 'main → production',
      members: [97, 92, 93],
      area: 'a',
      render: ({ sel, live }) => (
        <>
          <Hot on={[97]} sel={sel}>
            <div className={`en-stages ${live && sel === 97 ? 'is-run' : 'is-done'}`}>
              {[L('Build', 'Сборка'), L('Test', 'Тесты'), L('Scan', 'Проверка'), L('Deploy', 'Выкладка')].map((s, k) => (
                <span key={s} className="en-stage" style={{ '--i': k } as CSSProperties}>
                  <span className="en-stage__dot" />
                  {s}
                </span>
              ))}
            </div>
          </Hot>
          <Hot on={[92]} sel={sel}>
            <p className="k-mono en-iac">
              <span className="k-tag">IaC</span> {L('plan · 3 to add · 0 to destroy', 'план · 3 добавить · 0 удалить')}
            </p>
          </Hot>
          <Hot on={[93]} sel={sel}>
            <div className="k-chips">
              <span className="k-chip is-on">staging · v2.4.1</span>
              <span className="k-chip is-on">production · v2.4.0</span>
            </div>
          </Hot>
        </>
      ),
    },
    {
      title: L('Access and security', 'Доступы и безопасность'),
      icon: ShieldCheck,
      meta: L('Least privilege', 'Минимум прав'),
      members: [91, 94, 95],
      area: 'b',
      render: ({ sel }) => (
        <>
          <Hot on={[91]} sel={sel}>
            <div className="en-acl" role="img" aria-label="Access matrix of roles and resources">
              <span />
              {RES.map((r) => (
                <span key={r} className="k-label en-acl__col">
                  {r}
                </span>
              ))}
              {ROLES.map((role, ri) => (
                <span key={role} className="en-acl__row">
                  <span className="en-acl__role">{role}</span>
                  {GRANTS[ri].map((g, k) => (
                    <span key={k} className={`en-acl__cell ${g ? 'is-on' : ''}`} />
                  ))}
                </span>
              ))}
            </div>
          </Hot>
          <Hot on={[94]} sel={sel}>
            <div className="k-row">
              <Check done /> <span className="k-grow">{L('Secrets rotated', 'Секреты обновлены')}</span> <span className="k-mono k-muted">{L('2d ago', '2 дня назад')}</span>
            </div>
          </Hot>
          <Hot on={[95]} sel={sel}>
            <div className="k-row">
              <span className="k-dot is-ok" /> <span className="k-grow k-muted">{L('Private network · 2 public ports', 'Частная сеть · 2 открытых порта')}</span>
            </div>
          </Hot>
        </>
      ),
    },
    {
      title: L('Health', 'Состояние'),
      icon: Activity,
      meta: L('Last 24 h', 'Последние 24 ч'),
      members: [99, 96],
      area: 'c',
      render: ({ sel }) => (
        <>
          <Hot on={[99]} sel={sel}>
            <div className="k-row">
              <span className="k-dot is-ok" /> <span className="k-grow">{L('All services healthy', 'Все сервисы в норме')}</span>
              <span className="k-mono">5 / 5</span>
            </div>
            <Spark values={[38, 40, 36, 41, 39, 72, 44, 37, 36, 35, 38, 36]} />
          </Hot>
          <Hot on={[96]} sel={sel}>
            <div className="k-row">
              <span className="k-tag">p95</span>
              <span className="k-grow k-muted">{L('Export API · 210 ms after fix', 'API выгрузки · 210 мс после исправления')}</span>
            </div>
          </Hot>
        </>
      ),
    },
    {
      title: L('Recovery and incidents', 'Восстановление и инциденты'),
      icon: Siren,
      meta: L('On call', 'Дежурство'),
      members: [98, 100],
      area: 'd',
      render: ({ sel }) => (
        <>
          <Hot on={[98]} sel={sel}>
            <div className="k-row">
              <Check done /> <span className="k-grow">{L('Nightly backup · 02:00', 'Ночной бэкап · 02:00')}</span>
            </div>
            <div className="k-row en-gap">
              <Check done /> <span className="k-grow k-muted">{L('Restore tested this week', 'Восстановление проверено на этой неделе')}</span>
            </div>
          </Hot>
          <Hot on={[100]} sel={sel}>
            <div className="k-row">
              <span className="k-tag is-ok">{L('Resolved', 'Решён')}</span>
              <span className="k-grow">{L('Latency spike on exports', 'Всплеск задержки на выгрузках')}</span>
            </div>
            <div className="en-timeline">
              {[L('Detected', 'Обнаружен'), L('Triaged', 'Разобран'), L('Fixed', 'Исправлен'), L('Postmortem', 'Разбор')].map((s, k) => (
                <span key={s} className="en-tl" style={{ '--i': k } as CSSProperties}>
                  {s}
                </span>
              ))}
            </div>
          </Hot>
        </>
      ),
    },
  ],
}
