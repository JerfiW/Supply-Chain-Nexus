import { useMemo, useState } from 'react'
import type { Entry } from './geography'

const tidy = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
export function Search({ entries, choose }: { entries: Entry[]; choose: (name: string) => void }) {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const options = useMemo(() => entries.map(e => <option key={e.name}>{e.name}</option>), [entries])
  const q = tidy(query)
  const matches = q
    ? entries
        .filter((e) => tidy([e.name, e.code, e.ref?.name].join(' ')).includes(q))
        .sort((a, b) => Number(b.code?.toLowerCase() === q) - Number(a.code?.toLowerCase() === q))
        .slice(0, 8)
    : []
  function pick(name: string) {
    choose(name)
    setQuery('')
    setIndex(0)
  }
  return (
    <div
      className="search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setQuery('')
          setIndex(0)
        }
      }}
    >
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        stroke="currentColor"
        fill="none"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="7" />
        <path d="m15 15 6 6" />
      </svg>
      <input
        type="search"
        placeholder="Search economies…"
        name="economy"
        spellCheck={false}
        aria-label="Search economies"
        value={query}
        autoComplete="off"
        aria-describedby="searchHint"
        onChange={(e) => {
          setQuery(e.target.value)
          setIndex(0)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setQuery('')
          if (e.key === 'Enter' && matches[index]) pick(matches[index].name)
          if (matches.length && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
            e.preventDefault()
            setIndex((index + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length)
          }
        }}
      />
      <span id="searchHint" className="sr" aria-live="polite">
        {q
          ? (matches[index]?.name ?? 'No matches')
          : 'Search by name or three-letter code. Use arrow keys and Enter.'}
      </span>
      <select
        aria-label="Find a country or territory"
        value=""
        onChange={(e) => {
          if (e.target.value) pick(e.target.value)
        }}
      >
        <option value="">All economies</option>
        {options}
      </select>
      {q && (
        <div className="matches">
          {!matches.length
            ? 'No matches'
            : matches.map((e, i) => (
                <button
                  key={e.name}
                  className={index === i ? 'highlight' : ''}
                  onClick={() => pick(e.name)}
                >
                  {e.name}
                  <span>{e.code}</span>
                </button>
              ))}
        </div>
      )}
    </div>
  )
}
