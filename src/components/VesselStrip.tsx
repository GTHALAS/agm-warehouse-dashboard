import type { VesselItinerary } from '../types'

interface VesselStripProps {
  vessels: VesselItinerary[]
  selected: string
  onSelect: (vessel: string) => void
}

export function VesselStrip({ vessels, selected, onSelect }: VesselStripProps) {
  return (
    <section className="glass-card rise-in rounded-3xl p-4 md:p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--gold)]">
          Vessel Itinerary
        </h2>
        <span className="text-xs text-[var(--muted)]">Select a vessel to filter orders</span>
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        {vessels.map((vessel) => {
          const active = selected === vessel.name
          const stops = vessel.route.split('→').map((stop) => stop.trim())
          return (
            <button
              key={vessel.name}
              type="button"
              onClick={() => onSelect(active ? 'All' : vessel.name)}
              className={`rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 ${
                active
                  ? 'border-[var(--gold)] bg-[color-mix(in_srgb,var(--gold)_10%,transparent)]'
                  : 'border-[var(--line)] bg-[var(--bg-soft)]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-lg font-semibold">{vessel.name}</h3>
                <span className="text-xs text-[var(--muted)]">
                  {vessel.imo ? `IMO ${vessel.imo}` : 'IMO pending'}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {stops.map((stop) => (
                  <span
                    key={`${vessel.name}-${stop}`}
                    className="rounded-full border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 py-1 text-xs text-[var(--text)]"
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
