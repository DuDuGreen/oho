import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { assetUrl, navigateTo, withBase, type RoutePath, useRoute } from '../lib/navigation'

interface MenuItem {
  id: string
  path: RoutePath
  label: string
}

const MENU_ITEMS: MenuItem[] = [
  { id: 'top', path: '/', label: 'HOME' },
  { id: 'about', path: '/about', label: 'ABOUT US' },
  { id: 'contact', path: '/contact', label: 'CONTACT' },
]

export function ChromeDock() {
  const route = useRoute()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const dockRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    const onClickOutside = (e: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onClickOutside)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onClickOutside)
    }
  }, [])

  const handleSelect = (item: MenuItem) => {
    setMenuOpen(false)
    navigateTo(item.path)
  }

  return (
    <header className="sticky top-3 left-0 right-0 z-50 px-3 sm:px-6 pointer-events-none">
      <div ref={dockRef} className="mx-auto max-w-6xl relative pointer-events-auto">
        <div
          className={`transition-all duration-300 rounded-full chrome-panel px-3 py-2 sm:px-4 sm:py-2.5 flex items-center justify-between gap-3 ${
            scrolled ? 'shadow-[0_14px_40px_rgba(0,0,0,0.75)] border-white/25' : ''
          }`}
        >
          {/* Left: OHO Brand Capsule */}
          <a
            href={withBase('/')}
            onClick={(e) => {
              e.preventDefault()
              setMenuOpen(false)
              navigateTo('/')
            }}
            data-cursor="HOME"
            className="flex items-center gap-2.5 group pl-1 min-w-0"
          >
            <div className="relative h-8 px-2 rounded-full chrome-pill flex items-center justify-center overflow-hidden shrink-0">
              <img
                src={assetUrl('oho-owl.png')}
                alt="OHO logo"
                className="h-6 w-auto object-contain drop-shadow-[0_0_8px_rgba(122,0,255,0.7)] group-hover:scale-105 transition-transform"
              />
            </div>
            <span className="font-y2k text-xs sm:text-sm font-black tracking-widest text-white">
              OHO
            </span>
          </a>

          {/* Right: Y2K Chrome Burger Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            data-cursor={menuOpen ? 'CLOSE' : 'MENU'}
            className={`h-9 w-11 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              menuOpen
                ? 'bg-[#C8FF00] border-white text-[#07070B] shadow-[0_0_20px_rgba(200,255,0,0.4)]'
                : 'chrome-pill text-white hover:text-[#C8FF00]'
            }`}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {/* Floating Chrome Burger Menu Drawer */}
        {menuOpen && (
          <div className="absolute right-0 top-full mt-2.5 w-full sm:w-72">
            <nav
              aria-label="Site navigation"
              className="rounded-3xl chrome-panel p-3 border border-white/25 shadow-[0_24px_60px_rgba(0,0,0,0.85)] flex flex-col gap-1.5"
            >
              {MENU_ITEMS.map((item) => {
                const isActive = route === item.path
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item)}
                    data-cursor="GO"
                    className={`w-full text-left px-4 py-3 rounded-2xl border transition-colors font-y2k text-xs font-bold tracking-wide flex items-center cursor-pointer ${
                      isActive
                        ? 'bg-white/[0.1] border-white/20 text-white'
                        : 'bg-white/[0.03] hover:bg-white/[0.09] border-transparent hover:border-white/15 text-[#DCE2EE] hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
