import { geoGraticule, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo'
import { BarChart3, Globe2, MapPinned } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import topologyJson from 'world-atlas/countries-110m.json'
import {
  clampLatitudeRotation,
  destinationPoint,
  easeInOutCubic,
  interpolateRotation,
  OVERVIEW_ROTATION,
  rotationForPoint,
  type GlobeRotation,
  type LonLat,
} from '../lib/globeMath'
import { GLOBE_HUBS } from '../lib/globeHubs'
import type { FleetVessel } from '../types'

const topology = topologyJson as unknown as Topology<{
  countries: GeometryCollection
  land: GeometryCollection
}>
const COUNTRIES = feature(topology, topology.objects.countries)
const GRATICULE = geoGraticule().step([20, 20])()
const SPHERE = { type: 'Sphere' as const }

const VESSEL_COLORS: Record<string, string> = {
  'GANT NEREA': '#4aa3e0',
  'GANT YRIA': '#d4af37',
}

const PORT_LABEL_OFFSET: Record<string, { dx: number; dy: number; anchor: 'start' | 'end' }> = {
  Aveiro: { dx: -8, dy: 12, anchor: 'end' },
  Vigo: { dx: -8, dy: -8, anchor: 'end' },
  Liverpool: { dx: -8, dy: -4, anchor: 'end' },
  Antwerp: { dx: 8, dy: 12, anchor: 'start' },
  Bintulu: { dx: 10, dy: 14, anchor: 'start' },
}

const HUB_LABEL_OFFSET: Record<string, { dx: number; dy: number; anchor: 'start' | 'end' }> = {
  Rotterdam: { dx: 8, dy: -8, anchor: 'start' },
  Shanghai: { dx: 8, dy: 12, anchor: 'start' },
  Osaka: { dx: 8, dy: -8, anchor: 'start' },
  Singapore: { dx: -8, dy: 12, anchor: 'end' },
  Busan: { dx: -8, dy: -8, anchor: 'end' },
}

interface FleetGlobeProps {
  vessels: FleetVessel[]
  fleetFromFallback: boolean
  hubCount: number
  orderCount: number
  selectedHub: string | null
  onOpenHubChart: () => void
}

function vesselColor(name: string): string {
  return VESSEL_COLORS[name] ?? '#2dd4bf'
}

function routePoints(vessel: FleetVessel): LonLat[] {
  const points: LonLat[] = [[vessel.lng, vessel.lat]]
  const ports =
    vessel.upcomingPorts.length > 0
      ? vessel.upcomingPorts
      : [{ name: vessel.nextPort, lat: vessel.nextPortCoords[0], lng: vessel.nextPortCoords[1], eta: vessel.eta }]
  for (const port of ports) {
    points.push([port.lng, port.lat])
  }
  return points
}

function greatCircleLine(from: LonLat, to: LonLat): { type: 'LineString'; coordinates: LonLat[] } {
  const interpolate = geoInterpolate(from, to)
  const coordinates: LonLat[] = []
  for (let step = 0; step <= 48; step += 1) {
    coordinates.push(interpolate(step / 48) as LonLat)
  }
  return { type: 'LineString', coordinates }
}

export function FleetGlobe({
  vessels,
  fleetFromFallback,
  hubCount,
  orderCount,
  selectedHub,
  onOpenHubChart,
}: FleetGlobeProps) {
  const reactId = useId().replaceAll(':', '')
  const stageRef = useRef<HTMLDivElement | null>(null)
  const dragRef = useRef<{ x: number; y: number; rotation: GlobeRotation } | null>(null)
  const animationRef = useRef<number | null>(null)
  const rotationRef = useRef<GlobeRotation>(OVERVIEW_ROTATION)
  const [size, setSize] = useState({ width: 560, height: 420 })
  const [rotation, setRotation] = useState<GlobeRotation>(OVERVIEW_ROTATION)
  const [focus, setFocus] = useState('Overview')
  const [showHubs, setShowHubs] = useState(true)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    rotationRef.current = rotation
  }, [rotation])

  useEffect(() => {
    const node = stageRef.current
    if (!node) return
    const update = () => {
      const width = Math.max(280, Math.floor(node.clientWidth))
      const height = Math.max(320, Math.floor(Math.min(540, width * 0.92)))
      setSize({ width, height })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    return () => {
      if (animationRef.current !== null) cancelAnimationFrame(animationRef.current)
    }
  }, [])

  const radius = Math.min(size.width, size.height) * 0.43
  const projection = useMemo(
    () =>
      geoOrthographic()
        .scale(radius)
        .translate([size.width / 2, size.height / 2])
        .rotate(rotation)
        .clipAngle(90)
        .precision(0.4),
    [radius, rotation, size.height, size.width],
  )
  const path = useMemo(() => geoPath(projection), [projection])

  const animateTo = (target: GlobeRotation) => {
    if (animationRef.current !== null) cancelAnimationFrame(animationRef.current)
    const from = rotationRef.current
    const duration = 900
    let started: number | null = null
    const tick = (now: number) => {
      if (started === null) started = now
      const t = Math.min(1, (now - started) / duration)
      const next = interpolateRotation(from, target, easeInOutCubic(t))
      rotationRef.current = next
      setRotation(next)
      if (t < 1) {
        animationRef.current = requestAnimationFrame(tick)
      } else {
        animationRef.current = null
      }
    }
    animationRef.current = requestAnimationFrame(tick)
  }

  const focusVessel = (name: string) => {
    setFocus(name)
    if (name === 'Overview') {
      animateTo(OVERVIEW_ROTATION)
      return
    }
    const vessel = vessels.find((item) => item.name === name)
    if (vessel) animateTo(rotationForPoint(vessel.lng, vessel.lat))
  }

  const onPointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current)
      animationRef.current = null
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { x: event.clientX, y: event.clientY, rotation: rotationRef.current }
    setDragging(true)
  }

  const onPointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current
    if (!drag) return
    const sensitivity = 75 / Math.max(radius, 1)
    const next: GlobeRotation = [
      drag.rotation[0] + (event.clientX - drag.x) * sensitivity,
      clampLatitudeRotation(drag.rotation[1] - (event.clientY - drag.y) * sensitivity),
      0,
    ]
    rotationRef.current = next
    setRotation(next)
  }

  const endDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (dragRef.current) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    dragRef.current = null
    setDragging(false)
  }

  const focusedVessel = vessels.find((vessel) => vessel.name === focus) ?? null

  return (
    <article className="glass-card rise-in rounded-3xl p-4 md:p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-[var(--gold)]">
            <Globe2 size={16} />
            Fleet Globe · Υδρόγειος Σφαίρα
          </h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Drag to spin · click a vessel to centre the globe
            {fleetFromFallback ? ' · using onboard fallback positions' : ''}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHubs((current) => !current)}
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              showHubs
                ? 'border-[var(--gold)] bg-[color-mix(in_srgb,var(--gold)_12%,transparent)]'
                : 'border-[var(--line)] bg-[var(--bg-soft)]'
            }`}
          >
            <MapPinned size={14} />
            {showHubs ? 'Hide hubs' : 'Show hubs'}
          </button>
          <button
            type="button"
            onClick={onOpenHubChart}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg-soft)] px-3 py-1.5 text-xs font-semibold transition hover:border-[var(--gold)]"
          >
            <BarChart3 size={14} className="text-[var(--gold)]" />
            Weight & Orders by Hub
            <span className="rounded-full bg-[color-mix(in_srgb,var(--gold)_16%,transparent)] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[var(--gold)]">
              {hubCount} hubs · {orderCount} orders
              {selectedHub ? ` · ${selectedHub}` : ''}
            </span>
          </button>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {['Overview', ...vessels.map((vessel) => vessel.name)].map((name) => {
          const active = focus === name
          return (
            <button
              key={name}
              type="button"
              onClick={() => focusVessel(name)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-[var(--gold)] bg-[var(--gold)] text-[#102033]'
                  : 'border-[var(--line)] bg-[var(--bg-soft)] text-[var(--muted)] hover:text-[var(--text)]'
              }`}
            >
              {name}
            </button>
          )
        })}
      </div>

      <div
        ref={stageRef}
        className="globe-stage relative overflow-hidden rounded-2xl border border-[var(--line)]"
      >
        <svg
          width={size.width}
          height={size.height}
          viewBox={`0 0 ${size.width} ${size.height}`}
          className={`mx-auto block touch-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          role="img"
          aria-label="Interactive fleet globe"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <defs>
            <radialGradient id={`ocean-${reactId}`} cx="38%" cy="32%" r="70%">
              <stop offset="0%" stopColor="var(--globe-ocean-inner)" />
              <stop offset="100%" stopColor="var(--globe-ocean-outer)" />
            </radialGradient>
            <radialGradient id={`shade-${reactId}`} cx="32%" cy="28%" r="72%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.18)" />
              <stop offset="55%" stopColor="rgba(255,255,255,0)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.38)" />
            </radialGradient>
            <clipPath id={`clip-${reactId}`}>
              <circle cx={size.width / 2} cy={size.height / 2} r={radius} />
            </clipPath>
          </defs>

          <circle
            cx={size.width / 2}
            cy={size.height / 2}
            r={radius + 10}
            fill="color-mix(in srgb, var(--accent) 16%, transparent)"
          />
          <circle
            cx={size.width / 2}
            cy={size.height / 2}
            r={radius}
            fill={`url(#ocean-${reactId})`}
            stroke="color-mix(in srgb, var(--gold) 45%, transparent)"
            strokeWidth={1.4}
          />

          <g clipPath={`url(#clip-${reactId})`}>
            <path d={path(GRATICULE) ?? undefined} fill="none" stroke="var(--globe-graticule)" strokeWidth={0.6} />
            <path
              d={path(COUNTRIES) ?? undefined}
              fill="var(--globe-land)"
              stroke="var(--globe-land-stroke)"
              strokeWidth={0.45}
            />

            {vessels.map((vessel) => {
              const dimmed = focusedVessel !== null && focusedVessel.name !== vessel.name
              const points = routePoints(vessel)
              return points.slice(0, -1).map((from, index) => {
                const to = points[index + 1]
                return (
                  <path
                    key={`${vessel.name}-leg-${index}`}
                    d={path(greatCircleLine(from, to)) ?? undefined}
                    fill="none"
                    stroke={vesselColor(vessel.name)}
                    strokeWidth={dimmed ? 1.2 : 2.4}
                    strokeDasharray="6 5"
                    opacity={dimmed ? 0.22 : 1}
                  />
                )
              })
            })}
          </g>

          <circle
            cx={size.width / 2}
            cy={size.height / 2}
            r={radius}
            fill={`url(#shade-${reactId})`}
            pointerEvents="none"
          />

          {showHubs
            ? GLOBE_HUBS.map((hub) => {
                const projected = projection([hub.lng, hub.lat])
                if (!projected) return null
                const offset = HUB_LABEL_OFFSET[hub.name] ?? { dx: 8, dy: 3, anchor: 'start' as const }
                const showLabel = focusedVessel === null
                return (
                  <g key={hub.name} transform={`translate(${projected[0]} ${projected[1]})`}>
                    <rect x={-3.5} y={-3.5} width={7} height={7} rx={1.2} fill="var(--gold)" opacity={0.92} />
                    {showLabel ? (
                      <text
                        x={offset.dx}
                        y={offset.dy}
                        textAnchor={offset.anchor}
                        fill="var(--text)"
                        fontSize={10}
                        fontWeight={600}
                        style={{ paintOrder: 'stroke', stroke: 'var(--bg-elev)', strokeWidth: 3 }}
                      >
                        {hub.name}
                      </text>
                    ) : null}
                  </g>
                )
              })
            : null}

          {vessels.flatMap((vessel) =>
            vessel.upcomingPorts.map((port) => {
              const projected = projection([port.lng, port.lat])
              if (!projected) return null
              const dimmed = focusedVessel !== null && focusedVessel.name !== vessel.name
              const showLabel = focusedVessel?.name === vessel.name
              const shortName = port.name.split(',')[0]
              const offset = PORT_LABEL_OFFSET[shortName] ?? { dx: 8, dy: -6, anchor: 'start' as const }
              return (
                <g
                  key={`${vessel.name}-${port.name}`}
                  transform={`translate(${projected[0]} ${projected[1]})`}
                  opacity={dimmed ? 0.28 : 1}
                >
                  <circle r={3.4} fill="var(--bg-elev)" stroke={vesselColor(vessel.name)} strokeWidth={1.6} />
                  {showLabel ? (
                    <text
                      x={offset.dx}
                      y={offset.dy}
                      textAnchor={offset.anchor}
                      fill="var(--text)"
                      fontSize={10}
                      fontWeight={600}
                      style={{ paintOrder: 'stroke', stroke: 'var(--bg-elev)', strokeWidth: 3 }}
                    >
                      {shortName}
                    </text>
                  ) : null}
                </g>
              )
            }),
          )}

          {vessels.map((vessel) => {
            const projected = projection([vessel.lng, vessel.lat])
            if (!projected) return null
            const ahead = destinationPoint(vessel.lng, vessel.lat, vessel.courseDeg, 3.2)
            const aheadProjected = projection(ahead)
            const angle = aheadProjected
              ? (Math.atan2(aheadProjected[1] - projected[1], aheadProjected[0] - projected[0]) * 180) / Math.PI
              : vessel.courseDeg - 90
            const dimmed = focusedVessel !== null && focusedVessel.name !== vessel.name
            const color = vesselColor(vessel.name)
            const flip = projected[0] > size.width * 0.62
            const showName = !dimmed
            return (
              <g
                key={vessel.name}
                transform={`translate(${projected[0]} ${projected[1]})`}
                opacity={dimmed ? 0.35 : 1}
              >
                <circle className="vessel-pulse" r={11} fill={color} opacity={0.28} />
                <circle r={5.2} fill={color} stroke="#fff" strokeWidth={1.3} />
                <polygon
                  points="0,-13 4.2,-4 -4.2,-4"
                  fill={color}
                  stroke="#fff"
                  strokeWidth={0.6}
                  transform={`rotate(${angle + 90})`}
                />
                {showName ? (
                  <text
                    x={flip ? -10 : 10}
                    y={vessel.name === 'GANT YRIA' ? -12 : 16}
                    textAnchor={flip ? 'end' : 'start'}
                    fill="var(--text)"
                    fontSize={11}
                    fontWeight={700}
                    style={{ paintOrder: 'stroke', stroke: 'var(--bg-elev)', strokeWidth: 3.2 }}
                  >
                    {vessel.name}
                  </text>
                ) : null}
              </g>
            )
          })}

          <path d={path(SPHERE) ?? undefined} fill="none" stroke="color-mix(in srgb, var(--gold) 35%, transparent)" />
        </svg>
      </div>

      <div className="mt-3 grid items-stretch gap-3 md:grid-cols-2">
        {vessels.map((vessel) => {
          const active = focus === vessel.name
          return (
            <button
              key={vessel.name}
              type="button"
              onClick={() => focusVessel(vessel.name)}
              className={`h-full rounded-2xl border p-3 text-left transition ${
                active
                  ? 'border-[var(--gold)] bg-[color-mix(in_srgb,var(--gold)_10%,transparent)]'
                  : 'border-[var(--line)] bg-[var(--bg-soft)]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ background: vesselColor(vessel.name) }}
                    />
                    <h3 className="text-sm font-semibold">{vessel.name}</h3>
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--muted)]">
                    IMO {vessel.imo}
                    {vessel.mmsi ? ` · MMSI ${vessel.mmsi}` : ''}
                    {vessel.flag ? ` · ${vessel.flag}` : ''}
                  </p>
                </div>
                <span className="rounded-full bg-[color-mix(in_srgb,var(--ok)_16%,transparent)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--ok)]">
                  {vessel.status}
                </span>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">Position</dt>
                  <dd className="font-medium">{vessel.positionLabel}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">Course / Speed</dt>
                  <dd className="font-medium">
                    {vessel.courseDeg}° · {vessel.speedKn.toFixed(2)} kn
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">Next port</dt>
                  <dd className="font-medium">{vessel.nextPort}</dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">ETA</dt>
                  <dd className="font-medium">{vessel.eta}</dd>
                </div>
                {vessel.weather ? (
                  <>
                    <div className="col-span-2">
                      <dt className="text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">Weather</dt>
                      <dd className="font-medium">
                        Wave {vessel.weather.waveHeightM.toFixed(1)} m · Wind {vessel.weather.windKn.toFixed(1)} kn{' '}
                        {vessel.weather.windDir} · Air {vessel.weather.airTempC.toFixed(1)}°C · Sea{' '}
                        {vessel.weather.seaTempC.toFixed(1)}°C
                      </dd>
                    </div>
                  </>
                ) : null}
              </dl>
              <p className="mt-2 text-[11px] text-[var(--muted)]">
                {vessel.source} · {vessel.reportedAt}
                {vessel.distToGoNm !== null ? ` · ${vessel.distToGoNm} NM to go` : ''}
              </p>
            </button>
          )
        })}
      </div>
    </article>
  )
}
