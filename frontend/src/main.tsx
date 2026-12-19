import {useState} from 'react'
import {createRoot} from 'react-dom/client'
import {regions, grid} from './geography'
import './style.css'

function App(){
  const [methods, showMethods] = useState(false)
  const [selected, select] = useState('')
  const [hover, highlight] = useState('')
  const [zoom, scale] = useState(1)
  const [x,y] = regions.find(r=>r.name===selected)?.center ?? [600,300]
  const width = 1200/zoom
  const height = 600/zoom
  function choose(name:string){
    select(name)
    highlight('')
    scale(1)
  }
  return <>
    <header>
      <strong><svg width="34" height="36" viewBox="0 0 34 36" aria-hidden="true">
        <path fill="currentColor" d="M1 32V4h7l18 19V4h7v28h-7L8 13v19zM14 4h8v8zM12 24l8 8h-8z"/>
      </svg>NEXUS</strong>
      <nav>{['Global explorer','Methodology'].map((label,i)=>
        <button key={label} aria-pressed={methods===!!i} onClick={()=>showMethods(!!i)}>{label}</button>)}</nav>
      <small>GEOGRAPHIC PREVIEW</small>
    </header>
    {methods ? <article>
      <small>RESEARCH NOTES / 01</small>
      <h1>Reading the map</h1>
      <p>Each shape represents a geographic area. Teal marks your selection. No trade observations are loaded. Unavailable values do not imply zero trade.</p>
      <h2>Coverage and boundaries</h2>
      <p>Natural Earth at 1:110 million, distributed by <a href="https://github.com/topojson/world-atlas">world-atlas</a> 2.0.2. The Equal Earth projection preserves relative area. Some small territories are omitted. Boundaries reflect the source and imply no position on disputed status.</p>
      <h2>Measuring concentration</h2>
      <p>For one economy, year and trade direction, square each partner’s fractional share and add the results. This Herfindahl–Hirschman index reaches 1 for a single partner. Four equal partners give 0.25. A missing amount or zero total leaves the index undefined.</p>
      <button onClick={()=>showMethods(false)}>← Back to explorer</button>
    </article> : <main>
      <section>
        <div><small>SUPPLY CHAIN NEXUS</small><h1>{selected || 'Global explorer'}</h1></div>
        <select aria-label="Find a country or territory" value={selected} onChange={e=>choose(e.target.value)}>
          <option value="">Find a country or territory</option>
          {regions.map(r=><option key={r.name}>{r.name}</option>)}
        </select>
      </section>
      <svg className="map" aria-label="World map" viewBox={[Math.max(0,Math.min(1200-width,x-width/2)),Math.max(0,Math.min(600-height,y-height/2)),width,height].join(' ')}>
        <path d={grid} fill="none" stroke="#234051" strokeWidth=".6"/>
        {regions.map(r=><path key={r.name} className={selected===r.name?'active':'land'} d={r.shape}
          onMouseEnter={()=>highlight(r.name)} onMouseLeave={()=>highlight('')} onClick={()=>choose(r.name)}/>)}
      </svg>
      <aside>
        <output>{hover || selected || 'Select an area to explore'}</output>
        <div><button aria-label="Zoom out" disabled={zoom===1} onClick={()=>scale(zoom/2)}>−</button>
        <button aria-label="Zoom in" disabled={zoom===16} onClick={()=>scale(zoom*2)}>+</button>
        <button onClick={()=>choose('')}>Reset view</button></div>
      </aside>
      <footer><span>Geography only · No economic data loaded</span><a href="atlas-license.txt">Natural Earth / world-atlas</a></footer>
    </main>}
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)
