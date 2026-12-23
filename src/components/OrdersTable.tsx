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

function SortButton({
  column,
  sortKey,
  sortDir,
  onSort,
}: {
  column: { key: SortKey; label: string }
  sortKey: SortKey
  sortDir: SortDir
  onSort: (key: SortKey) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onSort(column.key)}
      className="inline-flex min-h-10 items-center gap-1 hover:text-[var(--text)]"
    >
      {column.label}
      {sortKey === column.key ? (
        sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
      ) : (
        <ArrowUpDown size={12} />
      )}
    </button>
  )
}

export function OrdersTable({
  orders,
  sortKey,
  sortDir,
  onSort,
  onSelect,
}: OrdersTableProps) {
  return (
    <section className="glass-card rise-in min-w-0 overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-3 md:px-4">
        <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--gold)]">
          Warehouse Orders
        </h2>
        <span className="text-xs text-[var(--muted)]">{orders.length} rows · tap a row for details</span>
      </div>

      <div className="flex flex-wrap gap-2 border-y border-[var(--line)] bg-[var(--bg-soft)] px-3 py-2 md:hidden">
        {COLUMNS.map((column) => (
          <button
            key={column.key}
            type="button"
            onClick={() => onSort(column.key)}
            className={`inline-flex min-h-10 items-center gap-1 rounded-full border px-2.5 text-xs font-semibold ${
              sortKey === column.key
                ? 'border-[var(--gold)] text-[var(--text)]'
                : 'border-[var(--line)] text-[var(--muted)]'
            }`}
          >
            {column.label}
            {sortKey === column.key ? (sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : null}
          </button>
        ))}
      </div>

      <div className="space-y-2 p-3 md:hidden">
        {orders.length === 0 ? (
          <p className="px-1 py-8 text-center text-sm text-[var(--muted)]">No orders match the current filters.</p>
        ) : (
          orders.map((order) => (
            <button
              key={order.id}
              type="button"
              onClick={() => onSelect(order)}
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg-soft)] p-3 text-left"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{order.po_ref}</p>
                  <p className="mt-0.5 truncate text-xs text-[var(--muted)]">
                    {order.vessel} · {order.supplier}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-semibold ${flagTone(order.crosscheck_flag)}`}>
                  {order.crosscheck_flag}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-sm">{order.description}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--muted)]">
                <span className={`inline-flex items-center gap-1.5 ${statusTone(order.status)}`}>
                  {isLiveStatus(order.status, order.crosscheck_flag) ? (
                    <span className="live-dot" />
                  ) : (
                    <span className="inline-block h-2 w-2 rounded-full bg-current opacity-70" />
                  )}
                  {order.status}
                </span>
                <span>{order.warehouse}</span>
                <span className="tabular-nums">
                  {displayValue(order.pcs)} pcs · {formatWeight(order.weight_kg)} kg
                </span>
              </div>
            </button>
          ))
        )}
      </div>

      <div className="table-scroll hidden overflow-x-auto md:block">
        <table className="w-full min-w-[1100px] border-collapse text-sm">
          <thead>
            <tr className="border-y border-[var(--line)] bg-[var(--bg-soft)] text-left text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
              {COLUMNS.map((column) => (
                <th key={column.key} className={`whitespace-nowrap px-3 py-2 font-semibold ${column.align === 'right' ? 'text-right' : ''}`}>
                  <SortButton column={column} sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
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
                    <span className={`inline-flex max-w-full rounded-full px-2.5 py-1 text-xs font-semibold ${flagTone(order.crosscheck_flag)}`}>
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
