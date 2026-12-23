import { X } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { numericOrZero } from '../lib/format'
import { hubForWarehouse } from '../lib/hubs'
import { HUBS, type HubName, type WarehouseOrder } from '../types'

interface HubChartModalProps {
  open: boolean
  orders: WarehouseOrder[]
  selectedHub: string | null
  onHubClick: (hub: HubName) => void
  onClose: () => void
}

export function HubChartModal({
  open,
  orders,
  selectedHub,
  onHubClick,
  onClose,
}: HubChartModalProps) {
  if (!open) return null

  const hubData = HUBS.map((hub) => {
    const hubOrders = orders.filter((order) => hubForWarehouse(order.warehouse) === hub)
    return {
      hub,
      orders: hubOrders.length,
      weight: Number(hubOrders.reduce((sum, order) => sum + numericOrZero(order.weight_kg), 0).toFixed(2)),
    }
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/50 backdrop-blur-[3px]"
        aria-label="Close hub chart"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="hub-chart-title"
        className="modal-enter relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--bg-elev)] shadow-2xl"
      >
        <div className="gold-rule" />
        <div className="flex items-start justify-between gap-4 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--gold)]">
              Warehouse hubs
            </p>
            <h2 id="hub-chart-title" className="mt-1 text-2xl font-semibold">
              Weight & Orders by Hub
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">Click a bar to filter the orders table</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[var(--line)] p-2 hover:border-[var(--gold)]"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
        <div className="h-[min(62vh,520px)] px-3 pb-5 md:px-5">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={hubData} layout="vertical" margin={{ left: 18, right: 18, top: 8 }}>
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
                width={132}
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
      </div>
    </div>
  )
}
