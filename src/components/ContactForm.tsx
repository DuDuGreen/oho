import { useState } from 'react'
import { ArrowUpRight, Check, Copy, Loader2, Mail, RotateCcw } from 'lucide-react'
import { CONTACT_EMAIL, WEB3FORMS_ACCESS_KEY } from '../lib/contact'

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error'

interface ContactFormProps {
  idPrefix?: string
}

export function ContactForm({ idPrefix = 'contact' }: ContactFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('')
  const [message, setMessage] = useState('')
  const [botcheck, setBotcheck] = useState(false)
  const [status, setStatus] = useState<SubmitStatus>('idle')
  const [errorText, setErrorText] = useState('')
  const [copiedMsg, setCopiedMsg] = useState(false)

  const formattedMessage = [
    `Name: ${name}`,
    `Email: ${email}`,
    phone ? `Phone: ${phone}` : null,
    company ? `Brand / Company: ${company}` : null,
    '',
    message,
  ]
    .filter((line) => line !== null)
    .join('\n')

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedMsg(true)
      window.setTimeout(() => setCopiedMsg(false), 1800)
    } catch {
      // Clipboard blocked in restricted context
    }
  }

  const handleReset = () => {
    setName('')
    setEmail('')
    setPhone('')
    setCompany('')
    setMessage('')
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
        subject: `New OHO Inquiry — ${company.trim() || name.trim()}`,
        from_name: 'OHO Website',
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || 'Not provided',
        company: company.trim() || 'Not provided',
        message: message.trim(),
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
          data.message ||
            'Could not send your message right now. Please try again or email us directly.',
        )
        setStatus('error')
      }
    } catch {
      setErrorText(
        'Network error while sending. You can retry, copy your message, or open your email app below.',
      )
      setStatus('error')
    }
  }

  return (
    <div className="rounded-2xl bg-[#0B0D14] border border-white/12 p-6 sm:p-8">
      {status !== 'success' ? (
        <form onSubmit={handleSubmit} className="space-y-5">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor={`${idPrefix}-name`}
                className="block font-mono-hud text-[10px] tracking-[0.16em] text-[#9AA4BA] uppercase mb-2"
              >
                Name
              </label>
              <input
                id={`${idPrefix}-name`}
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl bg-[#07070B] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#C8FF00] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-email`}
                className="block font-mono-hud text-[10px] tracking-[0.16em] text-[#9AA4BA] uppercase mb-2"
              >
                Email
              </label>
              <input
                id={`${idPrefix}-email`}
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-xl bg-[#07070B] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#C8FF00] transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor={`${idPrefix}-phone`}
                className="block font-mono-hud text-[10px] tracking-[0.16em] text-[#9AA4BA] uppercase mb-2"
              >
                Phone number (optional)
              </label>
              <input
                id={`${idPrefix}-phone`}
                name="phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-xl bg-[#07070B] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#C8FF00] transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-company`}
                className="block font-mono-hud text-[10px] tracking-[0.16em] text-[#9AA4BA] uppercase mb-2"
              >
                Brand / Company (optional)
              </label>
              <input
                id={`${idPrefix}-company`}
                name="company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Your brand or company"
                className="w-full rounded-xl bg-[#07070B] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#C8FF00] transition-colors"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-message`}
              className="block font-mono-hud text-[10px] tracking-[0.16em] text-[#9AA4BA] uppercase mb-2"
            >
              Message
            </label>
            <textarea
              id={`${idPrefix}-message`}
              name="message"
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="What are we working on?"
              className="w-full rounded-xl bg-[#07070B] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#C8FF00] transition-colors resize-none"
            />
          </div>

          {status === 'error' && (
            <div
              role="alert"
              className="rounded-xl border border-red-400/35 bg-red-950/35 p-4 space-y-3"
            >
              <p className="text-sm text-red-200">{errorText}</p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => copyText(formattedMessage)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/20 bg-[#0B0D14] font-mono-hud text-[10px] text-white hover:border-white/40 cursor-pointer"
                >
                  {copiedMsg ? (
                    <Check className="h-3 w-3 text-[#C8FF00]" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>{copiedMsg ? 'COPIED' : 'COPY MESSAGE'}</span>
                </button>
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
                    `Project Inquiry — ${company || name}`,
                  )}&body=${encodeURIComponent(formattedMessage)}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/20 bg-[#0B0D14] font-mono-hud text-[10px] text-white hover:text-[#C8FF00] hover:border-white/40"
                >
                  <Mail className="h-3 w-3" />
                  <span>OPEN EMAIL APP</span>
                </a>
              </div>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="lime-bezel-btn px-7 py-3.5 rounded-full font-y2k text-xs font-black tracking-wider inline-flex items-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {status === 'submitting' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>SENDING...</span>
                </>
              ) : (
                <>
                  <span>SEND MESSAGE</span>
                  <ArrowUpRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 rounded-full bg-[#C8FF00]/15 border border-[#C8FF00]/50 flex items-center justify-center text-[#C8FF00] shrink-0">
              <Check className="h-5 w-5" />
            </span>
            <h2 className="font-display text-3xl font-normal tracking-[0.03em] text-white">Message sent.</h2>
          </div>

          <p className="text-sm sm:text-base text-[#AEB7CA] leading-relaxed">
            Thanks, {name}. We received your message and will reply to{' '}
            <span className="text-white">{email}</span>.
          </p>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full chrome-pill font-mono-hud text-[11px] text-white hover:text-[#C8FF00] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>SEND ANOTHER</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
