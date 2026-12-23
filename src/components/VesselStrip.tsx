import { formatFleetEta } from '../lib/format'
import type { FleetVessel, VesselItinerary } from '../types'

interface VesselStripProps {
  vessels: VesselItinerary[]
  fleet: FleetVessel[]
  selected: string
  onSelect: (vessel: string) => void
}

function itineraryStops(vessel: VesselItinerary, fleetVessel: FleetVessel | undefined): string[] {
  if (!fleetVessel) {
    return vessel.route.split('→').map((stop) => stop.trim())
  }

  const ports = fleetVessel.upcomingPorts.length > 0
    ? fleetVessel.upcomingPorts
    : [{ name: fleetVessel.nextPort, eta: fleetVessel.eta, lat: 0, lng: 0 }]

  const stops = ports.map((port, index) => {
    const name = port.name.split(',')[0]
    const eta = index === 0 ? formatFleetEta(fleetVessel.eta, true) : formatFleetEta(port.eta)
    return `${name} · ${eta}`
  })

  if (vessel.name === 'GANT YRIA') {
    return ['Sailed Yangpu 21/12', ...stops]
  }
  return stops
}

export function VesselStrip({ vessels, fleet, selected, onSelect }: VesselStripProps) {
  return (
    <section className="glass-card rise-in min-w-0 rounded-2xl p-3 md:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--gold)]">
          Vessel Itinerary
        </h2>
        <span className="text-xs text-[var(--muted)]">Select a vessel to filter orders</span>
      </div>
      <div className="grid items-stretch gap-3 lg:grid-cols-3">
        {vessels.map((vessel) => {
          const active = selected === vessel.name
          const fleetVessel = fleet.find((item) => item.name === vessel.name)
          const stops = itineraryStops(vessel, fleetVessel)
          return (
            <button
              key={vessel.name}
              type="button"
              onClick={() => onSelect(active ? 'All' : vessel.name)}
              className={`flex h-full min-h-10 min-w-0 flex-col rounded-xl border p-3 text-left transition hover:-translate-y-0.5 ${
                active
                  ? 'border-[var(--gold)] bg-[color-mix(in_srgb,var(--gold)_10%,transparent)]'
                  : 'border-[var(--line)] bg-[var(--bg-soft)]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="truncate text-base font-semibold md:text-lg">{vessel.name}</h3>
                <span className="shrink-0 text-xs text-[var(--muted)]">
                  {vessel.imo ? `IMO ${vessel.imo}` : 'IMO pending'}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {stops.map((stop) => (
                  <span
                    key={`${vessel.name}-${stop}`}
                    className="max-w-full break-words rounded-full border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 py-1 text-xs leading-4 text-[var(--text)]"
                  >
                    {stop}
                  </span>
                ))}
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
