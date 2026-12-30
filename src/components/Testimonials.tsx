import { useState } from 'react'

interface Testimonial {
  id: string
  quote: string
  author: string
  role?: string
  company: string
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: 'bull-and-bar',
    quote:
      '"Built our website from scratch and actually got our vibe right. Fast, easy to talk to, and zero unnecessary back and forth."',
    author: 'AMEEN NIZAM',
    role: 'Co-founder',
    company: 'BULL AND BAR',
  },
  {
    id: 'reincarnation',
    quote:
      '"Clean design, loads fast, and actually feels like our brand instead of a recycled template. Smooth team to work with."',
    author: 'SHAHAS',
    role: 'Founder',
    company: 'Reincarnation',
  },
  {
    id: 'veesol',
    quote:
      '"Helped shape our whole brand direction, with visuals, voice, and consistency across everything. Finally feels like a real brand."',
    author: 'VEESOL',
    company: 'Brand Building',
  },
]

function TestimonialCard({
  item,
  className = '',
}: {
  item: Testimonial
  className?: string
}) {
  return (
    <article
      className={`rounded-2xl bg-[#C8FF00] border border-[#C8FF00] p-5 flex flex-col justify-between gap-4 ${className}`}
    >
      <p className="text-sm sm:text-[15px] text-[#07070B] font-medium leading-snug">
        {item.quote}
      </p>

      <div className="pt-3 border-t border-[#07070B]/15">
        <div className="text-sm sm:text-[15px] font-extrabold text-[#07070B] tracking-tight">
          {item.author}
        </div>
        <div className="font-mono-hud text-[10px] sm:text-[11px] text-[#07070B]/70 mt-0.5">
          {item.role ? `${item.role}, ${item.company}` : item.company}
        </div>
      </div>
    </article>
  )
}

export function Testimonials() {
  const [paused, setPaused] = useState(false)

  const pause = () => setPaused(true)
  const resume = () => setPaused(false)

  return (
    <section
      id="testimonials"
      className="relative pt-10 pb-16 sm:pt-14 sm:pb-20 px-4 sm:px-6 overflow-x-clip"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 sm:mb-10">
          <h2 className="font-display text-[2.15rem] sm:text-[3.4rem] lg:text-[3.75rem] font-extrabold tracking-tight leading-[1.08] text-white">
            Words from brands{' '}
            <span className="chrome-text-lime">we&apos;ve built with.</span>
          </h2>
        </div>

        {/* Desktop: 3-column static grid */}
        <div className="hidden md:grid md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((item) => (
            <TestimonialCard key={item.id} item={item} />
          ))}
        </div>

        {/* Mobile: Infinite horizontal marquee — tap & hold to pause */}
        <div
          className="md:hidden -mx-4 overflow-hidden select-none touch-pan-y"
          onPointerDown={pause}
          onPointerUp={resume}
          onPointerCancel={resume}
          onPointerLeave={resume}
          onTouchStart={pause}
          onTouchEnd={resume}
          onTouchCancel={resume}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div
            className="oho-marquee-track"
            style={{ animationPlayState: paused ? 'paused' : 'running' }}
          >
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-stretch gap-4 pr-4" aria-hidden={dup === 1}>
                {TESTIMONIALS.map((item) => (
                  <TestimonialCard
                    key={`${dup}-${item.id}`}
                    item={item}
                    className="w-[78vw] max-w-[300px] shrink-0"
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
