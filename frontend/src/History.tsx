import { useState } from 'react'
import { useSeries } from './data'
import { type Manifest, type Value } from './economics'
import {
  display,
  download,
  fields,
  indicators,
  isHhi,
  observation,
  source,
  unit,
  type Field,
} from './profile'

type Line = { label: string; values: Value[] }
export function Chart({
  years,
  lines,
  print,
  selected,
}: {
  years: number[]
  lines: Line[]
  print: (v: Value) => string
  selected: number
}) {
  const [hover, inspect] = useState<number>()
  const index =
    hover !== undefined && hover < years.length ? hover : Math.max(0, years.indexOf(selected))
  const values = lines.flatMap((line) => line.values).filter((v): v is number => v !== null)
  if (!values.length) return <p>No observations in this range.</p>
  const hi = Math.max(...values),
    lo = Math.min(...values)
  const x = (i: number) => (years.length === 1 ? 50 : (100 * i) / (years.length - 1))
  const y = (v: number) => (hi === lo ? 50 : (100 * (hi - v)) / (hi - lo))
  return (
    <div className="chart">
      <div className="readout" aria-live="polite">
        <b>{years[index]}</b>
        {lines.map(({ label, values }, j) => (
          <span className={'series' + j} key={label}>
            {label} <b>{print(values[index])}</b>
          </span>
        ))}
      </div>
      {years.length > 1 && (
        <div className="inspectHint">Tap the chart or use the arrow keys to inspect a year.</div>
      )}
      <div className="plot">
        <div className="ticks">
          {hi === lo ? (
            <span>{print(hi)}</span>
          ) : (
            <>
              <span>{print(hi)}</span>
              <span>{print((hi + lo) / 2)}</span>
              <span>{print(lo)}</span>
            </>
          )}
        </div>
        <div
          className="canvas"
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect()
            inspect(
              Math.round(
                Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * (years.length - 1),
              ),
            )
          }}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {[0, 50, 100].map((t) => (
              <line key={t} x2="100" y1={t} y2={t} stroke="var(--edge)" />
            ))}
            {lo < 0 && hi > 0 && <line x2="100" y1={y(0)} y2={y(0)} stroke="var(--mute)" />}
            <line x1={x(index)} x2={x(index)} y2="100" stroke="#7894a9" />
            {lines.map(({ label, values }, j) => (
              <path
                className={'series' + j}
                key={label}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeDasharray={j ? '6 4' : undefined}
                d={values
                  .map((v, i) =>
                    v === null ? '' : (values[i - 1] == null ? 'M' : 'L') + x(i) + ' ' + y(v),
                  )
                  .join(' ')}
              />
            ))}
          </svg>
          {lines.map(({ values }, j) =>
            values.map((v, i) =>
              v === null ? null : (
                <i
                  key={j + '-' + i}
                  className={'series' + j + (i === index ? ' inspected' : '')}
                  style={{ left: x(i) + '%', top: y(v) + '%' }}
                />
              ),
            ),
          )}
          {years.length > 1 && (
            <input
              aria-label="Inspect year"
              aria-valuetext={String(years[index])}
              type="range"
              min={0}
              max={years.length - 1}
              value={index}
              onChange={(e) => inspect(+e.target.value)}
            />
          )}
          <div className="between">
            <span>{years[0]}</span>
            {years.length > 1 && <span>{years.at(-1)}</span>}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function History({
  meta,
  year,
  codes,
  names,
  field,
  choose,
  length,
  resize,
}: {
  meta: Manifest
  year: number
  codes: string[]
  names: Record<string, string>
  field: Field
  choose: (field: Field) => void
  length: number
  resize: (length: number) => void
}) {
  const [attempt, retry] = useState(0)
  const baci = isHhi(field)
  const first = baci ? 2022 : Math.max(1960, year - length + 1)
  const last = baci ? 2024 : year
  const { data, error } = useSeries(meta, first, last, baci ? 'hhi' : 'wdi', attempt)
  const years = data?.map((row) => row.year) ?? []
  const lines = codes.map((code) => ({
    label: names[code],
    values: data?.map((p) => observation(p, code, field)) ?? [],
  }))
  return (
    <section className="card history">
      <h2>Historical trends</h2>
      <div className="controlRow">
        <select
          aria-label="Trend indicator"
          value={field}
          onChange={(e) => choose(e.target.value as Field)}
        >
          {fields.map((f) => (
            <option key={f} value={f} disabled={isHhi(f) && !meta.baci.years[year]}>
              {indicators[f]}
              {isHhi(f) ? ' · 2022–24' : ''}
            </option>
          ))}
        </select>
        {!baci && (
          <select
            aria-label="Years ending in observation year"
            value={length}
            onChange={(e) => resize(+e.target.value)}
          >
            {[5, 10, 20, 66].map((n) => (
              <option value={n} key={n}>
                {n === 66 ? 'Since 1960' : n + ' years'}
              </option>
            ))}
          </select>
        )}
      </div>
      <p>
        {baci ? 'CEPII BACI · 2022–2024 · 2024 provisional' : 'World Bank WDI · ' + first + '–' + last} ·{' '}
        {unit(field)}
      </p>
      {error ? (
        <div role="alert">
          Could not load history. <button onClick={() => retry(attempt + 1)}>Retry history</button>
        </div>
      ) : !data ? (
        <p role="status">Loading history…</p>
      ) : (
        <>
          <Chart
            key={field + first + last + year + codes.join('-')}
            years={years}
            lines={lines}
            selected={year}
            print={(v) => display(v, field)}
          />
          <p>
            Move across the chart or use arrow keys to inspect a year. Gaps indicate unavailable
            observations.
          </p>
          <details>
            <summary>Annual values & CSV</summary>
            <table>
              <thead>
                <tr>
                  <th>Year</th>
                  {codes.map((c) => (
                    <th key={c}>{names[c]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {years.map((yr, i) => (
                  <tr key={yr}>
                    <th>
                      {yr}
                      {baci && yr === 2024 ? ' provisional' : ''}
                    </th>
                    {lines.map((line) => (
                      <td key={line.label}>{display(line.values[i], field, true)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <button
              className="action"
              onClick={() =>
                download(codes.join('-') + '-' + field, [
                  [
                    'Year',
                    'Code',
                    'Economy',
                    'Indicator',
                    'Unit',
                    'Value (blank = unavailable)',
                    'Source',
                  ],
                  ...years.flatMap((y, i) =>
                    codes.map((code, j) => [
                      y,
                      code,
                      names[code],
                      indicators[field],
                      unit(field),
                      lines[j].values[i],
                      source(field, y),
                    ]),
                  ),
                ])
              }
            >
              Download trend CSV
            </button>
          </details>
        </>
      )}
    </section>
  )
}
