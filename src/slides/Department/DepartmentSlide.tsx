import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { FAMILY } from '../../components/Element/Element'
import { Panel, useParallax } from '../../components/Kit/Kit'
import { useDeck, type SlideProps } from '../../components/SlideController/DeckContext'
import { DEPARTMENT_ICON } from '../../components/ui/icons'
import { DEPARTMENTS, departmentById, employeeByN, type DepartmentId } from '../../data/departments'
import { isEmployeeOpen } from '../../data/release.ts'
import { useInterval } from '../../hooks/useInterval'
import { onFocusEmployee } from '../../lib/events'
import { STAGES } from './panels'
import './Department.css'

const d = (ms: number) => ({ '--d': ms }) as CSSProperties
/** Each AI employee's piece of interface plays for five seconds, then the next one comes. */
const CYCLE_MS = 5000

/** A name on two lines, as even as its words allow. */
function twoLines(name: string): string[] {
  const w = name.split(' ')
  if (w.length < 2) return [name]
  let best = 1
  let score = Infinity
  for (let i = 1; i < w.length; i++) {
    const s = Math.max(w.slice(0, i).join(' ').length, w.slice(i).join(' ').length)
    if (s < score) {
      score = s
      best = i
    }
  }
  return [w.slice(0, best).join(' '), w.slice(best).join(' ')]
}

/**
 * A department block: its ten AI employees as elements and one interface at a time.
 * Every five seconds the next AI employee takes over: its interface comes forward and the
 * exact part it is responsible for lights up. Picking an element stops the autoplay.
 * While only one of its AI employees is open, that one leads the block: its name is the title,
 * then what it does and its element, and its own show plays round after round.
 */
export function DepartmentSlide({ department, active, shown }: SlideProps & { department: DepartmentId }) {
  const { reducedMotion } = useDeck()
  const dept = departmentById(department)
  const row = DEPARTMENTS.indexOf(dept)
  const Icon = DEPARTMENT_ICON[department]
  const stage = STAGES[department]
  // only the AI employees that are open on the site
  const members = useMemo(() => dept.members.filter((m) => isEmployeeOpen(m.n)), [dept])
  const order = useMemo(() => (stage.order ?? dept.members.map((m) => m.n)).filter(isEmployeeOpen), [stage, dept])
  const solo = members.length === 1 ? members[0] : null
  const show = solo ? stage.solo?.[solo.n] : undefined
  const [sel, setSel] = useState(order[0])
  const [auto, setAuto] = useState(true)
  const [round, setRound] = useState(0)
  // the visitor is using the solo show (typing into its bar): its rounds wait
  const [held, setHeld] = useState(false)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const stripRef = useRef<HTMLDivElement>(null)
  const stageRef = useParallax<HTMLDivElement>(active && !reducedMotion)

  useEffect(() => {
    if (!shown) {
      setSel(order[0])
      setAuto(true)
      setRound(0)
      setHeld(false)
    }
  }, [shown, order])

  useEffect(
    () =>
      onFocusEmployee((n) => {
        if (members.some((m) => m.n === n)) {
          setSel(n)
          setAuto(false)
        }
      }),
    [members],
  )

  const live = active && !reducedMotion
  useInterval(
    () => setSel((s) => order[(order.indexOf(s) + 1) % order.length]),
    live && auto && !solo ? CYCLE_MS : null,
  )
  // the solo show: the line under the element fills up, and the next round starts
  useInterval(() => setRound((r) => r + 1), show && live && !held ? show.ms : null)

  const pick = (n: number) => {
    setSel(n)
    // with one AI employee there is nothing else to play: its show keeps going
    if (!solo) setAuto(false)
  }

  const onStripKey = (e: KeyboardEvent) => {
    const i = members.findIndex((m) => m.n === sel)
    const n = members.length
    let next: number | null = null
    if (e.key === 'ArrowRight') next = (i + 1) % n
    if (e.key === 'ArrowLeft') next = (i + n - 1) % n
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = n - 1
    if (next === null) return
    e.preventDefault()
    pick(members[next].n)
    tabs.current[next]?.focus()
  }

  // on a phone the elements are one row that scrolls sideways: the selected one is kept in view
  useEffect(() => {
    const row = stripRef.current
    const tab = tabs.current[members.findIndex((m) => m.n === sel)]
    if (!row || !tab || row.scrollWidth <= row.clientWidth + 1) return
    const left = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2
    row.scrollTo({ left: Math.max(0, left), behavior: active && !reducedMotion ? 'smooth' : 'auto' })
  }, [sel, members, active, reducedMotion])

  // the lit part of a piece of interface that runs past its window (a phone, a low window) scrolls into view
  useEffect(() => {
    const root = stageRef.current
    if (!root) return
    const t = window.setTimeout(() => {
      for (const body of root.querySelectorAll<HTMLElement>('.dept__slot .pn__body')) {
        const hot = body.closest('.dept__slot.is-focus') ? body.querySelector<HTMLElement>('.hot.is-hot') : null
        let to = 0
        if (hot && body.scrollHeight > body.clientHeight + 1) {
          const b = body.getBoundingClientRect()
          const z = b.height / body.clientHeight || 1
          const h = hot.getBoundingClientRect()
          const top = (h.top - b.top) / z + body.scrollTop
          const bottom = (h.bottom - b.top) / z + body.scrollTop
          const room = body.clientHeight - 26
          to = bottom - top > room || top < 16 ? Math.max(0, top - 16) : Math.max(0, Math.min(top - 16, bottom - room))
          if (bottom <= room) to = 0
        }
        body.dataset.scrolled = to > 0 ? 'true' : ''
        if (Math.abs(body.scrollTop - to) > 1) body.scrollTo({ top: to, behavior: active && !reducedMotion ? 'smooth' : 'auto' })
      }
    }, 60)
    return () => window.clearTimeout(t)
  }, [sel, active, reducedMotion, stageRef])

  const focusIdx = Math.max(0, stage.panels.findIndex((p) => p.members.includes(sel)))
  const current = employeeByN(sel)

  const strip = (
    <div
      ref={stripRef}
      className={`dept__strip ${auto && live && !solo ? 'is-auto' : ''} ${show && live && !held ? 'is-live' : ''}`}
      role="tablist"
      aria-label={`${dept.name} AI employees`}
      onKeyDown={onStripKey}
    >
      {members.map((m, i) => (
        <button
          key={m.n}
          ref={(el) => {
            tabs.current[i] = el
          }}
          type="button"
          role="tab"
          id={`tab-${m.n}`}
          aria-selected={m.n === sel}
          aria-controls={`stage-${department}`}
          tabIndex={m.n === sel ? 0 : -1}
          className="dept__el rv rv--scale"
          style={{ '--d': 320 + i * 45 } as CSSProperties}
          data-name={m.name}
          onClick={() => pick(m.n)}
        >
          <span className="dept__el-n">{m.n}</span>
          <span className="dept__el-sym">{m.symbol}</span>
          <span className="sr-only">{m.name}</span>
          {show && <span key={round} className="dept__el-load" aria-hidden="true" />}
        </button>
      ))}
    </div>
  )

  return (
    <div
      className={`slide__frame dept dept--${department} ${solo ? 'is-solo' : ''}`}
      style={{ '--fam': FAMILY[row], '--solo-ms': `${show?.ms ?? CYCLE_MS}ms` } as CSSProperties}
    >
      <div className="dept__text">
        <p className="dept__label rv" style={d(0)}>
          <Icon size={15} strokeWidth={1.7} aria-hidden="true" />
          <span>{dept.name}</span>
          {!solo && <span className="dept__count">{members.length} AI employees</span>}
        </p>
        <h2 className="h2 dept__title">
          {(solo ? twoLines(solo.lead?.title ?? solo.name) : dept.headline).map((line, k) => (
            <span key={k} className="mask" style={d(60 + k * 80)}>
              <span>{line}</span>
            </span>
          ))}
        </h2>
        <p className="dept__desc rv" style={d(260)}>
          {solo ? (solo.lead?.line ?? solo.description) : dept.description}
        </p>

        {show?.cta && (
          <a className="more dept__more rv" style={d(300)} href={show.cta.href}>
            {show.cta.label}
            {/^https?:/.test(show.cta.href) ? <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" /> : <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />}
          </a>
        )}
        {strip}

        {!solo && (
          <div className="dept__caption rv" style={d(520)} aria-live="polite">
            <p key={`n${sel}`} className="dept__cap-name">
              {current.name}
            </p>
            <p key={`d${sel}`} className="dept__cap-desc">
              {current.description}
            </p>
          </div>
        )}
      </div>

      <div
        ref={stageRef}
        id={`stage-${department}`}
        role="tabpanel"
        aria-labelledby={`tab-${sel}`}
        className={`dept__stage ${show ? 'dept__stage--solo' : ''}`}
      >
        {show ? (
          <div className="dept__solo">{show.render({ sel, live, round, hold: setHeld })}</div>
        ) : stage.scene ? (
          <div className="dept__slot is-focus">
            <div className="dept__scale">{stage.scene({ sel, live })}</div>
          </div>
        ) : (
          stage.panels.map((p, i) => (
            <div
              key={p.title}
              className={`dept__slot ${i === focusIdx ? 'is-focus' : ''}`}
              aria-hidden={i !== focusIdx}
              inert={i !== focusIdx}
            >
              <div className="dept__scale">
                <Panel
                  title={p.title}
                  icon={p.icon}
                  meta={p.meta}
                  focus={i === focusIdx}
                  tag={i === focusIdx && p.members.includes(sel) ? sel : undefined}
                >
                  {p.render({ sel, live: live && i === focusIdx })}
                </Panel>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
