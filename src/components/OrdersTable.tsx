import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { displayValue, formatWeight } from '../lib/format'
import type { SortDir, SortKey, WarehouseOrder } from '../types'
import { flagTone, isLiveStatus, statusTone } from './statusStyles'

interface OrdersTableProps {
  orders: WarehouseOrder[]
  sortKey: SortKey
  sortDir: SortDir
  onSort: (key: SortKey) => void
  onSelect: (order: WarehouseOrder) => void
}

const COLUMNS: Array<{ key: SortKey; label: string; align?: 'right' }> = [
  { key: 'vessel', label: 'Vessel' },
  { key: 'po_ref', label: 'PO Ref' },
  { key: 'supplier', label: 'Supplier' },
  { key: 'description', label: 'Description' },
  { key: 'warehouse', label: 'Warehouse' },
  { key: 'pcs', label: 'Pcs', align: 'right' },
  { key: 'weight_kg', label: 'Weight', align: 'right' },
  { key: 'status', label: 'Status' },
  { key: 'crosscheck_flag', label: 'Cross-Check' },
  { key: 'forwarder', label: 'Forwarder' },
]

export function OrdersTable({
  orders,
  sortKey,
  sortDir,
  onSort,
  onSelect,
}: OrdersTableProps) {
  return (
    <section className="glass-card rise-in overflow-hidden rounded-3xl">
      <div className="flex items-center justify-between px-4 py-3 md:px-5">
        <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--gold)]">
          Warehouse Orders
        </h2>
        <span className="text-xs text-[var(--muted)]">{orders.length} rows · click a row for details</span>
      </div>
      <div className="table-scroll overflow-x-auto">
        <table className="min-w-[1280px] w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-[var(--line)] bg-[var(--bg-soft)] text-left text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
              {COLUMNS.map((column) => (
                <th key={column.key} className={`whitespace-nowrap px-3 py-3 font-semibold ${column.align === 'right' ? 'text-right' : ''}`}>
                  <button
                    type="button"
                    onClick={() => onSort(column.key)}
                    className="inline-flex items-center gap-1 hover:text-[var(--text)]"
                  >
                    {column.label}
                    {sortKey === column.key ? (
                      sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                    ) : (
                      <ArrowUpDown size={12} />
                    )}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length} className="px-4 py-10 text-center text-[var(--muted)]">
                  No orders match the current filters.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => onSelect(order)}
                  className="cursor-pointer border-b border-[var(--line)] transition hover:bg-[color-mix(in_srgb,var(--gold)_8%,transparent)]"
                >
                  <td className="whitespace-nowrap px-3 py-3 font-medium">{order.vessel}</td>
                  <td className="px-3 py-3">{order.po_ref}</td>
                  <td className="px-3 py-3">{order.supplier}</td>
                  <td className="px-3 py-3">{order.description}</td>
                  <td className="px-3 py-3">{order.warehouse}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums">{displayValue(order.pcs)}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums">{formatWeight(order.weight_kg)}</td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span className={`inline-flex items-center gap-2 ${statusTone(order.status)}`}>
                      {isLiveStatus(order.status, order.crosscheck_flag) ? (
                        <span className="live-dot" />
                      ) : (
                        <span className="inline-block h-2 w-2 rounded-full bg-current opacity-70" />
                      )}
                      {order.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${flagTone(order.crosscheck_flag)}`}>
                      {order.crosscheck_flag}
                    </span>
                  </td>
                  <td className="px-3 py-3">{order.forwarder}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
