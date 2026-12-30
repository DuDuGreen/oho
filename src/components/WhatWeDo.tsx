import { useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { assetUrl } from '../lib/navigation'

interface ServiceGroup {
  id: string
  title: string
  items: string[]
}

const SERVICE_GROUPS: ServiceGroup[] = [
  {
    id: 'branding',
    title: 'Branding',
    items: [
      'Branding',
      'End-to-End Brand Solutions',
      'Content Creation',
      'Video & Photography Production',
    ],
  },
  {
    id: 'marketing',
    title: 'Marketing',
    items: [
      'Marketing Strategy',
      'Digital Marketing',
      'Performance Marketing',
      'Social Media',
      'Campaigns',
      'Influencer Marketing',
      'Media Buying',
    ],
  },
  {
    id: 'digital-development',
    title: 'Digital Development',
    items: ['Website Development', 'Search Engine Optimization'],
  },
]

export function WhatWeDo() {
  const sectionRef = useRef<HTMLElement>(null)
  const owlRef = useRef<HTMLImageElement>(null)
  const [openIds, setOpenIds] = useState<string[]>(['branding'])
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      setRevealed(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setRevealed(true)
          observer.disconnect()
        }
      },
      { threshold: 0.14 },
    )
    observer.observe(section)

    let rafId = 0
    const updateOwlParallax = () => {
      rafId = 0
      const owl = owlRef.current
      if (!owl) return
      const rect = section.getBoundingClientRect()
      const vh = window.innerHeight || 900
      const progress = Math.max(-1, Math.min(1, (rect.top - vh * 0.45) / vh))
      const yOffset = progress * 34
      const rotateDeg = -18 + progress * 9
      owl.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) rotate(${rotateDeg.toFixed(1)}deg)`
    }

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateOwlParallax)
    }

    updateOwlParallax()
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  const toggleGroup = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative pt-12 pb-8 sm:pt-16 sm:pb-12 px-4 sm:px-6 overflow-x-clip"
    >
      {/* Peeking Chrome Owl with subtle scroll drift */}
      <img
        ref={owlRef}
        src={assetUrl('oho-owl.png')}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-14 sm:-right-20 lg:-right-24 -top-28 sm:-top-36 lg:-top-44 w-[190px] sm:w-[300px] lg:w-[380px] -rotate-[18deg] opacity-95 drop-shadow-[0_0_55px_rgba(122,0,255,0.45)] z-0 will-change-transform"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Clean Editorial Header */}
        <div
          className={`mb-8 sm:mb-10 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
          }`}
        >
          <h2 className="font-display text-[2.15rem] sm:text-[3.4rem] lg:text-[3.75rem] font-extrabold tracking-tight leading-[1.08] text-white">
            What we do{' '}
            <span className="chrome-text">under one roof.</span>
          </h2>
        </div>

        {/* Interactive Collapsing Service Accordion */}
        <div className="space-y-3 sm:space-y-3.5">
          {SERVICE_GROUPS.map((group, idx) => {
            const isOpen = openIds.includes(group.id)
            const panelId = `service-panel-${group.id}`
            return (
              <div
                key={group.id}
                style={{ transitionDelay: revealed ? `${idx * 90 + 80}ms` : '0ms' }}
                className={`rounded-2xl bg-[#0B0D14] border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpen ? 'border-[#C8FF00]/45' : 'border-white/12 hover:border-white/25'
                } ${revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleGroup(group.id)}
                  className="w-full px-5 py-5 sm:px-8 sm:py-6 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold tracking-tight text-white">
                    {group.title}
                  </span>

                  <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                    <span className="hidden sm:inline font-mono-hud text-[11px] tracking-[0.12em] uppercase text-[#8E98AE]">
                      {group.items.length} services
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-9 w-9 sm:h-10 sm:w-10 rounded-full border flex items-center justify-center transition-all duration-300 ${
                        isOpen
                          ? 'bg-[#C8FF00] border-[#C8FF00] text-[#07070B] rotate-45'
                          : 'border-white/18 text-white'
                      }`}
                    >
                      <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                    </span>
                  </div>
                </button>

                <div
                  id={panelId}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 pb-6 sm:px-8 sm:pb-7 pt-1 border-t border-white/10">
                      <ul className="pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
                        {group.items.map((service) => (
                          <li
                            key={service}
                            className="text-[15px] sm:text-base text-[#DCE2EE] font-medium leading-snug"
                          >
                            {service}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
