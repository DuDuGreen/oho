import { useEffect, useRef, useState } from 'react'

export function CustomCursor() {
  const coreRef = useRef<HTMLDivElement>(null)
  const orbRef = useRef<HTMLDivElement>(null)

  const [active, setActive] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [hoverInteractive, setHoverInteractive] = useState(false)
  const [enabled, setEnabled] = useState(false)

  const activeRef = useRef(false)
  const hoverRef = useRef(false)

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || reduced) return

    setEnabled(true)
    document.documentElement.classList.add('mbh-hide-native-cursor')

    let targetX = window.innerWidth / 2
    let targetY = window.innerHeight / 2
    let orbX = targetX
    let orbY = targetY
    let rafId = 0

    const tick = () => {
      const dx = targetX - orbX
      const dy = targetY - orbY
      if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
        orbX += dx * 0.22
        orbY += dy * 0.22
        if (orbRef.current) {
          orbRef.current.style.transform = `translate3d(${orbX.toFixed(1)}px, ${orbY.toFixed(1)}px, 0)`
        }
        rafId = requestAnimationFrame(tick)
      } else {
        orbX = targetX
        orbY = targetY
        if (orbRef.current) {
          orbRef.current.style.transform = `translate3d(${orbX.toFixed(1)}px, ${orbY.toFixed(1)}px, 0)`
        }
        rafId = 0
      }
    }

    const startLoop = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(tick)
      }
    }

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX
      targetY = e.clientY

      if (!activeRef.current) {
        activeRef.current = true
        setActive(true)
      }

      if (coreRef.current) {
        coreRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`
      }

      const targetEl = e.target as HTMLElement | null
      const isInteractive = Boolean(
        targetEl?.closest?.('button, a, input, textarea, select, [role="button"], [data-cursor]'),
      )
      if (isInteractive !== hoverRef.current) {
        hoverRef.current = isInteractive
        setHoverInteractive(isInteractive)
      }

      startLoop()
    }

    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)
    const onLeave = () => {
      activeRef.current = false
      setActive(false)
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    document.addEventListener('mouseleave', onLeave)

    return () => {
      document.documentElement.classList.remove('mbh-hide-native-cursor')
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  if (!enabled) return null

  return (
    <>
      {/* Localized Difference-Blend Orb (never promotes a full-viewport blend layer) */}
      <div
        ref={orbRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[95] mix-blend-difference transition-opacity duration-200 will-change-transform ${
          active ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className={`-translate-x-1/2 -translate-y-1/2 rounded-full bg-white transition-all duration-200 ease-out ${
            pressed
              ? 'h-6 w-6 scale-90'
              : hoverInteractive
                ? 'h-14 w-14 scale-100'
                : 'h-9 w-9 scale-100'
          }`}
        />
      </div>

      {/* Subtle Neon Outer Rim on Interactive Hover */}
      <div
        ref={coreRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[96] transition-opacity duration-200 will-change-transform ${
          active ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className={`-translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-150 ${
            hoverInteractive
              ? 'h-16 w-16 border border-[#C8FF00]/80'
              : pressed
                ? 'h-8 w-8 border border-[#C8FF00]'
                : 'h-0 w-0 opacity-0'
          }`}
        />
      </div>
    </>
  )
}
