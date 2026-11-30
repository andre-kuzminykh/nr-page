import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { employeeByN } from '../../data/departments'
import { STAGES } from '../../slides/Department/panels'
import { Panel } from '../Kit/Kit'
import '../../slides/Department/Department.css'
import './EmployeeUI.css'

/** Draws its content as large as fits the box (never larger than `max`): a panel keeps its proportions. */
function useFitBox(max = 1.15) {
  const box = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const b = box.current
    const i = inner.current
    if (!b || !i) return
    const fit = () => {
      i.style.zoom = '1'
      const w = i.scrollWidth || 1
      const h = i.scrollHeight || 1
      const z = Math.max(0.45, Math.min(max, b.clientWidth / w, b.clientHeight / h))
      i.style.zoom = z.toFixed(3)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(b)
    ro.observe(i)
    return () => ro.disconnect()
  }, [max])
  return { box, inner }
}

/**
 * An AI employee's piece of interface: its part of its department's interface (sample data), with
 * the part it does lit. Used by the AI Employees block and by each AI employee's page.
 */
export function EmployeeUI({ n, live, className = '' }: { n: number; live: boolean; className?: string }) {
  const e = employeeByN(n)
  const stage = STAGES[e.department]
  const panel = stage.panels.find((p) => p.members.includes(n))
  const { box, inner } = useFitBox(stage.scene ? 0.9 : 1.15)
  // drawn in the browser only: the sample interfaces speak the page's language there (pages made ahead
  // of time keep the box empty until then — it is a picture, hidden from screen readers)
  const [here, setHere] = useState(false)
  useEffect(() => setHere(true), [])
  return (
    <div className={`ae-ui dept__stage ${className}`} ref={box} aria-hidden="true" inert>
      <div className="ae-ui__in" ref={inner}>
        {!here ? null : stage.scene ? (
          <div className="ae-ui__scene">{stage.scene({ sel: n, live })}</div>
        ) : panel ? (
          <Panel title={panel.title} icon={panel.icon} meta={panel.meta} focus>
            {panel.render({ sel: n, live })}
          </Panel>
        ) : null}
      </div>
    </div>
  )
}
