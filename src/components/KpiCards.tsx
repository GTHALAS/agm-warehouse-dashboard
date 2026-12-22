import { AlertTriangle, Boxes, Scale, Warehouse, ClipboardList } from 'lucide-react'
import { useCountUp } from '../hooks/useCountUp'
import { formatCount, formatWeightDisplay } from '../lib/format'

interface KpiCardsProps {
  activeOrders: number
  totalPackages: number
  totalWeight: number
  activeWarehouses: number
  attentionFlags: number
  attentionActive: boolean
  onAttentionClick: () => void
}

function KpiCard({
  label,
  value,
  suffix,
  icon: Icon,
  decimals = false,
  onClick,
  active = false,
}: {
  label: string
  value: number
  suffix?: string
  icon: typeof Boxes
  decimals?: boolean
  onClick?: () => void
  active?: boolean
}) {
  const animated = useCountUp(value)
  const display = decimals ? formatWeightDisplay(animated) : formatCount(animated)
  const Comp = onClick ? 'button' : 'div'

  return (
    <Comp
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`glass-card rise-in rounded-2xl p-4 text-left transition ${
        onClick ? 'hover:-translate-y-0.5' : ''
      } ${active ? 'ring-2 ring-[var(--gold)]' : ''}`}
    >
      <div className="flex items-center justify-between text-[var(--muted)]">
        <span className="text-xs font-semibold uppercase tracking-[0.16em]">{label}</span>
        <Icon size={16} className="text-[var(--gold)]" />
      </div>
      <div className="mt-3 flex items-end gap-2">
        <span className="font-[IBM_Plex_Sans_Condensed] text-3xl font-semibold tabular-nums">
          {display}
        </span>
        {suffix ? <span className="pb-1 text-sm text-[var(--muted)]">{suffix}</span> : null}
      </div>
    </Comp>
  )
}

export function KpiCards({
  activeOrders,
  totalPackages,
  totalWeight,
  activeWarehouses,
  attentionFlags,
  attentionActive,
  onAttentionClick,
}: KpiCardsProps) {
  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      <KpiCard label="Active Orders" value={activeOrders} icon={ClipboardList} />
      <KpiCard label="Total Packages" value={totalPackages} suffix="pcs" icon={Boxes} />
      <KpiCard label="Total Weight" value={totalWeight} suffix="kg" icon={Scale} decimals />
      <KpiCard label="Active Warehouses" value={activeWarehouses} icon={Warehouse} />
      <KpiCard
        label="Attention / Cross-Check Flags"
        value={attentionFlags}
        icon={AlertTriangle}
        onClick={onAttentionClick}
        active={attentionActive}
      />
    </section>
  )
}
