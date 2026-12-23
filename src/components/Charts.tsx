import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { HUBS, type FleetVessel, type WarehouseOrder } from '../types'
import { FleetGlobe } from './FleetGlobe'

const STATUS_COLORS: Record<string, string> = {
  'In Warehouse': '#2dd4bf',
  'Inbound to Warehouse': '#4aa3e0',
  'En Route': '#d4af37',
  'Ready EXW': '#c084fc',
  'Closed / Cleanup K+N': '#94a3b8',
}

interface ChartsProps {
  orders: WarehouseOrder[]
  fleet: FleetVessel[]
  fleetFromFallback: boolean
  selectedHub: string | null
  selectedStatus: string
  onStatusClick: (status: string) => void
  onOpenHubChart: () => void
}

export function Charts({
  orders,
  fleet,
  fleetFromFallback,
  selectedHub,
  selectedStatus,
  onStatusClick,
  onOpenHubChart,
}: ChartsProps) {
  const statusMap = new Map<string, number>()
  for (const order of orders) {
    statusMap.set(order.status, (statusMap.get(order.status) ?? 0) + 1)
  }
  const statusData = [...statusMap.entries()].map(([status, count]) => ({ status, count }))

  return (
    <section className="grid items-start gap-4 xl:grid-cols-[1.45fr_1fr]">
      <FleetGlobe
        vessels={fleet}
        fleetFromFallback={fleetFromFallback}
        hubCount={HUBS.length}
        orderCount={orders.length}
        selectedHub={selectedHub}
        onOpenHubChart={onOpenHubChart}
      />

      <article className="glass-card rise-in rounded-3xl p-4 md:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--gold)]">
            Orders by Status
          </h2>
          <span className="text-xs text-[var(--muted)]">Click a segment to filter</span>
        </div>
        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                dataKey="count"
                nameKey="status"
                innerRadius={68}
                outerRadius={98}
                paddingAngle={3}
                onClick={(entry) => {
                  const status = (entry as { status?: string }).status
                  if (status) onStatusClick(status)
                }}
              >
                {statusData.map((entry) => (
                  <Cell
                    key={entry.status}
                    cursor="pointer"
                    fill={STATUS_COLORS[entry.status] ?? '#94a3b8'}
                    stroke={selectedStatus === entry.status ? '#d4af37' : 'transparent'}
                    strokeWidth={selectedStatus === entry.status ? 3 : 0}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-elev)',
                  border: '1px solid var(--line)',
                  borderRadius: 12,
                  color: 'var(--text)',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {statusData.map((entry) => (
            <button
              key={entry.status}
              type="button"
              onClick={() => onStatusClick(entry.status)}
              className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs transition ${
                selectedStatus === entry.status
                  ? 'border-[var(--gold)]'
                  : 'border-[var(--line)]'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: STATUS_COLORS[entry.status] ?? '#94a3b8' }}
              />
              {entry.status} · {entry.count}
            </button>
          ))}
        </div>
      </article>
    </section>
  )
}
