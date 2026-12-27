import { useEffect, useState } from 'react'

const views = ['explorer', 'supply', 'blocs', 'tiva', 'lab', 'profile', 'briefing', 'methods']
const id = import.meta.env.VITE_UMAMI_WEBSITE_ID ?? ''
export function eligible(site: string, origin: string, automated: boolean) {
  return (
    /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(site) &&
    origin === 'https://jerfiw.github.io' &&
    !automated
  )
}
export function tracker(send: (body: string) => Promise<unknown>, website: string) {
  let last = ''
  function visit(view: string, event?: string) {
    if (
      !views.includes(view) ||
      (event ? event !== 'recovery-table' || view !== 'lab' : view === last)
    )
      return
    last = view
    const body = JSON.stringify({
      type: 'event',
      payload: {
        website,
        hostname: 'jerfiw.github.io',
        url: '/Supply-Chain-Nexus/' + view,
        name: event,
      },
    })
    void send(body).catch(() => {})
  }
  return {
    visit,
    stop: () => {
      last = ''
    },
    feature: (name: string) => visit(last, name),
  }
}
const key = 'Supply-Chain-Nexus.analytics.v1'
export const lifetime = 90 * 86400000
type Choice = { allow: boolean; until: number }
export function decode(raw: string | null, now: number): Choice | null {
  try {
    const c = JSON.parse(raw ?? 'null')
    if (typeof c?.allow === 'boolean' && Number.isSafeInteger(c.until) &&
        c.until > now && c.until <= now + lifetime) return c
  } catch { /* invalid preferences never grant consent */ }
  return null
}
function blocked() {
  return ['1', 'yes'].includes(navigator.doNotTrack ?? '') ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
}
function read(): Choice | null {
  try { return decode(localStorage.getItem(key), Date.now()) }
  catch { return null }
}
let active = false
const stats = tracker(
  async (body) => {
    if (!active || blocked() || !read()?.allow) return
    await fetch('https://gateway.umami.is/api/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
      keepalive: true,
    })
  }, id,
)
export const feature = stats.feature

export function Privacy({ view }: { view: string }) {
  const enabled = import.meta.env.PROD && eligible(id, location.origin, navigator.webdriver)
  const [choice, set] = useState(() => enabled ? read() : null)
  const [failed, error] = useState(false)
  const restricted = enabled && blocked()
  const allowed = enabled && !restricted && !failed && !!choice?.allow
  const invite = enabled && !restricted && !choice && !failed
  useEffect(() => {
    if (!enabled) return
    function sync() {
      const current = read()
      if (!current?.allow || blocked()) {
        active = false
        stats.stop()
      }
      set(current)
    }
    window.addEventListener('storage', sync)
    window.addEventListener('pageshow', sync)
    const timer = choice && window.setTimeout(sync, Math.min(86400000, Math.max(0, choice.until - Date.now())))
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('pageshow', sync)
      if (timer !== null) clearTimeout(timer)
    }
  }, [enabled, choice])
  useEffect(() => {
    active = allowed
    if (allowed) stats.visit(view)
    else stats.stop()
    return () => { active = false }
  }, [allowed, view])
  function choose(allow: boolean) {
    active = false
    stats.stop()
    try {
      localStorage.setItem(key, JSON.stringify({ allow, until: Date.now() + lifetime }))
      const saved = read()
      if (saved?.allow !== allow) throw Error()
      set(saved)
      error(false)
    } catch {
      try { localStorage.removeItem(key) } catch { /* storage unavailable */ }
      error(true)
      set(null)
    }
  }
  const info = <>
    Umami Cloud counts sections viewed and recovery table openings. It uses your IP address and
    browser information to estimate location and recognise visits within a month. Searches and
    selections stay out of analytics. Hobby history lasts six months. Separate logs may last longer.
    We remember either choice for 90 days in this browser. Change it anytime in the footer.{' '}
    <a href="https://github.com/JerfiW/Supply-Chain-Nexus/blob/main/docs/PRIVACY.md" target="_blank" rel="noreferrer">Privacy details</a>
  </>
  const actions = allowed ? <button onClick={() => choose(false)}>Stop analytics</button> : <>
    <button onClick={() => choose(true)}>Allow analytics</button>
    <button onClick={() => choose(false)}>Keep off</button>
  </>
  return <>
    {invite && <section className="privacy invitation" aria-label="Optional analytics">
      <p><strong>Help improve Nexus?</strong> Analytics is off until you agree. All tools work either way. {info}</p>
      <div>{actions}</div>
    </section>}
    <details className="privacy">
      <summary>Privacy &amp; analytics · {allowed ? 'on' : 'off'}</summary>
      <p>GitHub Pages receives hosting requests including link parameters. {info}</p>
      {!enabled ? 'Optional Umami analytics is inactive here.' : restricted ?
        'Your browser privacy signal keeps analytics off.' : !invite && actions}
    </details>
    <span role="status">{failed && 'Analytics off here. Could not save your choice. Clear site storage to remove any earlier permission.'}</span>
  </>
}
