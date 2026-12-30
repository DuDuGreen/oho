import { CustomCursor } from './components/CustomCursor'
import { ChromeDock } from './components/ChromeDock'
import { HeroChromeCanvas } from './components/HeroChromeCanvas'
import { ManifestoTapeLab } from './components/ManifestoTapeLab'
import { WhatWeDo } from './components/WhatWeDo'
import { Testimonials } from './components/Testimonials'
import { WhoWeAreTeaser } from './components/WhoWeAreTeaser'
import { HomeContactSection } from './components/HomeContactSection'
import { Footer } from './components/Footer'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'
import { useRoute } from './lib/navigation'

export function App() {
  const route = useRoute()

  if (route !== '/') {
    return (
      <div className="min-h-screen bg-[#07070B] text-[#EEF1F7] relative flex flex-col">
        <CustomCursor />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 opacity-65"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 60% 38% at 22% 10%, rgba(122,0,255,0.16), transparent 68%), radial-gradient(ellipse 46% 30% at 82% 8%, rgba(200,255,0,0.06), transparent 62%), radial-gradient(rgba(220, 226, 238, 0.09) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 100% 100%, 28px 28px',
          }}
        />
        <div className="relative z-10 flex-1 flex flex-col pt-3">
          <ChromeDock />
          <main className="flex-1">
            {route === '/about' && <AboutPage />}
            {route === '/contact' && <ContactPage />}
          </main>
          <Footer />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#07070B] text-[#EEF1F7] relative">
      <CustomCursor />
      <main>
        <div className="relative overflow-x-clip">
          {/* Shared Seamless Y2K Dot Grid + Violet/Lime Atmosphere across Hero & Manifesto */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              backgroundImage:
                'radial-gradient(ellipse 62% 42% at 22% 24%, rgba(122,0,255,0.23), transparent 68%), radial-gradient(ellipse 48% 34% at 80% 16%, rgba(200,255,0,0.09), transparent 62%), radial-gradient(ellipse 70% 38% at 50% 56%, rgba(122,0,255,0.14), transparent 72%), radial-gradient(rgba(220, 226, 238, 0.13) 1px, transparent 1px)',
              backgroundSize: '100% 100%, 100% 100%, 100% 100%, 28px 28px',
            }}
          >
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#07070B]" />
          </div>
          <HeroChromeCanvas />
          <ManifestoTapeLab />
        </div>
        <WhatWeDo />
        <Testimonials />
        <WhoWeAreTeaser />
        <HomeContactSection />
        <Footer />
      </main>
    </div>
  )
}

export default App
