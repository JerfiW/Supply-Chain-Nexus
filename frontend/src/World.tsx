import { lazy, memo, useId, Suspense, useEffect, useRef, useState } from 'react'
import { grid, regions, type Arc, type Entry } from './geography'

function UnavailableGlobe({ fail }: { fail: () => void }) {
  useEffect(fail, [fail])
  return <></>
}

const Globe = lazy<typeof import('./Globe').default>(() =>
  import('./Globe').catch(() => ({ default: UnavailableGlobe })),
)
export type Layer = {
  selected?: Entry
  colors: Record<string, string>
  arcs: Arc[]
  choose: (name: string) => void
  hover: (name: string, x?: number, y?: number) => void
}
type Props = Omit<Layer, 'hover'> & {
  hints: Record<string, string>
  caption: string
  reset: () => void
  resetId: number
}
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))

const Flat = memo(function Flat({
  selected,
  colors,
  arcs,
  choose,
  hover,
  reset,
}: Layer & { reset: () => void }) {
  const arrow = useId()
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState<number[] | null>(null)
  const drag = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false })
  const [cx, cy] = pan ?? selected?.region?.center ?? [600, 300]
  const w = 1200 / zoom,
    h = 600 / zoom
  const x = clamp(cx - w / 2, 0, 1200 - w),
    y = clamp(cy - h / 2, 0, 600 - h)
  const ordered = selected?.region
    ? [...regions.filter((r) => r !== selected.region), selected.region]
    : regions
  function move(dx: number, dy: number) {
    setPan([clamp(x + w / 2 + dx, w / 2, 1200 - w / 2), clamp(y + h / 2 + dy, h / 2, 600 - h / 2)])
  }
  return (
    <>
      <svg
        className={'atlas ' + (zoom > 1 ? 'draggable' : '')}
        role="img"
        aria-label="World map"
        tabIndex={zoom > 1 ? 0 : undefined}
        onKeyDown={(e) => {
          if (zoom === 1 || !e.key.startsWith('Arrow')) return
          e.preventDefault()
          move(
            e.key === 'ArrowLeft' ? -w / 5 : e.key === 'ArrowRight' ? w / 5 : 0,
            e.key === 'ArrowUp' ? -h / 5 : e.key === 'ArrowDown' ? h / 5 : 0,
          )
        }}
        viewBox={[x, y, w, h].join(' ')}
        preserveAspectRatio="xMidYMid meet"
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY, active: false }
        }}
        onPointerMove={(e) => {
          if (zoom === 1 || !e.buttons) return
          const d = drag.current
          if (!d.active && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return
          e.currentTarget.setPointerCapture(e.pointerId)
          const ratio = e.currentTarget.getScreenCTM()?.a ?? 1
          move((d.x - e.clientX) / ratio, (d.y - e.clientY) / ratio)
          drag.current = { x: e.clientX, y: e.clientY, active: true }
          hover('')
        }}
        onPointerLeave={() => hover('')}
      >
        <defs>
          <marker
            id={arrow}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            orient="auto"
            markerUnits="userSpaceOnUse"
            markerWidth={9 / zoom}
            markerHeight={9 / zoom}
          >
            <path d="M0 0L10 5L0 10Z" fill="#ffd283" />
          </marker>
        </defs>
        <path d={grid} fill="none" stroke="#20384a" strokeWidth=".7" vectorEffect="non-scaling-stroke" />
        {ordered.map((r) => (
          <path
            key={r.name}
            data-name={r.name}
            className={r === selected?.region ? 'land active' : 'land'}
            d={r.shape}
            fill={colors[r.name]}
            onClick={() => {
              if (drag.current.active) return
              hover('')
              if (zoom > 1) setPan([x + w / 2, y + h / 2])
              choose(r.name)
            }}
            onPointerMove={(e) => {
              if (e.pointerType === 'mouse' && !e.buttons) hover(r.name, e.clientX, e.clientY)
            }}
            onPointerLeave={() => hover('')}
          />
        ))}
        <g pointerEvents="none">
          {arcs.map((arc, i) => (
            <g key={i}>
              <path
                d={arc.shape}
                stroke="#142331"
                strokeWidth={arc.width + 1.8}
                opacity=".7"
                fill="none"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={arc.shape}
                stroke="#ffd283"
                strokeWidth={arc.width}
                markerEnd={'url(#' + arrow + ')'}
                fill="none"
                vectorEffect="non-scaling-stroke"
              />
              {[arc.start, arc.end].map((r, j) => (
                <circle
                  key={j}
                  cx={r.center[0]}
                  cy={r.center[1]}
                  r={3 / zoom}
                  stroke="#142331"
                  strokeWidth={1 / zoom}
                  fill="#ffd283"
                />
              ))}
            </g>
          ))}
          {selected?.region && (
            <g transform={'translate(' + selected.region.center.join(' ') + ') scale(' + 1 / zoom + ')'}>
              <circle r="11" fill="#fff" fillOpacity=".18" stroke="#fff" />
              <circle r="4.5" fill="#fff" stroke="#0c2333" strokeWidth="2" />
            </g>
          )}
        </g>
      </svg>
      <div className="zoom">
        <button
          title="Zoom in"
          aria-label="Zoom in"
          disabled={zoom === 16}
          onClick={() => setZoom(zoom * 2)}
        >
          +
        </button>
        <button
          title="Zoom out"
          aria-label="Zoom out"
          disabled={zoom === 1}
          onClick={() => {
            if (zoom === 2) setPan(null)
            setZoom(zoom / 2)
          }}
        >
          −
        </button>
        <button title="Reset view" aria-label="Reset view" onClick={reset}>
          ⟲
        </button>
      </div>
    </>
  )
})

export function World(props: Props) {
  const [globe, setGlobe] = useState(false)
  const [failed, setFailed] = useState(false)
  const [tip, setTip] = useState({ name: '', x: 0, y: 0 })
  const hover = useRef((name: string, x = 0, y = 0) => setTip({ name, x, y })).current
  const shared = {
    selected: props.selected,
    colors: props.colors,
    arcs: props.arcs,
    choose: props.choose,
    hover,
  }
  return (
    <div className="world" onPointerLeave={() => hover('')}>
      <div className="projection">
        <button aria-pressed={!globe} onClick={() => setGlobe(false)}>
          Flat
        </button>
        <button
          aria-pressed={globe}
          onClick={() => {
            setFailed(false)
            setGlobe(true)
          }}
        >
          Globe
        </button>
      </div>
      {failed && (
        <span className="fallback" role="status">
          Globe unavailable · Using flat map
        </span>
      )}
      {globe ? (
        <Suspense fallback={<p role="status">Loading globe…</p>}>
          <Globe
            {...shared}
            key={props.resetId}
            fail={() => {
              setFailed(true)
              setGlobe(false)
            }}
          />
          <button className="globeReset" onClick={props.reset}>
            Reset view
          </button>
        </Suspense>
      ) : (
        <Flat key={props.resetId} reset={props.reset} {...shared} />
      )}
      {tip.name && (
        <div
          className="tip"
          role="tooltip"
          style={{
            left: clamp(tip.x + 16, 8, window.innerWidth - 255),
            top: clamp(tip.y + 16, 8, window.innerHeight - 158),
          }}
        >
          <b>{tip.name}</b>
          <strong>{props.hints[tip.name]}</strong>
          {props.caption}
        </div>
      )}
    </div>
  )
}
