import { ArrowUpRight } from 'lucide-react'
import { assetUrl, navigateTo, withBase } from '../lib/navigation'

const PRINCIPLES = [
  {
    title: 'One team, start to finish',
    body: 'Strategy, identity, shoots, websites, and growth live under the same roof so you are not coordinating five different freelancers.',
  },
  {
    title: 'Built from scratch',
    body: 'Your brand should get its own voice, visuals, and website tailored to what you actually sell, not a recycled template with swapped colors.',
  },
  {
    title: 'Focused on real outcomes',
    body: 'Good design should pull its weight. We care about whether the work earns attention, saves, and actual inquiries.',
  },
]

const CAPABILITIES = [
  'Branding',
  'Digital Marketing',
  'Performance Marketing',
  'Content Creation',
  'Video & Photography Production',
  'Website Development',
  'Search Engine Optimization',
  'Influencer Marketing',
  'Media Buying',
  'Marketing Strategy',
  'End-to-End Brand Solutions',
  'Campaigns',
  'Social Media',
]

export function AboutPage() {
  return (
    <section className="relative pt-14 sm:pt-20 pb-20 sm:pb-24 px-4 sm:px-6 overflow-x-clip">
      {/* Peeking Chrome Owl */}
      <img
        src={assetUrl('oho-owl.png')}
        alt=""
        aria-hidden="true"
        className="hidden md:block pointer-events-none select-none absolute -right-20 lg:-right-20 xl:-right-16 top-10 lg:top-8 w-[340px] lg:w-[440px] xl:w-[480px] -rotate-[18deg] opacity-95 drop-shadow-[0_0_65px_rgba(122,0,255,0.42)] z-0"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Intro */}
        <div className="max-w-2xl mb-14 sm:mb-16">
          <h1 className="font-display text-[2.75rem] sm:text-[4.25rem] lg:text-[4.75rem] font-extrabold tracking-tight leading-[1.06] text-white">
            About <span className="chrome-text-lime">OHO</span>.
          </h1>
          <div className="mt-6 space-y-4 leading-relaxed">
            <p className="text-base sm:text-xl text-[#E4E9F4] font-medium">
              A small team with big ideas and an unhealthy obsession with making brands interesting.
            </p>
            <p className="text-sm sm:text-lg text-[#B8C1D4]">
              We&apos;re a creative marketing studio bringing strategy, design, content and
              technology together to build brands people notice, remember and talk about.
            </p>
            <p className="text-sm sm:text-lg text-[#B8C1D4]">
              We ask questions, challenge the obvious and occasionally overthink the smallest
              details. Because sometimes, that&apos;s where the best ideas hide.
            </p>
            <p className="pt-1 text-base sm:text-xl font-semibold text-white">
              Good ideas make you think. Great ones make you go{' '}
              <span className="text-[#C8FF00]">OHO</span>.
            </p>
          </div>
        </div>

        {/* How We Think */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-16 sm:mb-20">
          {PRINCIPLES.map((item) => (
            <article
              key={item.title}
              className="rounded-2xl bg-[#0B0D14] border border-white/12 p-6 sm:p-7"
            >
              <h2 className="font-display text-2xl font-bold tracking-tight leading-snug text-white">{item.title}</h2>
              <p className="mt-3 text-sm sm:text-[15px] text-[#AEB7CA] leading-relaxed">
                {item.body}
              </p>
            </article>
          ))}
        </div>

        {/* Full Capabilities */}
        <div className="border-t border-white/10 pt-10 mb-16">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-6">
            What we cover.
          </h2>
          <div className="flex flex-wrap gap-2">
            {CAPABILITIES.map((cap) => (
              <span
                key={cap}
                className="rounded-xl border border-white/12 bg-[#0B0D14] px-3.5 py-2 text-sm text-[#DCE2EE]"
              >
                {cap}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Link */}
        <div className="border-t border-white/10 pt-10 flex flex-wrap items-center gap-4">
          <a
            href={withBase('/contact')}
            onClick={(e) => {
              e.preventDefault()
              navigateTo('/contact')
            }}
            className="lime-bezel-btn px-6 py-3.5 rounded-full font-y2k text-xs font-black tracking-wider inline-flex items-center gap-2"
          >
            <span>CONTACT US</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  )
}
