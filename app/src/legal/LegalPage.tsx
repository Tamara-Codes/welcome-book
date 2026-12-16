import { useEffect } from 'react'
import { brand, company } from '../landing/content'
import { LAST_UPDATED, LEGAL_DRAFT, legalDocs, privacy, terms, type LegalDoc } from './legalContent'

/** Simple, readable page for the privacy policy and the terms of use. */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  useEffect(() => {
    document.title = `${doc.title} · ${brand.name}`
    document.documentElement.lang = 'hr'
    window.scrollTo(0, 0)
  }, [doc.title])

  return (
    <div className="min-h-screen bg-shell font-hanken text-ink antialiased">
      <header className="border-b border-ink/10">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4 sm:px-8">
          <a href="/" className="flex items-center gap-2.5">
            <img src="/favicon.svg" alt="" className="h-8 w-8 rounded-xl" />
            <span className="font-fraunces text-lg font-medium tracking-tight">{brand.name}</span>
          </a>
          <a href="/" className="text-sm text-ink/60 hover:text-ink">
            Natrag na početnu
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        {LEGAL_DRAFT && (
          <p className="mb-8 rounded-xl border border-clay-400/40 bg-clay-500/10 px-4 py-3 text-sm text-ink/80">
            Nacrt: ovaj tekst je u pripremi i još nije konačan.
          </p>
        )}
        <h1 className="font-fraunces text-4xl font-medium tracking-tight sm:text-5xl">{doc.title}</h1>
        <p className="mt-3 text-sm text-ink/50">Zadnja izmjena: {LAST_UPDATED}</p>
        <p className="mt-6 text-[17px] leading-relaxed text-ink/75">{doc.intro}</p>

        {doc.sections.map((s) => (
          <section key={s.title} className="mt-10">
            <h2 className="font-fraunces text-2xl font-medium">{s.title}</h2>
            {s.paragraphs?.map((p) => (
              <p key={p} className="mt-3 leading-relaxed text-ink/75">
                {p}
              </p>
            ))}
            {s.bullets && (
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink/75">
                {s.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </main>

      <footer className="border-t border-ink/10">
        <div className="mx-auto flex max-w-3xl flex-wrap gap-x-6 gap-y-2 px-5 py-6 text-sm text-ink/50 sm:px-8">
          <span>
            © {new Date().getFullYear()} {company.name}
          </span>
          {legalDocs.map((d) => (
            <a key={d.path} href={d.path} className="hover:text-ink">
              {d.title}
            </a>
          ))}
        </div>
      </footer>
    </div>
  )
}

/** Route entry: /privatnost or /uvjeti. */
export default function LegalRoute({ which }: { which: 'privacy' | 'terms' }) {
  return <LegalPage doc={which === 'privacy' ? privacy : terms} />
}
