import { ArrowUp } from 'lucide-react'
import { assetUrl, navigateTo, withBase, type RoutePath } from '../lib/navigation'
import { SOCIAL_LINKS } from '../lib/contact'

const FOOTER_LINKS: { label: string; path: RoutePath }[] = [
  { label: 'About Us', path: '/about' },
  { label: 'Contact', path: '/contact' },
]

export function Footer() {
  return (
    <footer className="relative px-4 sm:px-6 pb-10">
      <div className="mx-auto max-w-6xl border-t border-white/10 pt-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-10">
          <a
            href={withBase('/')}
            onClick={(e) => {
              e.preventDefault()
              navigateTo('/')
            }}
            className="flex items-center gap-4"
          >
            <img
              src={assetUrl('oho-owl.png')}
              alt="OHO Chrome Owl Logo"
              className="h-14 sm:h-16 w-auto drop-shadow-[0_0_24px_rgba(122,0,255,0.65)]"
            />
            <div>
              <div className="font-y2k text-xl sm:text-2xl font-black tracking-wider text-white">
                OHO
              </div>
              <div className="font-mono-hud text-[11px] text-[#9AA4BA] tracking-[0.14em]">
                CREATIVE MARKETING • WEBSITES • SOCIAL MEDIA
              </div>
            </div>
          </a>

          <div className="flex flex-wrap items-center gap-3">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-full chrome-pill font-mono-hud text-[10px] tracking-[0.16em] text-[#DCE2EE] hover:text-[#C8FF00] transition-colors"
              >
                {social.label}
              </a>
            ))}

            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              data-cursor="TOP"
              aria-label="Back to top"
              className="h-10 w-10 rounded-full lime-bezel-btn flex items-center justify-center cursor-pointer"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 font-mono-hud text-[10px] tracking-[0.16em] text-[#6E778B]">
          <span>© {new Date().getFullYear()} OHO.</span>
          <div className="flex flex-wrap items-center gap-5">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.path}
                href={withBase(link.path)}
                onClick={(e) => {
                  e.preventDefault()
                  navigateTo(link.path)
                }}
                className="hover:text-white transition-colors uppercase"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
