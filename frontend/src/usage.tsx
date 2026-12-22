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
const stats = tracker(
  (body) =>
    fetch('https://gateway.umami.is/api/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
      keepalive: true,
    }),
  id,
)
export const feature = stats.feature

export function Privacy({ view }: { view: string }) {
  const enabled = import.meta.env.PROD && eligible(id, location.origin, navigator.webdriver)
  const [allowed, set] = useState(false)
  useEffect(() => {
    if (allowed && enabled) stats.visit(view)
  }, [allowed, enabled, view])
  return (
    <details className="privacy">
      <summary>Privacy &amp; analytics · {allowed ? 'on' : 'off'}</summary>
      <p>
        GitHub Pages serves this public site and receives ordinary web requests, including link
        parameters.{' '}
        {enabled
          ? 'Optional Umami Cloud statistics help the maintainer understand visits and feature use.'
          : 'Optional Umami analytics is inactive here.'}
      </p>
      <p>
        Only after you allow it, Nexus sends section names and openings of the recovery table. No
        search terms, selections, report contents or referral URLs are sent to Umami. It processes
        network addresses and browser headers to estimate visitors, countries and sessions. Activity
        may be linked within sessions. No tracking cookies. Hobby retention is six months. Your
        choice lasts until reload. Stop at any time to prevent further events.{' '}
        <a href="https://github.com/JerfiW/Supply-Chain-Nexus/blob/main/docs/PRIVACY.md">
          Privacy details
        </a>
      </p>
      {enabled &&
        (allowed ? (
          <button
            onClick={() => {
              stats.stop()
              set(false)
            }}
          >
            Stop analytics
          </button>
        ) : (
          <>
            <button onClick={() => set(true)}>Allow analytics</button>
            <button
              onClick={(e) => {
                e.currentTarget.closest('details')!.open = false
              }}
            >
              Keep off
            </button>
          </>
        ))}
    </details>
  )
}
