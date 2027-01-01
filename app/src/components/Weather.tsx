import { useEffect, useState } from 'react'
import { useLang } from '../i18n/LanguageContext'
import { useProperty } from '../property'

interface Forecast {
  now: { temp: number; code: number }
  days: { date: string; code: number; max: number; min: number }[]
}

/** WMO weather code → a simple icon. */
function icon(code: number): string {
  if (code === 0) return '☀️'
  if (code <= 2) return '🌤️'
  if (code === 3) return '☁️'
  if (code <= 48) return '🌫️'
  if (code <= 57) return '🌦️'
  if (code <= 67) return '🌧️'
  if (code <= 77) return '🌨️'
  if (code <= 82) return '🌦️'
  if (code <= 86) return '🌨️'
  return '⛈️'
}

/** Current weather and the next days, from Open-Meteo (free, no account, no personal data sent). */
export function Weather() {
  const { lang, t } = useLang()
  const { coords } = useProperty()
  const [data, setData] = useState<Forecast | null>(null)

  useEffect(() => {
    if (!coords) return
    const key = `weather.${coords.lat},${coords.lon}`
    try {
      const cached = JSON.parse(sessionStorage.getItem(key) ?? 'null') as { at: number; data: Forecast } | null
      if (cached && Date.now() - cached.at < 3600_000) return setData(cached.data)
    } catch {
      /* ignore a broken cache */
    }
    const ctl = new AbortController()
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}` +
      '&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5'
    fetch(url, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('weather'))))
      .then((j) => {
        const f: Forecast = {
          now: { temp: Math.round(j.current.temperature_2m), code: j.current.weather_code },
          days: j.daily.time.map((date: string, i: number) => ({
            date,
            code: j.daily.weather_code[i],
            max: Math.round(j.daily.temperature_2m_max[i]),
            min: Math.round(j.daily.temperature_2m_min[i]),
          })),
        }
        setData(f)
        try {
          sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data: f }))
        } catch {
          /* storage full or blocked */
        }
      })
      .catch(() => {
        /* offline: the card simply stays hidden */
      })
    return () => ctl.abort()
  }, [coords])

  if (!data) return null
  const day = (date: string) => new Intl.DateTimeFormat(lang, { weekday: 'short' }).format(new Date(`${date}T12:00:00`))

  return (
    <section className="card mt-4 p-4" aria-label={t('home.weather')}>
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-bold text-sea-800">{t('home.weather')}</h3>
        <p className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <span className="text-2xl" aria-hidden>{icon(data.now.code)}</span>
          {data.now.temp}°C
        </p>
      </div>
      <ul className="mt-3 grid grid-cols-5 gap-1 text-center">
        {data.days.map((d) => (
          <li key={d.date} className="rounded-xl bg-sea-50 px-1 py-2">
            <p className="text-xs font-semibold uppercase text-slate-500">{day(d.date)}</p>
            <p className="my-1 text-xl" aria-hidden>{icon(d.code)}</p>
            <p className="text-sm font-bold text-slate-800">{d.max}°</p>
            <p className="text-xs text-slate-500">{d.min}°</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
