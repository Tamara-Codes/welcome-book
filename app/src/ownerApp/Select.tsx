import * as RS from '@radix-ui/react-select'

/**
 * Styled drop-down in the shadcn/ui style (Radix Select underneath:
 * keyboard, screen readers and touch all work). Use instead of <select>.
 */
export function Select({ value, onChange, options, placeholder, className = '', small = false, ariaLabel, display }: {
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  placeholder?: string
  className?: string
  small?: boolean
  ariaLabel?: string
  /** Shorter text for the closed drop-down (the list keeps the full labels). */
  display?: string
}) {
  return (
    <RS.Root value={value || undefined} onValueChange={onChange}>
      <RS.Trigger
        aria-label={ariaLabel}
        className={`group inline-flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white text-left text-slate-800 shadow-sm outline-none transition hover:border-slate-300 focus-visible:border-sea-500 focus-visible:ring-4 focus-visible:ring-sea-100 data-[placeholder]:text-slate-400 ${small ? 'px-3 py-1.5 text-sm' : 'px-3.5 py-2.5 text-sm'} ${className}`}
      >
        <RS.Value placeholder={placeholder}>{display}</RS.Value>
        <RS.Icon>
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-400 transition group-data-[state=open]:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>
        </RS.Icon>
      </RS.Trigger>
      <RS.Portal>
        <RS.Content
          position="popper"
          sideOffset={6}
          className="z-50 max-h-[var(--radix-select-content-available-height)] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-soft data-[state=open]:animate-[fadeIn_120ms_ease-out]"
        >
          <RS.Viewport>
            {options.map((o) => (
              <RS.Item
                key={o.value}
                value={o.value}
                className="relative flex cursor-pointer select-none items-center rounded-lg py-2 pl-8 pr-3 text-sm text-slate-700 outline-none data-[highlighted]:bg-sea-50 data-[highlighted]:text-ink data-[state=checked]:font-semibold"
              >
                <RS.ItemIndicator className="absolute left-2.5 inline-flex">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 text-sea-600" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                </RS.ItemIndicator>
                <RS.ItemText>{o.label}</RS.ItemText>
              </RS.Item>
            ))}
          </RS.Viewport>
        </RS.Content>
      </RS.Portal>
    </RS.Root>
  )
}
