import { useCallback, useEffect, useRef } from 'react'

const LINES = [
  'ANYONE CAN',
  'BUILD A BRAND.',
  'WE MAKE IT',
  'TELL A STORY.',
] as const

interface LetterOrigin {
  cx: number
  cy: number
  x: number
  y: number
  rot: number
  sx: number
  sy: number
  sk: number
  heat: number
}

export function MagneticTypeGrid() {
  const stageRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([])
  const originsRef = useRef<LetterOrigin[]>([])
  const pointerRef = useRef({ x: -9999, y: -9999, active: false })
  const impulseRef = useRef({ x: 0, y: 0, strength: 0 })
  const rafRef = useRef(0)

  const totalChars = LINES.reduce(
    (sum, line) => sum + line.replace(/\s+/g, '').length,
    0,
  )

  const measureLetters = useCallback(() => {
    const stage = stageRef.current
    if (!stage) return
    const stageRect = stage.getBoundingClientRect()

    const next: LetterOrigin[] = []
    for (let i = 0; i < totalChars; i++) {
      const el = letterRefs.current[i]
      const prev = originsRef.current[i]
      if (!el) continue
      const r = el.getBoundingClientRect()
      const curX = prev?.x ?? 0
      const curY = prev?.y ?? 0
      next[i] = {
        cx: r.left - stageRect.left + r.width / 2 - curX,
        cy: r.top - stageRect.top + r.height / 2 - curY,
        x: prev?.x ?? 0,
        y: prev?.y ?? 0,
        rot: prev?.rot ?? 0,
        sx: prev?.sx ?? 1,
        sy: prev?.sy ?? 1,
        sk: prev?.sk ?? 0,
        heat: prev?.heat ?? 0,
      }
    }
    originsRef.current = next
  }, [totalChars])

  const startLoop = useCallback(() => {
    if (rafRef.current) return

    const step = () => {
      const origins = originsRef.current
      const ptr = pointerRef.current
      const stageWidth = stageRef.current?.clientWidth ?? 900
      const radius = stageWidth < 640 ? 150 : 280

      impulseRef.current.strength *= 0.88
      if (impulseRef.current.strength < 0.01) impulseRef.current.strength = 0

      let moving = ptr.active || impulseRef.current.strength > 0

      for (let i = 0; i < origins.length; i++) {
        const o = origins[i]
        const el = letterRefs.current[i]
        if (!o || !el) continue

        let targetX = 0
        let targetY = 0
        let targetRot = 0
        let targetSx = 1
        let targetSy = 1
        let targetSk = 0
        let targetHeat = 0

        if (ptr.active) {
          const dx = o.cx + o.x * 0.35 - ptr.x
          const dy = o.cy + o.y * 0.35 - ptr.y
          const dist = Math.hypot(dx, dy)
          if (dist < radius) {
            const t = 1 - dist / radius
            const falloff = t * t
            const nx = dist > 1 ? dx / dist : 0
            const ny = dist > 1 ? dy / dist : -1

            const push = (stageWidth < 640 ? 22 : 42) * falloff
            targetX += nx * push
            targetY += ny * push
            targetRot += nx * 14 * falloff
            targetSx += Math.abs(ny) * 0.24 * falloff + 0.12 * falloff
            targetSy += Math.abs(nx) * 0.3 * falloff + 0.2 * falloff
            targetSk += nx * -14 * falloff
            targetHeat = falloff
          }
        }

        if (impulseRef.current.strength > 0) {
          const idx = o.cx - impulseRef.current.x
          const idy = o.cy - impulseRef.current.y
          const idist = Math.max(24, Math.hypot(idx, idy))
          const wave = Math.max(0, 1 - idist / 380) * impulseRef.current.strength
          if (wave > 0.01) {
            targetX += (idx / idist) * 34 * wave
            targetY += (idy / idist) * 34 * wave
            targetSx += 0.24 * wave
            targetSy += 0.24 * wave
            targetHeat = Math.max(targetHeat, wave)
          }
        }

        o.x += (targetX - o.x) * 0.2
        o.y += (targetY - o.y) * 0.2
        o.rot += (targetRot - o.rot) * 0.2
        o.sx += (targetSx - o.sx) * 0.22
        o.sy += (targetSy - o.sy) * 0.22
        o.sk += (targetSk - o.sk) * 0.2
        o.heat += (targetHeat - o.heat) * 0.24

        const delta =
          Math.abs(targetX - o.x) +
          Math.abs(targetY - o.y) +
          Math.abs(targetRot - o.rot) +
          Math.abs(targetHeat - o.heat)
        if (delta > 0.06) moving = true

        el.style.transform = `translate3d(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px, 0) rotate(${o.rot.toFixed(1)}deg) skewX(${o.sk.toFixed(1)}deg) scale(${o.sx.toFixed(3)}, ${o.sy.toFixed(3)})`

        if (o.heat > 0.5) {
          el.style.color = '#C8FF00'
        } else if (o.heat > 0.12) {
          el.style.color = '#9D4DFF'
        } else {
          el.style.color = '#E4E9F4'
        }
      }

      if (moving) {
        rafRef.current = requestAnimationFrame(step)
      } else {
        rafRef.current = 0
      }
    }

    rafRef.current = requestAnimationFrame(step)
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    measureLetters()
    const ro = new ResizeObserver(() => measureLetters())
    ro.observe(stage)
    return () => {
      ro.disconnect()
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = 0
      }
    }
  }, [measureLetters])

  const handlePointerMove = (clientX: number, clientY: number) => {
    const stage = stageRef.current
    if (!stage) return
    const rect = stage.getBoundingClientRect()
    const x = clientX - rect.left
    const y = clientY - rect.top
    pointerRef.current = { x, y, active: true }
    if (glowRef.current) {
      glowRef.current.style.opacity = '1'
      glowRef.current.style.transform = `translate3d(${x.toFixed(0)}px, ${y.toFixed(0)}px, 0) translate(-50%, -50%)`
    }
    startLoop()
  }

  const handlePointerLeave = () => {
    pointerRef.current.active = false
    if (glowRef.current) {
      glowRef.current.style.opacity = '0'
    }
    startLoop()
  }

  const handleImpulse = (clientX: number, clientY: number) => {
    const stage = stageRef.current
    if (!stage) return
    const rect = stage.getBoundingClientRect()
    impulseRef.current = {
      x: clientX - rect.left,
      y: clientY - rect.top,
      strength: 1,
    }
    startLoop()
  }

  let runningIndex = 0

  return (
    <div
      ref={stageRef}
      onPointerMove={(e) => {
        if (e.pointerType === 'touch') return
        handlePointerMove(e.clientX, e.clientY)
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== 'touch') {
          handlePointerMove(e.clientX, e.clientY)
        }
        handleImpulse(e.clientX, e.clientY)
      }}
      onPointerUp={(e) => {
        if (e.pointerType === 'touch') handlePointerLeave()
      }}
      onPointerCancel={handlePointerLeave}
      onPointerLeave={handlePointerLeave}
      className="relative w-full min-h-[48svh] sm:min-h-[100svh] overflow-hidden select-none touch-pan-y px-4 pt-8 pb-14 sm:px-10 sm:py-24 flex flex-col items-center justify-start sm:justify-center"
    >
      {/* Pointer proximity spotlight (GPU transform-only, zero gradient string repaints) */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-[520px] h-[520px] rounded-full opacity-0 transition-opacity duration-300 will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(122,0,255,0.26) 0%, rgba(200,255,0,0.08) 45%, transparent 72%)',
        }}
      />

      {/* Interactive Proximity-Reactive Copy */}
      <div className="relative z-10 w-full mx-auto flex flex-col items-center text-center gap-2 sm:gap-3.5">
        {LINES.map((line) => (
          <div
            key={line}
            className="flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-6 gap-y-1.5 sm:gap-y-2"
          >
            {line.split(' ').map((word, wIdx) => (
              <span key={`${line}-${wIdx}`} className="inline-flex whitespace-nowrap">
                {word.split('').map((ch) => {
                  const idx = runningIndex++
                  return (
                    <span
                      key={`${word}-${idx}`}
                      ref={(el) => {
                        letterRefs.current[idx] = el
                      }}
                      className="inline-block font-y2k font-black text-[clamp(2.25rem,8.8vw,3.1rem)] sm:text-[clamp(2.4rem,6.2vw,5.6rem)] leading-[0.98] tracking-tight text-[#E4E9F4] will-change-transform"
                    >
                      {ch}
                    </span>
                  )
                })}
              </span>
            ))}
          </div>
        ))}

        <p className="mt-7 sm:mt-10 text-xs sm:text-sm font-normal tracking-wide text-[#9AA4BA] lowercase">
          if you dont have a story we will make one dw
        </p>
      </div>
    </div>
  )
}
