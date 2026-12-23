import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { HUBS, type HubName, type WarehouseOrder } from '../types'
import { numericOrZero } from '../lib/format'
import { hubForWarehouse } from '../lib/hubs'

const STATUS_COLORS: Record<string, string> = {
  'In Warehouse': '#2dd4bf',
  'Inbound to Warehouse': '#4aa3e0',
  'En Route': '#d4af37',
  'Ready EXW': '#c084fc',
  'Closed / Cleanup K+N': '#94a3b8',
}

interface ChartsProps {
  orders: WarehouseOrder[]
  selectedHub: string | null
  selectedStatus: string
  onHubClick: (hub: HubName) => void
  onStatusClick: (status: string) => void
}

export function Charts({
  orders,
  selectedHub,
  selectedStatus,
  onHubClick,
  onStatusClick,
}: ChartsProps) {
  const hubData = HUBS.map((hub) => {
    const hubOrders = orders.filter((order) => hubForWarehouse(order.warehouse) === hub)
    return {
      hub,
      orders: hubOrders.length,
      weight: Number(hubOrders.reduce((sum, order) => sum + numericOrZero(order.weight_kg), 0).toFixed(2)),
    }
  })

  const statusMap = new Map<string, number>()
  for (const order of orders) {
    statusMap.set(order.status, (statusMap.get(order.status) ?? 0) + 1)
  }
  const statusData = [...statusMap.entries()].map(([status, count]) => ({ status, count }))

  return (
    <section className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
      <article className="glass-card rise-in rounded-3xl p-4 md:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--gold)]">
            Weight & Orders by Hub
          </h2>
          <span className="text-xs text-[var(--muted)]">Click a bar to filter the table</span>
        </div>
        <div className="h-[420px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hubData} layout="vertical" margin={{ left: 8, right: 18, top: 8 }}>
              <CartesianGrid stroke="var(--line)" horizontal={false} />
              <XAxis
                xAxisId="weight"
                type="number"
                stroke="var(--muted)"
                tick={{ fill: 'var(--muted)', fontSize: 12 }}
              />
              <XAxis
                xAxisId="orders"
                type="number"
                orientation="top"
                allowDecimals={false}
                stroke="var(--gold)"
                tick={{ fill: 'var(--gold)', fontSize: 12 }}
              />
              <YAxis
                type="category"
                dataKey="hub"
                width={118}
                stroke="var(--muted)"
                tick={{ fill: 'var(--muted)', fontSize: 12 }}
              />
              <Tooltip
                cursor={{ fill: 'color-mix(in srgb, var(--gold) 10%, transparent)' }}
                contentStyle={{
                  background: 'var(--bg-elev)',
                  border: '1px solid var(--line)',
                  borderRadius: 12,
                  color: 'var(--text)',
                }}
                formatter={(value, name) => [
                  name === 'Weight (kg)' ? `${value} kg` : value,
                  name,
                ]}
              />
              <Legend />
              <Bar
                xAxisId="weight"
                dataKey="weight"
                name="Weight (kg)"
                fill="#4aa3e0"
                radius={[0, 8, 8, 0]}
                onClick={(entry) => {
                  const hub = (entry as { hub?: HubName }).hub
                  if (hub) onHubClick(hub)
                }}
              >
                {hubData.map((entry) => (
                  <Cell
                    key={`weight-${entry.hub}`}
                    cursor="pointer"
                    fill={selectedHub === entry.hub ? '#7dd3fc' : '#4aa3e0'}
                  />
                ))}
              </Bar>
              <Bar
                xAxisId="orders"
                dataKey="orders"
                name="Orders"
                fill="#d4af37"
                radius={[0, 8, 8, 0]}
                onClick={(entry) => {
                  const hub = (entry as { hub?: HubName }).hub
                  if (hub) onHubClick(hub)
                }}
              >
                {hubData.map((entry) => (
                  <Cell
                    key={`orders-${entry.hub}`}
                    cursor="pointer"
                    fill={selectedHub === entry.hub ? '#e6c86a' : '#d4af37'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>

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
