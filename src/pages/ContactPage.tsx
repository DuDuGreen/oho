import { useState } from 'react'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { CONTACT_EMAIL, SOCIAL_LINKS } from '../lib/contact'
import { ContactForm } from '../components/ContactForm'

export function ContactPage() {
  const [copiedEmail, setCopiedEmail] = useState(false)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL)
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 1800)
    } catch {
      // Clipboard blocked in restricted context
    }
  }

  return (
    <section className="relative pt-14 sm:pt-20 pb-20 sm:pb-24 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Direct Details */}
          <div className="lg:col-span-5">
            <h1 className="font-display text-[2.75rem] sm:text-[4.25rem] lg:text-[4.75rem] font-extrabold tracking-tight leading-[1.06] text-white">
              Let&apos;s <span className="chrome-text-lime">talk.</span>
            </h1>
            <p className="mt-5 text-sm sm:text-base text-[#AEB7CA] leading-relaxed max-w-md">
              Tell us what you are building, what needs a refresh, or where you want help growing.
            </p>

            <div className="mt-10 space-y-6 border-t border-white/10 pt-8">
              <div>
                <div className="font-mono-hud text-[10px] tracking-[0.18em] text-[#7E879B] uppercase mb-2">
                  Email
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="text-base sm:text-xl font-bold text-white hover:text-[#C8FF00] transition-colors break-all"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/15 bg-[#0B0D14] font-mono-hud text-[10px] text-[#B4BDCE] hover:text-white hover:border-white/35 cursor-pointer"
                  >
                    {copiedEmail ? (
                      <Check className="h-3 w-3 text-[#C8FF00]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    <span>{copiedEmail ? 'COPIED' : 'COPY'}</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="font-mono-hud text-[10px] tracking-[0.18em] text-[#7E879B] uppercase mb-2">
                  Social
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {SOCIAL_LINKS.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-full chrome-pill font-mono-hud text-[10px] tracking-[0.16em] text-[#DCE2EE] hover:text-[#C8FF00] transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>{social.label}</span>
                      <ArrowUpRight className="h-3 w-3 opacity-70" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Shared Contact Form */}
          <div className="lg:col-span-7">
            <ContactForm idPrefix="contact" />
          </div>
        </div>
      </div>
    </section>
  )
}
