import { Copy, X } from 'lucide-react'
import { useState } from 'react'
import { displayValue, formatWeight, poSummary } from '../lib/format'
import type { WarehouseOrder } from '../types'
import { flagTone, isLiveStatus, statusTone } from './statusStyles'

interface OrderDrawerProps {
  order: WarehouseOrder | null
  onClose: () => void
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg-soft)] p-3">
      <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
        {label}
      </div>
      <div className="mt-1 text-sm leading-6">{value}</div>
    </div>
  )
}

export function OrderDrawer({ order, onClose }: OrderDrawerProps) {
  const [copied, setCopied] = useState(false)

  if (!order) return null

  const copySummary = async () => {
    await navigator.clipboard.writeText(poSummary(order))
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        aria-label="Close order details"
        onClick={onClose}
      />
      <aside className="drawer-enter relative z-10 flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-[var(--line)] bg-[var(--bg-elev)] shadow-2xl">
        <div className="gold-rule" />
        <div className="flex items-start justify-between gap-4 p-4 md:p-5">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--gold)]">
              Order detail
            </p>
            <h2 className="mt-1 break-words text-xl font-semibold md:text-2xl">{order.po_ref}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{order.supplier}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--line)] hover:border-[var(--gold)]"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 px-5">
          <span className={`inline-flex items-center gap-2 rounded-full bg-[var(--bg-soft)] px-3 py-1 text-sm ${statusTone(order.status)}`}>
            {isLiveStatus(order.status, order.crosscheck_flag) ? <span className="live-dot" /> : null}
            {order.status}
          </span>
          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${flagTone(order.crosscheck_flag)}`}>
            {order.crosscheck_flag}
          </span>
        </div>

        <div className="grid gap-3 p-5 sm:grid-cols-2">
          <Field label="Vessel" value={order.vessel} />
          <Field label="Forwarder" value={order.forwarder} />
          <Field label="Warehouse" value={order.warehouse} />
          <Field label="Description" value={order.description} />
          <Field label="Packages" value={order.pcs === null ? '—' : `${order.pcs} pcs`} />
          <Field label="Weight" value={order.weight_kg === null ? '—' : `${formatWeight(order.weight_kg)} kg`} />
          <Field label="Dimensions" value={displayValue(order.dimensions)} />
          <Field label="DG" value={displayValue(order.dg)} />
          <Field label="Received Date" value={displayValue(order.received_date)} />
          <Field label="Target Port" value={displayValue(order.target_port)} />
          <Field label="Value" value={displayValue(order.value)} />
          <Field label="Source Mail" value={order.source_mail} />
          <div className="sm:col-span-2">
            <Field label="Notes" value={displayValue(order.notes)} />
          </div>
        </div>

        <div className="mt-auto border-t border-[var(--line)] p-5">
          <button
            type="button"
            onClick={() => {
              void copySummary()
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--gold)] px-4 py-3 font-semibold text-[#102033] transition hover:brightness-105"
          >
            <Copy size={16} />
            {copied ? 'PO Summary Copied' : 'Copy PO Summary'}
          </button>
        </div>
      </aside>
    </div>
  )
}
