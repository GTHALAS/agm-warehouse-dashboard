import { Search } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'

interface FilterBarProps {
  vessels: string[]
  vessel: string
  forwarders: string[]
  forwarder: string
  statuses: string[]
  status: string
  showClosed: boolean
  search: string
  onVesselChange: (vessel: string) => void
  onForwarderChange: (forwarder: string) => void
  onStatusChange: (status: string) => void
  onShowClosedChange: (show: boolean) => void
  onSearchChange: (search: string) => void
}

export function FilterBar({
  vessels,
  vessel,
  forwarders,
  forwarder,
  statuses,
  status,
  showClosed,
  search,
  onVesselChange,
  onForwarderChange,
  onStatusChange,
  onShowClosedChange,
  onSearchChange,
}: FilterBarProps) {
  const tabs = ['All', ...vessels]
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const [indicator, setIndicator] = useState({ left: 0, width: 0 })

  useLayoutEffect(() => {
    const node = tabRefs.current[vessel]
    if (!node) return
    setIndicator({ left: node.offsetLeft, width: node.offsetWidth })
  }, [vessel, vessels])

  return (
    <section className="glass-card rise-in rounded-3xl p-4 md:p-5">
      <div className="relative mb-4 inline-flex rounded-full border border-[var(--line)] bg-[var(--bg-soft)] p-1">
        <span
          className="absolute top-1 bottom-1 rounded-full bg-[var(--gold)] transition-all duration-300"
          style={{ left: indicator.left, width: indicator.width }}
        />
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            ref={(node) => {
              tabRefs.current[tab] = node
            }}
            onClick={() => onVesselChange(tab)}
            className={`relative z-10 rounded-full px-3 py-1.5 text-sm font-medium transition ${
              vessel === tab ? 'text-[#102033]' : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_1fr_auto_1.4fr]">
        <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Forwarder
          <select
            value={forwarder}
            onChange={(event) => onForwarderChange(event.target.value)}
            className="rounded-xl border border-[var(--line)] bg-[var(--bg-elev)] px-3 py-2 text-sm font-medium normal-case tracking-normal text-[var(--text)]"
          >
            <option value="All">All forwarders</option>
            {forwarders.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Status
          <select
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            className="rounded-xl border border-[var(--line)] bg-[var(--bg-elev)] px-3 py-2 text-sm font-medium normal-case tracking-normal text-[var(--text)]"
          >
            <option value="All">All statuses</option>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => onShowClosedChange(!showClosed)}
          className={`self-end rounded-xl border px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5 ${
            showClosed
              ? 'border-[var(--gold)] bg-[color-mix(in_srgb,var(--gold)_14%,transparent)]'
              : 'border-[var(--line)] bg-[var(--bg-soft)]'
          }`}
        >
          {showClosed ? 'Hide Closed / Cleanup K+N' : 'Show Closed / Cleanup K+N'}
        </button>

        <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Live search
          <span className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--muted)]"
            />
            <input
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="PO Ref, Supplier, Description, Warehouse, Mail ID, Notes"
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-elev)] py-2 pr-3 pl-9 text-sm font-medium normal-case tracking-normal text-[var(--text)] outline-none focus:border-[var(--gold)]"
            />
          </span>
        </label>
      </div>
    </section>
  )
}
