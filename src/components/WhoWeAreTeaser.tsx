import { ArrowRight } from 'lucide-react'
import { navigateTo, withBase } from '../lib/navigation'

export function WhoWeAreTeaser() {
  return (
    <section className="relative py-12 sm:py-16 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl border-t border-white/10 pt-12 sm:pt-16">
        <div className="max-w-3xl">
          <h2 className="font-display text-[2.15rem] sm:text-[3.4rem] lg:text-[3.75rem] font-extrabold tracking-tight leading-[1.08] text-white">
            Who we are? <span className="chrome-text">well..</span>
          </h2>

          <p className="mt-5 text-base sm:text-xl text-[#C5CCD9] leading-relaxed">
            We are a group of young minds, who don&apos;t like the idea of being &quot;normal&quot;.
          </p>

          <div className="mt-7">
            <a
              href={withBase('/about')}
              onClick={(e) => {
                e.preventDefault()
                navigateTo('/about')
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C8FF00] hover:bg-[#D4FF33] px-6 py-3.5 text-sm font-bold tracking-tight text-[#07070B] transition-colors"
            >
              <span>About Us</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
