import { Icon } from '../components/Icon'
import { demoGuide, phonePreview } from './content'

/**
 * A realistic, full-height phone mockup used as the hero product visual — it
 * mirrors the real guest app's home screen (Home.tsx): a gradient hero card, a
 * quick-access grid of tiles and the bottom navigation. It is NOT the
 * interactive demo; the live demo opens at /mila via the "Try the demo" buttons.
 */
export function PhonePreview() {
  return (
    <div className="w-[16rem] sm:w-[17.5rem]">
      <div className="relative rounded-[2.75rem] border-[10px] border-ink bg-ink shadow-[0_40px_70px_-25px_rgba(12,74,110,0.55)]">
        {/* physical side buttons */}
        <span className="absolute -left-[13px] top-[7rem] h-9 w-[3px] rounded-l bg-ink" />
        <span className="absolute -left-[13px] top-[9.5rem] h-14 w-[3px] rounded-l bg-ink" />
        <span className="absolute -right-[13px] top-[8.5rem] h-20 w-[3px] rounded-r bg-ink" />

        <div className="relative flex aspect-[9/19.5] flex-col overflow-hidden rounded-[2.1rem] bg-sand-50">
          {/* dynamic island */}
          <div className="absolute left-1/2 top-2.5 z-20 h-[1.4rem] w-24 -translate-x-1/2 rounded-full bg-ink" />

          {/* status bar */}
          <div className="flex items-center justify-between px-6 pb-1 pt-3 text-ink">
            <span className="font-hanken text-xs font-semibold">9:41</span>
            <span className="flex items-center gap-1.5">
              <Icon name="wifi" className="h-3.5 w-3.5" strokeWidth={2.5} />
              <span className="flex h-3 w-6 items-center rounded-[3px] border border-ink/60 px-[1.5px]">
                <span className="h-[6px] w-full rounded-[1px] bg-ink" />
              </span>
            </span>
          </div>

          {/* sticky app header — solid sea blue, like the real guide */}
          <div className="flex items-center justify-between bg-sea-600 px-4 py-2.5 text-white">
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
              Demo
            </span>
            <span className="flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold">
              <Icon name="globe" className="h-3 w-3" /> HR
            </span>
          </div>

          {/* scrollable content (clipped like a real screen) */}
          <div className="min-h-0 flex-1 overflow-hidden px-3 pt-3">
            {/* gradient hero card */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sea-500 via-sea-600 to-sea-800 px-4 py-4 text-white shadow-card">
              <Icon name="waves" className="absolute -right-3 -top-2 h-24 w-24 text-white/10" strokeWidth={1.5} />
              <h4 className="font-display text-xl font-bold leading-tight drop-shadow-sm">
                {demoGuide.propertyName}
              </h4>
              <p className="mt-1 font-sans text-[11px] leading-snug text-sea-50">
                {demoGuide.propertyTagline}
              </p>
              <div className="mt-3 rounded-2xl bg-white/10 p-2.5 ring-1 ring-white/15">
                <p className="font-sans text-[10px] leading-snug text-white/90">
                  <span className="font-bold text-white">{phonePreview.welcomeBold}</span>
                  {phonePreview.welcomeBody}
                </p>
              </div>
            </div>

            {/* quick-access grid */}
            <h5 className="mb-2 mt-3 px-1 font-display text-[13px] font-bold text-sea-800">{phonePreview.quickAccess}</h5>
            <div className="grid grid-cols-2 gap-2 pb-4">
              {phonePreview.tiles.map((tile) => (
                <div
                  key={tile.label}
                  className="flex flex-col items-start gap-1.5 rounded-2xl border border-sand-100/80 bg-white p-2.5 shadow-card"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-sea-50 text-sea-600">
                    <Icon name={tile.icon} className="h-5 w-5" />
                  </span>
                  <span className="font-sans text-[11px] font-bold leading-snug text-slate-700">
                    {tile.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* bottom navigation */}
          <div className="flex shrink-0 items-stretch justify-around border-t border-sand-100 bg-white px-2 pb-4 pt-2.5">
            {phonePreview.nav.map((n) => (
              <span
                key={n.label}
                className={`flex flex-1 flex-col items-center gap-1 ${n.active ? 'text-sea-600' : 'text-slate-400'}`}
              >
                <Icon name={n.icon} className={`h-5 w-5 ${n.active ? 'scale-110' : ''}`} strokeWidth={2} />
                <span className="font-sans text-[9px] font-semibold">{n.label}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
