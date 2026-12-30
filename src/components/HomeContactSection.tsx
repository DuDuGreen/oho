import { useState } from 'react'
import { ArrowRight, Check, Copy, Loader2, Mail, RotateCcw } from 'lucide-react'
import { CONTACT_EMAIL, WEB3FORMS_ACCESS_KEY } from '../lib/contact'

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error'

export function HomeContactSection() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [botcheck, setBotcheck] = useState(false)
  const [status, setStatus] = useState<SubmitStatus>('idle')
  const [errorText, setErrorText] = useState('')
  const [copied, setCopied] = useState(false)

  const formattedInfo = `Strategy Call Request\nName: ${name}\nPhone: ${phone}\nEmail: ${email}`

  const copyInfo = async () => {
    try {
      await navigator.clipboard.writeText(formattedInfo)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard blocked in restricted context
    }
  }

  const handleReset = () => {
    setName('')
    setPhone('')
    setEmail('')
    setBotcheck(false)
    setErrorText('')
    setStatus('idle')
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === 'submitting') return

    setStatus('submitting')
    setErrorText('')

    try {
      const payload = {
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `Free Strategy Call Request — ${name.trim()}`,
        from_name: 'OHO Website',
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        message: 'Requested a free strategy call from the Home page bar.',
        botcheck,
      }

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = (await response.json()) as { success?: boolean; message?: string }

      if (response.ok && data.success) {
        setStatus('success')
      } else {
        setErrorText(
          data.message || 'Could not submit right now. Please try again or email us directly.',
        )
        setStatus('error')
      }
    } catch {
      setErrorText(
        'Network error while sending. You can retry, copy your details, or open your email app below.',
      )
      setStatus('error')
    }
  }

  return (
    <section id="contact" className="relative pt-6 pb-20 sm:pt-8 sm:pb-24 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div
          className="rounded-3xl border border-white/15 px-5 py-10 sm:px-10 sm:py-14 text-center shadow-[0_20px_70px_rgba(92,22,190,0.28)]"
          style={{
            background:
              'radial-gradient(ellipse 90% 100% at 50% 0%, #5B21B6 0%, #2B0F57 60%, #16092B 100%)',
          }}
        >
          <h2 className="font-display text-[1.65rem] sm:text-[2.1rem] lg:text-[2.55rem] font-extrabold tracking-tight leading-[1.15] text-white">
            Ready to become our next{' '}
            <span className="chrome-text-lime whitespace-nowrap">success story?</span>
          </h2>

          {status !== 'success' ? (
            <form onSubmit={handleSubmit} className="mt-8 sm:mt-9 mx-auto max-w-5xl">
              {/* Hidden honeypot checkbox for Web3Forms spam protection */}
              <input
                type="checkbox"
                name="botcheck"
                checked={botcheck}
                onChange={(e) => setBotcheck(e.target.checked)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                style={{ display: 'none' }}
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] gap-3 sm:gap-3.5 items-stretch">
                <input
                  id="home-contact-name"
                  name="name"
                  type="text"
                  required
                  aria-label="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name*"
                  className="w-full rounded-xl bg-white px-4 py-3.5 text-sm font-medium text-[#0B0D14] placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#C8FF00] transition-shadow"
                />

                <input
                  id="home-contact-phone"
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  aria-label="Phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 10-digit number*"
                  className="w-full rounded-xl bg-white px-4 py-3.5 text-sm font-medium text-[#0B0D14] placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#C8FF00] transition-shadow"
                />

                <input
                  id="home-contact-email"
                  name="email"
                  type="email"
                  required
                  aria-label="Work email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Work email*"
                  className="w-full rounded-xl bg-white px-4 py-3.5 text-sm font-medium text-[#0B0D14] placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#C8FF00] transition-shadow"
                />

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="bg-[#C8FF00] hover:bg-[#D4FF33] text-[#07070B] rounded-xl px-6 py-3.5 text-sm font-bold tracking-tight whitespace-nowrap inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                >
                  {status === 'submitting' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>Book My Free Strategy Call</span>
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </>
                  )}
                </button>
              </div>

              {status === 'error' && (
                <div
                  role="alert"
                  className="mt-4 mx-auto max-w-2xl rounded-xl border border-red-300/40 bg-[#0B0D14]/80 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-left"
                >
                  <p className="text-xs sm:text-sm text-red-200">{errorText}</p>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={copyInfo}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/20 bg-[#0B0D14] font-mono-hud text-[10px] text-white hover:border-white/40 cursor-pointer"
                    >
                      {copied ? (
                        <Check className="h-3 w-3 text-[#C8FF00]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      <span>{copied ? 'COPIED' : 'COPY DETAILS'}</span>
                    </button>
                    <a
                      href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
                        `Free Strategy Call Request — ${name}`,
                      )}&body=${encodeURIComponent(formattedInfo)}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/20 bg-[#0B0D14] font-mono-hud text-[10px] text-white hover:text-[#C8FF00] hover:border-white/40"
                    >
                      <Mail className="h-3 w-3" />
                      <span>EMAIL US</span>
                    </a>
                  </div>
                </div>
              )}
            </form>
          ) : (
            <div className="mt-7 flex flex-col items-center gap-4">
              <div className="inline-flex items-center gap-2.5 text-white">
                <span className="h-9 w-9 rounded-full bg-[#C8FF00]/20 border border-[#C8FF00]/60 flex items-center justify-center text-[#C8FF00]">
                  <Check className="h-4 w-4" />
                </span>
                <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                  Request received, {name}.
                </span>
              </div>
              <p className="text-sm text-[#E4E9F4]/85">
                We&apos;ll reach out at <span className="text-white font-semibold">{phone}</span> or{' '}
                <span className="text-white font-semibold">{email}</span> shortly.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/25 bg-white/10 font-mono-hud text-[10px] tracking-[0.14em] text-white hover:text-[#C8FF00] transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>SUBMIT ANOTHER</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
