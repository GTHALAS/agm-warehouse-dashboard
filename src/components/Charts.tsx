import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { hubsInOrders } from '../lib/hubs'
import { type FleetVessel, type WarehouseOrder } from '../types'
import { FleetGlobe } from './FleetGlobe'

const STATUS_COLORS: Record<string, string> = {
  'In Warehouse': '#2dd4bf',
  'Inbound to Warehouse': '#4aa3e0',
  'In Transit to Warehouse': '#38bdf8',
  'En Route': '#d4af37',
  'Ready EXW': '#c084fc',
  'Order Confirmed (EXW)': '#a78bfa',
  Dispatched: '#60a5fa',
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
  const hubCount = hubsInOrders(orders.map((order) => order.warehouse)).length

  return (
    <section className="grid items-stretch gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.9fr)]">
      <FleetGlobe
        vessels={fleet}
        fleetFromFallback={fleetFromFallback}
        hubCount={hubCount}
        orderCount={orders.length}
        selectedHub={selectedHub}
        onOpenHubChart={onOpenHubChart}
      />

      <article className="glass-card rise-in flex h-full min-w-0 flex-col rounded-2xl p-3 md:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--gold)]">
            Orders by Status
          </h2>
          <span className="text-xs text-[var(--muted)]">Click a segment to filter</span>
        </div>
        <div className="flex h-[220px] items-center justify-center xl:h-auto xl:min-h-[240px] xl:flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                dataKey="count"
                nameKey="status"
                innerRadius={62}
                outerRadius={90}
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
              className={`inline-flex min-h-10 max-w-full items-center gap-2 rounded-full border px-2.5 py-1 text-xs transition ${
                selectedStatus === entry.status
                  ? 'border-[var(--gold)]'
                  : 'border-[var(--line)]'
              }`}
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: STATUS_COLORS[entry.status] ?? '#94a3b8' }}
              />
              <span className="min-w-0 truncate">
                {entry.status} · {entry.count}
              </span>
            </button>
          ))}
        </div>
      </article>
    </section>
  )
}
