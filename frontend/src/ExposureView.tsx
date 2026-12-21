import { download } from './profile'
import { exportRows, sectors, unusual, type Contribution, type Amount, type Lens, type Summary } from './exposure'
import './exposure.css'

function money(n: Amount) {
  return n === null ? 'Unavailable' : n.toLocaleString('en-US', { minimumFractionDigits: 3, maximumFractionDigits: 3 })
}
function percent(n: Amount) {
  if (n === null) return 'Unavailable'
  if (n !== 0 && Math.abs(n) < 0.001) return n < 0 ? '> −0.001% (negative)' : '< 0.001%'
  return n.toFixed(3) + '%'
}

function Breakdown({ rows, label, selected, choose, title }: {
  rows: Contribution[]
  label: (r: Contribution) => string
  selected: (r: Contribution) => boolean
  choose: (r: Contribution) => void
  title: string
}) {
  const max = rows[0]?.value ?? 0
  return <table aria-label={title}>
    <thead><tr><th scope="col">{title}</th><th scope="col">USD millions</th><th scope="col">% of exports</th></tr></thead>
    <tbody>{rows.map(r => (
      <tr key={r.area + r.activity} className={unusual(r.value,r.share) ? 'inspectValue' : ''}>
        <th scope="row">
          <button aria-pressed={selected(r)} onClick={() => choose(r)}>{label(r)}</button>
          {max > 0 && r.value !== null && r.value > 0 &&
            <span className="exposureBar" aria-hidden="true" style={{width:100*r.value/max+'%'}}/>}
        </th>
        <td>{money(r.value)}</td><td>{percent(r.share)}</td>
      </tr>
    ))}</tbody>
  </table>
}

export default function Exposure({ summary: s, code, lens, names, update }: {
  summary: Summary
  code: string
  lens: Lens
  names: Record<string,string>
  update: (l: Lens) => void
}) {
  const { exporter, origin, source, limit, industryOnly } = lens
  const rows = (industryOnly ? s.specific : s.all).slice(0,limit)
  const flag = unusual(s.foreign,s.published) ||
    [s.selected, ...s.parts, ...rows].some(r=>unusual(r.value,r.share))
  return <div className="exposure">
    <div className="exposureStats" role="status">
      <div>Gross exports · {exporter}<strong>{money(s.gross)}</strong>million USD</div>
      <div>All foreign value added<strong>{money(s.foreign)}</strong>million USD</div>
      <div>Foreign share of exports<strong>{percent(s.published)}</strong>OECD estimate</div>
    </div>
    <p>Each percentage uses all {exporter} exports from {names[code]} to the world, including domestic
      value. The foreign total covers more origins than the tables. Values can be revised or round to zero.</p>
    {(s.gross === null || s.gross <= 0) && <p className="caution">Shares unavailable. Gross exports must be positive at published precision.</p>}
    {flag && <p className="caution">Inspect with care. Negative estimates or shares above 100% are retained.
      Negative values do not indicate trade in reverse.</p>}
    <div className="exposureGrid">
      <section>
        <h3>Compare foreign economies</h3>
        <div className="exposureControls">
          <label>Rank origins by
            <select value={industryOnly ? 'industry' : 'total'} onChange={e=>update({...lens, industryOnly:e.target.value==='industry'})}>
              <option value="total">All origin industries</option>
              <option value="industry">{source} only</option>
            </select>
          </label>
          <label>Show
            <select aria-label="Show origins" value={limit} onChange={e=>update({...lens,limit:+e.target.value})}>
              <option value={5}>Top 5</option><option value={10}>Top 10</option><option value={82}>All 82</option>
            </select>
          </label>
        </div>
        <p>Select an economy to inspect its industries. Domestic and regional origins are excluded.</p>
        <Breakdown rows={rows} label={r=>names[r.area]} title="Origin economy"
          selected={r=>r.area===origin} choose={r=>update({...lens,origin:r.area})}/>
      </section>
      <section>
        <h3>Inside {names[origin]}</h3>
        <p className="originSummary" role="status">All industries in {names[origin]} contributed
          {' '}<strong>{money(s.selected.value)}</strong> million USD · {percent(s.selected.share)} of exports.
          {' '}{source} accounted for <strong>{money(s.cell.value)}</strong> million USD · {percent(s.cell.share)} of exports.</p>
        <p>These six industries are part of the all-industry figure. Select one to compare it across economies.</p>
        <Breakdown rows={s.parts} label={r=>r.activity+' · '+sectors[r.activity]} title="Origin industry"
          selected={r=>r.activity===source} choose={r=>update({...lens,source:r.activity,industryOnly:true})}/>
      </section>
    </div>
    <p>Bars compare positive values with the highest amount in each table. Unavailable means no usable estimate.
      Totals and detail overlap. Do not add them.</p>
    <button className="action" onClick={()=>download('foreign-exposure-'+code+'-'+exporter+'-2024',
      exportRows(s,code,lens,names,rows))}>Download exposure CSV ↓</button>
    <details>
      <summary>Sources, definitions and coverage</summary>
      <p>OECD (2026), <a href="https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html">Trade in Value Added</a>,
        OECD Data Explorer. <a href="data/tiva/index.json">Principal indicators and all-industry origins</a> retrieved 20 December 2026,
        <a href="data/industry/index.json"> industry origins</a> retrieved 21 December 2026. Retain OECD credit in all subsequent sublicences.
        <a href="https://www.oecd.org/en/about/terms-conditions.html"> OECD terms</a>.</p>
      <p>Annual 2024 estimates, current USD millions. OECD reports foreign content (EXGR_FVA) and its percentage of
        gross exports (EXGR). Nexus divides each EXGRVA origin by EXGR and multiplies by 100.
        The same value can recur in multiple exporters. The six detailed activities use ISIC Rev. 4.
        Figures include indirect contributions and cannot separate out indirect stages alone.</p>
    </details>
  </div>
}
