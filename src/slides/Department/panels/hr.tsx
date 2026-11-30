import { HeartHandshake, Radar, UserSearch } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Avatar, Bar, Check, Hot, Type } from '../../../components/Kit/Kit'
import type { DepartmentStage } from '../types'
import { L } from '../../../i18n/lang'

const SKILLS = ['UX', L('Motion', 'Моушн'), L('Copy', 'Тексты'), L('Data', 'Данные')]
// 0 none · 1 basic · 2 strong — per role
const MATRIX: [string, number[]][] = [
  [L('Designer', 'Дизайнер'), [2, 0, 1, 1]],
  [L('Frontend', 'Фронтенд'), [1, 0, 0, 2]],
  [L('Marketer', 'Маркетолог'), [1, 1, 2, 1]],
]

export const hr: DepartmentStage = {
  layout: 'tall-left',
  panels: [
    {
      title: L('Skills map', 'Карта навыков'),
      icon: Radar,
      meta: L('Product team', 'Команда продукта'),
      members: [11, 19, 20],
      area: 'a',
      render: ({ sel, live }) => (
        <>
          <Hot on={[11]} sel={sel}>
            <p className="k-label">{L('Role', 'Роль')}</p>
            <p className="hr-role">{L('Motion Designer', 'Моушн-дизайнер')}</p>
            <p className="k-muted hr-resp">
              <Type text="Brings the product to life: onboarding animations, release videos, micro-interactions." play={live && sel === 11} />
            </p>
            <div className="k-chips">
              <span className="k-chip is-on">{L('Motion', 'Моушн')}</span>
              <span className="k-chip">Figma</span>
              <span className="k-chip">After Effects</span>
            </div>
          </Hot>
          <Hot on={[19]} sel={sel}>
            <div className="hr-matrix" role="img" aria-label="Skill matrix: the team has no strong motion skills">
              <span />
              {SKILLS.map((s) => (
                <span key={s} className="k-label hr-matrix__col">
                  {s}
                </span>
              ))}
              {MATRIX.map(([role, levels]) => (
                <span key={role} className="hr-matrix__row">
                  <span className="hr-matrix__role">{role}</span>
                  {levels.map((l, k) => (
                    <span key={k} className={`hr-dot hr-dot--${l} ${k === 1 ? 'is-gap' : ''}`} />
                  ))}
                </span>
              ))}
            </div>
            <div className="hr-decide">
              <span className="k-tag is-warn">{L('Gap · Motion', 'Пробел · моушн')}</span>
              <span className="hr-option">
                <span className="k-label">{L('Develop', 'Развить')}</span>{L('3-week course for the Designer', 'Курс на 3 недели для дизайнера')}
              </span>
              <span className="hr-option is-pick">
                <span className="k-label">{L('Hire', 'Нанять')}</span>{L('Motion Designer, part-time', 'Моушн-дизайнер, частичная занятость')}
              </span>
            </div>
          </Hot>
          <Hot on={[20]} sel={sel}>
            <div className="k-row">
              <span className="k-grow">{L('Q3 review · Designer', 'Итоги Q3 · Дизайнер')}</span>
              <span className="k-mono">{L('4 / 5 goals', '4 из 5 целей')}</span>
            </div>
            <Bar v={0.8} />
          </Hot>
        </>
      ),
    },
    {
      title: L('Hiring', 'Найм'),
      icon: UserSearch,
      meta: L('Motion Designer', 'Моушн-дизайнер'),
      members: [12, 13, 14],
      area: 'b',
      render: ({ sel }) => (
        <>
          <Hot on={[12, 13]} sel={sel}>
            <div className="k-row">
              <span className="k-grow k-muted">{L('24 profiles found · screened by CV', 'Найдено 24 профиля · отобраны по резюме')}</span>
            </div>
            <div className="k-list">
              {[
                [L('Candidate A', 'Кандидат А'), 0.92, 1],
                [L('Candidate B', 'Кандидат Б'), 0.81, 3],
                [L('Candidate C', 'Кандидат В'), 0.64, 5],
              ].map(([name, v, h]) => (
                <div key={name as string} className="k-row">
                  <Avatar name={name as string} hue={h as number} />
                  <span className="hr-cand">{name}</span>
                  <Bar v={v as number} />
                  <span className="k-mono">{Math.round((v as number) * 100)}%</span>
                </div>
              ))}
            </div>
          </Hot>
          <Hot on={[14]} sel={sel}>
            <div className="k-row">
              <span className="k-tag">{L('Interview', 'Собеседование')}</span>
              <span className="k-grow">{L('Structured · 6 questions · scorecard', 'По плану · 6 вопросов · оценочный лист')}</span>
            </div>
          </Hot>
        </>
      ),
    },
    {
      title: L('People', 'Люди'),
      icon: HeartHandshake,
      meta: L('This week', 'Эта неделя'),
      members: [15, 16, 17, 18],
      area: 'c',
      render: ({ sel }) => (
        <div className="k-list">
          <Hot on={[15]} sel={sel}>
            <div className="k-row">
              <Check done /> <span className="k-grow">{L('Onboarding · accounts and first task', 'Онбординг · доступы и первая задача')}</span>
              <span className="k-mono">{L('Day 2', 'День 2')}</span>
            </div>
          </Hot>
          <Hot on={[16]} sel={sel}>
            <div className="k-row">
              <span className="k-grow k-muted">{L('“How do I book a vacation?” — answered', '«Как оформить отпуск?» — ответ дан')}</span>
            </div>
          </Hot>
          <Hot on={[17]} sel={sel}>
            <div className="hr-load">
              {[0.6, 0.9, 1.18, 0.75].map((v, k) => (
                <span key={k} className={`hr-load__bar ${v > 1 ? 'is-over' : ''}`} style={{ '--v': Math.min(v, 1.2) / 1.2 } as CSSProperties} />
              ))}
              <span className="k-mono k-muted">{L('Workload', 'Загрузка')}</span>
            </div>
          </Hot>
          <Hot on={[18]} sel={sel}>
            <div className="k-row">
              <span className="k-tag is-warn">118%</span>
              <span className="k-grow k-muted">{L('Frontend overloaded — suggest rebalancing', 'Фронтенд перегружен — предложено перераспределить')}</span>
            </div>
          </Hot>
        </div>
      ),
    },
  ],
}
