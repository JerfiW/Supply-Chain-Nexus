import { useState } from 'react'
import { useFile, release } from './data'

const sectors = {
  C20: 'Chemicals',
  C21: 'Pharmaceuticals',
  C24: 'Basic metals',
  C26: 'Computers, electronics and optics',
  C27: 'Electrical equipment',
  C29: 'Motor vehicles and trailers',
}
type Metadata = { files: Record<string, string>; retrieved: string }
type Matrix = Record<string, Record<string, Record<string, number>>>
const metadata = (x: unknown) => x as Metadata
const matrix = (x: unknown) => x as Matrix
const amount = (n: number | undefined) =>
  n == null ? 'Unavailable' : n.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 })
const options = Object.entries(sectors).map(([k, v]) => <option key={k} value={k}>{k} · {v}</option>)

export default function Industry({ areas, code }: { areas: Record<string, string>; code: string }) {
  const [origin, setOrigin] = useState(code === 'CHN' ? 'DEU' : 'CHN')
  const [source, setSource] = useState('C26')
  const [exporter, setExporter] = useState('C29')
  const [attempt, retry] = useState(0)
  const index = useFile('industry/index.json', metadata, attempt, release)
  const report = useFile(index.data ? 'industry/' + code + '.json' : '', matrix, attempt, index.data)
  const values = report.data?.[exporter]
  const chosen = values?.[origin]?.[source]
  const ranked = Object.entries(values ?? {}).map(([area, row]) => ({area, n:row[source]}))
    .filter(r => Number.isFinite(r.n)).sort((a,b) => b.n - a.n || a.area.localeCompare(b.area))
  const max = ranked[0]?.n ?? 0
  return <section className="card industryCard">
    <h2>Where did the value in {areas[code]}’s exports come from?</h2>
    <p>2024 · OECD TiVA 2026 estimates · Millions of current US dollars</p>
    <p>Follow value from an industry in one economy into another economy’s exports to the world.
      This can include several production stages. It does not show a direct purchase or a shipping route.</p>
    <div className="industryPick">
      <label>Origin economy
        <select aria-label="Origin economy" value={origin} onChange={e => setOrigin(e.target.value)}>
          {Object.keys(areas).filter(k => k !== code).sort((a,b) => areas[a].localeCompare(areas[b]))
            .map(k => <option key={k} value={k}>{areas[k]} · {k}</option>)}
        </select>
      </label>
      <label>Origin industry
        <select aria-label="Origin industry" value={source} onChange={e => setSource(e.target.value)}>{options}</select>
      </label>
      <label>Exporting industry
        <select aria-label="Exporting industry" value={exporter} onChange={e => setExporter(e.target.value)}>{options}</select>
      </label>
    </div>
    {index.error || report.error ? <div role="alert">Could not verify the industry estimates. <button className="action" onClick={()=>retry(attempt+1)}>Retry</button></div>
      : !values ? <p role="status">Loading industry estimates…</p>
      : <>
        <p className="industryResult" role="status">
          {areas[origin]} ({source}) → {areas[code]} ({exporter}) · <strong>{amount(chosen)}{chosen != null && ' million USD'}</strong>
        </p>
        <p>Of the value exported by {areas[code]}’s {exporter} industry in 2024, the highlighted figure
          originated in {areas[origin]}’s {source} industry.</p>
        <h3>Leading foreign origins · {source} into {exporter}</h3>
        <table>
          <thead><tr><th scope="col">Origin economy</th><th scope="col">USD millions</th></tr></thead>
          <tbody>{ranked.slice(0,5).map(({area,n})=><tr key={area}>
            <th scope="row">{areas[area]}{area===origin?' (selected)':''}
              {max>0 && n>0 && <span aria-hidden="true" className="barLine" style={{width:100*n/max+'%'}}/>}</th>
            <td>{amount(n)}</td>
          </tr>)}</tbody>
        </table>
        <p>Five highest estimates among 82 foreign economies. Bars compare positive values with the largest.
          OECD figures can round to zero or be negative. A negative accounting estimate does not mean goods moved backwards.</p>
      </>}
    <p>Six manufacturing industries (ISIC Rev. 4). Domestic and regional totals excluded.
      The same value can appear in several exports. Avoid adding across exporters.</p>
    <p>OECD (2026), <a href="https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html">TiVA, Origin of value added in gross exports</a>, OECD Data Explorer
      {index.data && ' · retrieved '+index.data.retrieved}. Nexus selection from
      {' '}<a href="data/industry/index.json">EXGRVA</a>, derived from
      {' '}<a href="https://oe.cd/icio">OECD input-output tables</a>. Retain OECD credit in all sublicences.</p>
  </section>
}
