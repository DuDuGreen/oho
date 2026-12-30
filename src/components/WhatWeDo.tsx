interface ServiceDiscipline {
  id: string
  code: string
  name: string
  featured?: boolean
}

const DISCIPLINES: ServiceDiscipline[] = [
  { id: 'branding', code: '01', name: 'Branding' },
  { id: 'digital-marketing', code: '02', name: 'Digital Marketing' },
  { id: 'performance-marketing', code: '03', name: 'Performance Marketing' },
  { id: 'content-creation', code: '04', name: 'Content Creation' },
  { id: 'video-photography', code: '05', name: 'Video & Photography Production' },
  { id: 'website-development', code: '06', name: 'Website Development' },
  { id: 'seo', code: '07', name: 'Search Engine Optimization' },
  { id: 'influencer-marketing', code: '08', name: 'Influencer Marketing' },
  { id: 'media-buying', code: '09', name: 'Media Buying' },
  { id: 'marketing-strategy', code: '10', name: 'Marketing Strategy' },
  { id: 'end-to-end-brand-solutions', code: '11', name: 'End-to-End Brand Solutions', featured: true },
  { id: 'campaigns', code: '12', name: 'Campaigns' },
  { id: 'social-media', code: '13', name: 'Social Media' },
]

export function WhatWeDo() {
  return (
    <section id="services" className="relative pt-12 pb-8 sm:pt-16 sm:pb-12 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Clean Editorial Header */}
        <div className="mb-6">
          <h2 className="font-display text-[2.15rem] sm:text-[3.4rem] lg:text-[3.75rem] font-extrabold tracking-tight leading-[1.08] text-white">
            What we do{' '}
            <span className="chrome-text">under one roof.</span>
          </h2>
        </div>

        {/* Sculpted Editorial Typographic Matrix (All 13 Capabilities) */}
        <div className="flex flex-wrap gap-2 sm:gap-2.5">
          {DISCIPLINES.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl border px-3 py-2 sm:px-4 sm:py-2.5 flex items-center gap-2 sm:gap-2.5 ${
                item.featured
                  ? 'bg-[#120F1E] border-[#7A00FF]/55 text-white'
                  : 'bg-[#0B0D14] border-white/15 text-[#DCE2EE]'
              }`}
            >
              <span className="font-mono-hud text-[9px] sm:text-[10px] tracking-widest text-[#848EA4]">
                {item.code}
              </span>

              <span
                className={`${
                  item.featured ? 'font-y2k tracking-tight' : ''
                } text-xs sm:text-[17px] font-bold leading-snug`}
              >
                {item.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
