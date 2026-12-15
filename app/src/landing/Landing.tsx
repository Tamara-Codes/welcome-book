import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../components/Icon'
import { track } from '../lib/analytics'
import { PhonePreview } from './DemoGuide'
import { InquiryForm } from './InquiryForm'
import {
  brand,
  nav,
  hero,
  value,
  howItWorks,
  guideContents,
  buyCta,
  demoCta,
  pricing,
  reviewFeature,
  contact,
  footer,
  company,
  inquiryConfig,
} from './content'
import { LandingLanguageProvider, useLandingLang, type LandingLang } from './i18n'
import { Flag } from '../components/Flag'

const DEMO_URL = inquiryConfig.demoUrl
const SIGNUP_URL = inquiryConfig.signupUrl

/* ---------- layout helpers ---------- */

function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-6 sm:px-8 ${className}`}>{children}</div>
}

function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 font-hanken text-xs font-semibold uppercase tracking-[0.18em] ${
        light ? 'text-shell/70' : 'text-clay-600'
      }`}
    >
      <span className={`h-px w-7 ${light ? 'bg-shell/40' : 'bg-clay-400'}`} />
      {children}
    </span>
  )
}

/** Fade/rise in when scrolled into view. */
function Reveal({
  children,
  className = '',
  delay = 0,
  as: Tag = 'div',
}: {
  children: ReactNode
  className?: string
  delay?: number
  as?: 'div' | 'li' | 'section'
}) {
  const ref = useRef<HTMLElement | null>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0, rootMargin: '0px 0px -10% 0px' },
    )
    io.observe(el)
    // Safety net: never leave content permanently hidden, even if the observer
    // doesn't fire (off-screen renders, prerender, flaky scroll events).
    const fallback = window.setTimeout(() => setShown(true), 1400)
    return () => {
      io.disconnect()
      window.clearTimeout(fallback)
    }
  }, [])
  return (
    <Tag
      ref={ref as never}
      className={`lp-reveal ${shown ? 'is-in' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  )
}

export default function Landing() {
  return (
    <LandingLanguageProvider>
      <LandingPage />
    </LandingLanguageProvider>
  )
}

function LandingPage() {
  const { t } = useLandingLang()

  useEffect(() => {
    document.title = `${brand.name} · ${t(hero.eyebrow)}`
  }, [t])

  // The landing is a lazy-loaded chunk, so when arriving from another page with
  // a hash (e.g. /#kontakt from the /mila guide), the target section doesn't
  // exist yet at the browser's initial scroll attempt. Scroll to it once mounted.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!id) return
    const el = document.getElementById(id)
    if (el) requestAnimationFrame(() => el.scrollIntoView())
  }, [])

  return (
    <div className="min-h-screen bg-shell font-hanken text-ink antialiased">
      <Header />
      <main>
        <Hero />
        <ValueSection />
        <GuideContents />
        <HowItWorks />
        <DemoBand />
        <Pricing />
        <ReviewBand />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}

/* ---------- Header ---------- */

function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <a href="#top" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
      <img src="/favicon.svg" alt="" className="h-8 w-8 shrink-0 rounded-xl sm:h-9 sm:w-9" />
      <span className={`truncate font-fraunces text-lg font-medium tracking-tight sm:text-xl ${light ? 'text-shell' : 'text-ink'}`}>
        {brand.name}
      </span>
    </a>
  )
}

/** Two-way EN/HR toggle — tap the flag to switch. */
function LangSwitcher() {
  const { lang, setLang } = useLandingLang()
  const other: LandingLang = lang === 'en' ? 'hr' : 'en'
  return (
    <button
      type="button"
      onClick={() => setLang(other)}
      aria-label={`Switch to ${other === 'en' ? 'English' : 'Hrvatski'}`}
      className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1.5 text-xs font-bold text-ink shadow-sm ring-1 ring-ink/10 transition-all active:scale-95"
    >
      <Flag code={lang} />
      <span className="uppercase">{lang}</span>
    </button>
  )
}

function Header() {
  const { t } = useLandingLang()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled ? 'border-b border-ink/10 bg-shell/85 py-3 backdrop-blur-md' : 'py-5'
      }`}
    >
      <Container className="flex items-center justify-between">
        <Wordmark />
        <nav className="hidden items-center gap-8 md:flex">
          {nav.map((n) => (
            <a
              key={n.href}
              href={n.href}
              className="font-hanken text-sm font-medium text-ink/70 transition-colors hover:text-ink"
            >
              {t(n.label)}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <LangSwitcher />
          <a
            href={DEMO_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('demo_opened', { location: 'header' })}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-ink px-4 py-2 font-hanken text-[13px] font-semibold text-shell transition-all hover:bg-ink-700 active:scale-[0.98] sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
          >
            {t(hero.primaryCta)}
            <Icon name="chevronRight" className="h-4 w-4" />
          </a>
        </div>
      </Container>
    </header>
  )
}

/* ---------- Hero ---------- */

function Hero() {
  const { t } = useLandingLang()
  return (
    <section id="top" className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      {/* soft atmospheric background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(120% 90% at 85% 0%, rgba(14,165,233,0.14), transparent 55%), radial-gradient(90% 70% at 0% 100%, rgba(2,132,199,0.08), transparent 60%)',
        }}
      />
      <div aria-hidden className="lp-grain pointer-events-none absolute inset-0 -z-10 opacity-70" />

      <Container className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        {/* copy */}
        <div>
          <div className="lp-rise" style={{ animationDelay: '40ms' }}>
            <Eyebrow>{t(hero.eyebrow)}</Eyebrow>
          </div>
          <h1
            className="lp-rise mt-6 font-fraunces text-[2.6rem] font-medium leading-[1.05] tracking-[-0.01em] text-ink sm:text-6xl"
            style={{ animationDelay: '120ms' }}
          >
            {t(hero.titleLead)}
            <span className="block italic text-clay-600">{t(hero.titleEmphasis)}</span>
          </h1>
          <p
            className="lp-rise mt-6 max-w-xl font-hanken text-lg leading-relaxed text-ink/70"
            style={{ animationDelay: '220ms' }}
          >
            {t(hero.subtitle)}
          </p>

          <div className="lp-rise mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: '320ms' }}>
            <a
              href={SIGNUP_URL}
              onClick={() => track('buy_clicked', { location: 'hero' })}
              className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-ink px-7 py-4 font-hanken text-base font-semibold text-shell shadow-[0_16px_30px_-12px_rgba(18,48,59,0.6)] transition-all hover:bg-ink-700 active:scale-[0.98]"
            >
              <Icon name="sparkles" className="h-5 w-5" /> {t(buyCta)}
            </a>
            <a
              href={DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('demo_opened', { location: 'hero' })}
              className="inline-flex items-center justify-center gap-2.5 rounded-full border border-ink/20 bg-transparent px-7 py-4 font-hanken text-base font-semibold text-ink transition-all hover:border-ink/40 hover:bg-ink/5 active:scale-[0.98]"
            >
              <Icon name="link" className="h-5 w-5" /> {t(hero.primaryCta)}
            </a>
          </div>

          <p
            className="lp-rise mt-7 flex items-center gap-2.5 font-hanken text-sm font-medium text-ink/55"
            style={{ animationDelay: '420ms' }}
          >
            <Icon name="check" className="h-4 w-4 shrink-0 text-clay-500" strokeWidth={2.5} />
            {t(hero.trust).replace('{price}', t(pricing.offer.price))}
          </p>
        </div>

        {/* product visual — phone on a soft blue glow */}
        <div className="lp-rise relative flex justify-center" style={{ animationDelay: '300ms' }}>
          {/* layered glow + ring decoration behind the device */}
          <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="h-[24rem] w-[24rem] rounded-full bg-clay-400/30 blur-[90px]" />
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 grid place-items-center"
          >
            <div className="h-[20rem] w-[20rem] rounded-full border border-clay-400/20" />
            <div className="absolute h-[26rem] w-[26rem] rounded-full border border-clay-400/10" />
          </div>
          <div className="relative drop-shadow-[0_40px_60px_rgba(12,74,110,0.25)]">
            <PhonePreview />
          </div>
        </div>
      </Container>
    </section>
  )
}

/* ---------- Value ---------- */

function ValueSection() {
  const { t } = useLandingLang()
  return (
    <section className="bg-ink py-20 sm:py-24">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:gap-16">
          <Reveal>
            <Eyebrow light>{t(value.eyebrow)}</Eyebrow>
            <h2 className="mt-5 font-fraunces text-3xl font-medium leading-tight text-shell sm:text-[2.6rem]">
              {t(value.title)}
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="font-hanken text-lg leading-relaxed text-shell/70">{t(value.intro)}</p>
          </Reveal>
        </div>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {value.points.map((p, i) => (
            <Reveal
              as="li"
              key={p.text.en}
              delay={i * 90}
              className="group relative overflow-hidden rounded-2xl border border-ink/10 bg-white p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-sea-200 hover:shadow-[0_26px_44px_-22px_rgba(12,74,110,0.4)]"
            >
              {/* accent bar that grows in on hover */}
              <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-sea-500 to-sea-700 transition-transform duration-300 group-hover:scale-x-100" />
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sea-50 text-sea-600 transition-all duration-300 group-hover:scale-105 group-hover:bg-sea-600 group-hover:text-white">
                <Icon name={p.icon} className="h-7 w-7" />
              </span>
              <h3 className="mt-5 font-fraunces text-lg font-medium text-ink">{t(p.text)}</h3>
              <p className="mt-2 font-hanken text-sm leading-relaxed text-ink/60">{t(p.desc)}</p>
              {p.chips && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.chips.map((c) => (
                    <span key={c} className="rounded-md bg-sea-50 px-2 py-0.5 font-hanken text-[11px] font-bold tracking-wide text-sea-700">
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  )
}

/* ---------- What's in the guide ---------- */

function GuideContents() {
  const { t } = useLandingLang()
  return (
    <section id="vodic" className="scroll-mt-24 border-b border-ink/10 bg-shell-100 py-20 sm:py-28">
      <Container>
        <Reveal className="max-w-2xl">
          <Eyebrow>{t(guideContents.eyebrow)}</Eyebrow>
          <h2 className="mt-5 font-fraunces text-3xl font-medium leading-tight text-ink sm:text-[2.6rem]">
            {t(guideContents.title)}
          </h2>
          <p className="mt-4 font-hanken text-lg leading-relaxed text-ink/70">{t(guideContents.intro)}</p>
        </Reveal>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {guideContents.items.map((item, i) => (
            <Reveal
              as="li"
              key={item.title.en}
              delay={(i % 4) * 70}
              className="flex items-start gap-4 rounded-2xl border border-ink/10 bg-white p-5"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sea-50 text-sea-600">
                <Icon name={item.icon} className="h-[22px] w-[22px]" />
              </span>
              <span>
                <span className="block font-hanken text-[15px] font-semibold text-ink">{t(item.title)}</span>
                <span className="mt-1 block font-hanken text-sm leading-relaxed text-ink/60">{t(item.desc)}</span>
              </span>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  )
}

/* ---------- How it works ---------- */

function HowItWorks() {
  const { t } = useLandingLang()
  const [active, setActive] = useState(0)
  const stepRefs = useRef<(HTMLDivElement | null)[]>([])

  // The step crossing the middle of the viewport becomes the active one, so the
  // highlight moves 1 → 2 → 3 as the visitor scrolls.
  useEffect(() => {
    const els = stepRefs.current.filter(Boolean) as HTMLDivElement[]
    if (!('IntersectionObserver' in window) || els.length === 0) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step))
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const steps = howItWorks.steps
  const current = steps[active]

  return (
    <section id="kako" className="scroll-mt-24 py-20 sm:py-28">
      <Container>
        <Reveal className="max-w-2xl">
          <Eyebrow>{t(howItWorks.eyebrow)}</Eyebrow>
          <h2 className="mt-5 font-fraunces text-3xl font-medium leading-tight text-ink sm:text-[2.6rem]">
            {t(howItWorks.title)}
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          {/* sticky visual: follows the active step (desktop only) */}
          <div className="hidden lg:block">
            <div className="sticky top-32">
              <div className="relative overflow-hidden rounded-[2rem] bg-ink p-10 text-shell shadow-[0_28px_48px_-24px_rgba(12,74,110,0.7)]">
                <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-sea-400/20 blur-3xl" />
                <div key={active} className="lp-step-in relative">
                  <span className="grid h-16 w-16 place-items-center rounded-2xl bg-white/10 text-sea-300">
                    <Icon name={current.icon} className="h-8 w-8" />
                  </span>
                  <p className="mt-8 font-fraunces text-[7rem] font-medium leading-none text-shell">
                    {String(active + 1).padStart(2, '0')}
                  </p>
                  <p className="mt-4 font-fraunces text-2xl font-medium leading-snug text-shell">{t(current.title)}</p>
                </div>
                {/* progress */}
                <div className="relative mt-10 flex gap-2">
                  {steps.map((s, i) => (
                    <span
                      key={s.title.en}
                      className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i <= active ? 'bg-sea-400' : 'bg-white/15'}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* steps: the one in the middle of the screen is highlighted */}
          <div>
            <div className="relative">
            <span aria-hidden className="absolute bottom-6 left-[1.4rem] top-6 w-px bg-ink/10" />
            <span
              aria-hidden
              className="absolute left-[1.4rem] top-6 w-px bg-sea-500 transition-all duration-700 ease-out motion-reduce:transition-none"
              style={{ height: `calc((100% - 3rem) * ${active / (steps.length - 1)})` }}
            />
            {steps.map((s, i) => {
              const isActive = i === active
              return (
                <div
                  key={s.title.en}
                  ref={(el) => {
                    stepRefs.current[i] = el
                  }}
                  data-step={i}
                  className="relative flex gap-6 pb-14 last:pb-0 lg:min-h-[42vh] lg:last:min-h-0"
                >
                  <span
                    className={`relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full font-fraunces text-lg font-medium transition-all duration-500 motion-reduce:transition-none ${
                      i <= active ? 'bg-ink text-shell shadow-[0_10px_24px_-10px_rgba(12,74,110,0.8)]' : 'border border-ink/15 bg-white text-ink/40'
                    } ${isActive ? 'scale-110' : 'scale-100'}`}
                  >
                    {i + 1}
                  </span>
                  <div
                    className={`pt-1.5 transition-all duration-500 motion-reduce:transition-none ${
                      isActive ? 'translate-x-0 opacity-100' : 'opacity-40 lg:translate-x-1'
                    }`}
                  >
                    <h3 className="font-fraunces text-2xl font-medium leading-snug text-ink">{t(s.title)}</h3>
                    <p className="mt-3 max-w-lg font-hanken text-[16px] leading-relaxed text-ink/70">{t(s.body)}</p>
                  </div>
                </div>
              )
            })}
            </div>

            {/* CTA right after the last step */}
            <div className="mt-12 flex flex-col items-start gap-3 pl-[4.25rem]">
              <a
                href={SIGNUP_URL}
                onClick={() => track('buy_clicked', { location: 'how_it_works' })}
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-ink px-7 py-4 font-hanken text-base font-semibold text-shell shadow-[0_16px_30px_-12px_rgba(18,48,59,0.6)] transition-all hover:bg-ink-700 active:scale-[0.98]"
              >
                <Icon name="sparkles" className="h-5 w-5" /> {t(buyCta)}
              </a>
              <p className="font-hanken text-sm text-ink/55">{t(howItWorks.ctaNote)}</p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

/* ---------- Demo band (the demo = a button) ---------- */

function DemoBand() {
  const { t } = useLandingLang()
  return (
    <section id="demo" className="scroll-mt-24 pb-4">
      <Container>
        <Reveal className="relative overflow-hidden rounded-[2rem] bg-ink px-8 py-16 sm:px-14 sm:py-20">
          {/* coastal house photo as the band background */}
          <img
            src="/coast.png"
            alt=""
            aria-hidden
            className="lp-kenburns absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/80 to-ink/40"
          />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <Eyebrow light>{t(demoCta.eyebrow)}</Eyebrow>
              <h2 className="mt-5 font-fraunces text-3xl font-medium leading-tight text-shell sm:text-[2.5rem]">
                {t(demoCta.title)}
              </h2>
              <p className="mt-4 max-w-lg font-hanken text-[15px] leading-relaxed text-shell/70">{t(demoCta.body)}</p>
            </div>
            <div className="lg:justify-self-end">
              <a
                href={DEMO_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('demo_opened', { location: 'demo_band' })}
                className="group inline-flex items-center justify-center gap-3 rounded-full bg-white px-8 py-4 font-hanken text-base font-semibold text-ink shadow-[0_16px_30px_-12px_rgba(2,8,20,0.6)] transition-all hover:bg-clay-500 hover:text-white active:scale-[0.98]"
              >
                <Icon name="link" className="h-5 w-5" /> {t(demoCta.button)}
                <Icon
                  name="chevronRight"
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                />
              </a>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}

/* ---------- Pricing ---------- */

function Pricing() {
  const { t } = useLandingLang()
  const ref = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          track('pricing_viewed')
          io.disconnect()
        }
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section ref={ref} id="cijene" className="scroll-mt-24 border-y border-ink/10 bg-shell-100 py-20 sm:py-28">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>{t(pricing.eyebrow)}</Eyebrow>
          <h2 className="mt-5 font-fraunces text-3xl font-medium leading-tight text-ink sm:text-[2.6rem]">
            {t(pricing.title)}
          </h2>
          <p className="mt-4 font-hanken text-lg leading-relaxed text-ink/70">{t(pricing.intro)}</p>
        </Reveal>

        <Reveal className="mx-auto mt-12 max-w-md">
          <div className="relative flex flex-col items-center overflow-hidden rounded-[2rem] border border-ink bg-ink px-8 pb-8 pt-10 text-center text-shell shadow-[0_28px_48px_-24px_rgba(12,74,110,0.7)]">
            <p className="font-hanken text-xs font-bold uppercase tracking-[0.2em] text-sea-300">{t(pricing.offer.label)}</p>
            <p className="mt-4 flex items-baseline justify-center gap-2.5">
              <span className="font-fraunces text-7xl font-medium leading-none tracking-tight text-shell sm:text-8xl">
                {t(pricing.offer.price)}
              </span>
              <span className="font-hanken text-lg font-semibold text-sea-300">{t(pricing.offer.unit)}</span>
            </p>
            <p className="mt-5 font-hanken text-xl font-medium text-shell">{t(pricing.offer.forAll)}</p>
            <ul className="mt-7 w-full space-y-3 border-t border-white/10 pt-6 text-left">
              {pricing.offer.included.map((item) => (
                <li key={item.en} className="flex items-start gap-3 font-hanken text-[15px] text-shell/85">
                  <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-clay-400" />
                  {t(item)}
                </li>
              ))}
            </ul>
            <a
              href={SIGNUP_URL}
              onClick={() => track('buy_clicked', { location: 'pricing' })}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-shell px-6 py-3.5 font-hanken text-[15px] font-semibold text-ink transition-all hover:bg-white active:scale-[0.99]"
            >
              <Icon name="sparkles" className="h-[18px] w-[18px]" /> {t(buyCta)}
            </a>
          </div>
        </Reveal>

      </Container>
    </section>
  )
}

/* ---------- Review reminder ---------- */

function ReviewBand() {
  const { t } = useLandingLang()
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <Reveal className="flex flex-col items-start gap-5 rounded-2xl border border-clay-400/30 bg-clay-500/[0.06] p-7 sm:flex-row sm:items-center sm:p-8">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-clay-500 text-white">
            <Icon name="star" className="h-6 w-6" />
          </span>
          <div>
            <h3 className="font-fraunces text-xl font-medium text-ink">{t(reviewFeature.title)}</h3>
            <p className="mt-1.5 max-w-2xl font-hanken text-[15px] leading-relaxed text-ink/65">
              {t(reviewFeature.body)}
            </p>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}

/* ---------- Contact ---------- */

function Contact() {
  const { t } = useLandingLang()
  return (
    <section id="kontakt" className="scroll-mt-24 bg-ink py-20 sm:py-28">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow light>{t(contact.eyebrow)}</Eyebrow>
          <h2 className="mt-5 font-fraunces text-3xl font-medium leading-tight text-shell sm:text-[2.7rem]">
            {t(contact.title)}
          </h2>
          <p className="mx-auto mt-4 max-w-xl font-hanken text-lg leading-relaxed text-shell/70">{t(contact.intro)}</p>
        </Reveal>
        <Reveal delay={120} className="mx-auto mt-10 max-w-xl rounded-[1.75rem] bg-shell p-7 shadow-soft sm:p-9">
          <InquiryForm />
        </Reveal>
      </Container>
    </section>
  )
}

/* ---------- Footer ---------- */

function Footer() {
  const { t } = useLandingLang()
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-shell/10 bg-ink pb-10 pt-12">
      <Container>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Wordmark light />
            <p className="mt-3 max-w-xs font-hanken text-sm leading-relaxed text-shell/45">{t(footer.tagline)}</p>
          </div>
          <nav className="flex flex-wrap gap-x-7 gap-y-2 font-hanken text-sm text-shell/60">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="transition-colors hover:text-shell">
                {t(n.label)}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-10 border-t border-shell/10 pt-6 font-hanken text-xs text-shell/40">
          <p>
            © {year} {company.name}. {t(footer.copyright)}
          </p>
        </div>
      </Container>
    </footer>
  )
}
