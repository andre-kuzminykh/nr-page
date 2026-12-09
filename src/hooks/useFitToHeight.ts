import { useLayoutEffect, type RefObject } from 'react'

/**
 * Below this the words get too small to read: the block stops shrinking and scrolls instead.
 * A block can set its own floor in CSS (`--min-fit`), e.g. 1 for a list that should rather scroll.
 */
const MIN_FIT = 0.78

/**
 * Keeps a block's content inside the window. When the content of the section's `.slide__frame` is
 * taller than the frame, the frame is drawn smaller (`--fit`, used as CSS zoom) until it fits. While
 * the block is on screen it only ever shrinks (an FAQ answer that opens makes it smaller once,
 * closing it does not make it jump back); it is measured afresh when the window changes size and
 * whenever the block is reached.
 *
 * It never shrinks below MIN_FIT: in a window too short even for that (a phone held sideways, a very
 * low browser window) the block keeps a readable size and scrolls inside (`data-overflow`). The deck
 * lets a swipe or a wheel scroll it first and turns the block once its end is reached.
 */
export function useFitToHeight(section: RefObject<HTMLElement | null>, active: boolean) {
  useLayoutEffect(() => {
    const el = section.current
    const frame = el?.querySelector<HTMLElement>(':scope > .slide__frame')
    if (!el || !frame) return
    let fit = 1
    let busy = false
    let raf = 0

    // the content's height and the room for it, both in the frame's own units
    const measure = () => {
      let top = Infinity
      let bottom = -Infinity
      // a wrapper drawn as `display: contents` has no box: its children are the frame's pieces
      const pieces = (parent: Element): HTMLElement[] =>
        [...parent.children].flatMap((c) => (getComputedStyle(c).display === 'contents' ? pieces(c) : [c as HTMLElement]))
      for (const k of pieces(frame)) {
        const pos = getComputedStyle(k).position
        if (!k.offsetHeight || pos === 'absolute' || pos === 'fixed') continue
        top = Math.min(top, k.offsetTop)
        bottom = Math.max(bottom, k.offsetTop + k.offsetHeight)
      }
      if (top === Infinity) return null
      const cs = getComputedStyle(frame)
      const need = bottom - top + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)
      return { need, have: frame.clientHeight }
    }

    const apply = (z: number) => {
      fit = z
      frame.style.setProperty('--fit', z === 1 ? '1' : z.toFixed(4))
    }

    const run = (fresh: boolean) => {
      busy = true
      const floor = Math.min(1, parseFloat(getComputedStyle(frame).getPropertyValue('--min-fit')) || MIN_FIT)
      let z = fresh ? 1 : fit
      apply(z)
      for (let i = 0; i < 5; i++) {
        const m = measure()
        if (!m) break
        const next = Math.max(floor, Math.min(fresh ? 1 : fit, (z * m.have) / m.need) * (m.need > m.have + 0.5 ? 0.997 : 1))
        if (Math.abs(next - z) < 0.002) break
        z = next
        apply(z)
      }
      // still too tall at the smallest size: the block scrolls inside, from its top
      const m = measure()
      const over = !!m && z <= floor + 0.001 && m.need > m.have + 1
      if (over) {
        if (frame.dataset.overflow !== 'true') frame.scrollTop = 0
        frame.dataset.overflow = 'true'
      } else {
        delete frame.dataset.overflow
      }
      if (fresh) frame.scrollTop = 0
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        busy = false
      })
    }

    run(true)
    let lastW = el.clientWidth
    let lastH = el.clientHeight
    const ro = new ResizeObserver(() => {
      if (busy) return
      const resized = el.clientWidth !== lastW || el.clientHeight !== lastH
      lastW = el.clientWidth
      lastH = el.clientHeight
      run(resized)
    })
    ro.observe(el)
    for (const c of frame.children) ro.observe(c)
    let alive = true
    document.fonts?.ready.then(() => alive && run(true))
    return () => {
      alive = false
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [section, active])
}
