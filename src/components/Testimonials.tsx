interface Testimonial {
  id: string
  quote: string
  author: string
  role: string
  company: string
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: 'bull-and-bar',
    quote:
      '"testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony ."',
    author: 'AMEEN NIZAM',
    role: 'Co-founder',
    company: 'BULL AND BAR',
  },
  {
    id: 'reincarnation',
    quote:
      '"testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony testiomony."',
    author: 'SHAHAS',
    role: 'Founder',
    company: 'Reincarnation',
  },
  {
    id: 'veesol',
    quote:
      '"RANDOM BS RANDOM BS RANDOM BS RANDOM BS RANDOM BS BUZZWORD BUZZZWORD"',
    author: 'NAMELESS NGR',
    role: 'Founder',
    company: 'VEESOL',
  },
]

export function Testimonials() {
  return (
    <section id="testimonials" className="relative pt-10 pb-16 sm:pt-14 sm:pb-20 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 sm:mb-10">
          <h2 className="font-display text-[2.15rem] sm:text-[3.4rem] lg:text-[3.75rem] font-extrabold tracking-tight leading-[1.08] text-white">
            Words from brands{' '}
            <span className="chrome-text-lime">we&apos;ve built with.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {TESTIMONIALS.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl bg-[#0B0D14] border border-white/12 p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <p className="text-[15px] sm:text-base text-[#E4E9F4] leading-relaxed">
                {item.quote}
              </p>

              <div className="pt-4 border-t border-white/10">
                <div className="text-base font-bold text-white tracking-tight">
                  {item.author}
                </div>
                <div className="font-mono-hud text-[11px] text-[#8E98AE] mt-0.5">
                  {item.role}, {item.company}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
