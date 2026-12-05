type PageScroller = {
  stop: () => void
  start: () => void
  scrollTo?: (
    target: number | string | HTMLElement,
    options?: { immediate?: boolean; force?: boolean },
  ) => void
}

let scroller: PageScroller | null = null
let lockCount = 0

/** Called by SmoothScroll once Lenis is ready. */
export function registerPageScroller(instance: PageScroller) {
  scroller = instance
  if (lockCount > 0) instance.stop()
  return () => {
    if (scroller === instance) scroller = null
  }
}

/** Freeze Lenis (and any future page scroller) while overlays need local scroll. */
export function lockPageScroll() {
  lockCount += 1
  scroller?.stop()
}

export function unlockPageScroll() {
  lockCount = Math.max(0, lockCount - 1)
  if (lockCount === 0) scroller?.start()
}
