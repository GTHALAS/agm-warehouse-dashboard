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
      className={`glass-card rise-in flex h-full min-h-[96px] w-full min-w-0 flex-col rounded-2xl p-3 text-left transition md:p-4 ${
        onClick ? 'hover:-translate-y-0.5' : ''
      } ${active ? 'ring-2 ring-[var(--gold)]' : ''}`}
    >
      <div className="flex items-start justify-between gap-2 text-[var(--muted)]">
        <span className="text-[11px] font-semibold uppercase leading-4 tracking-[0.12em] md:tracking-[0.14em]">
          {label}
        </span>
        <Icon size={16} className="mt-0.5 shrink-0 text-[var(--gold)]" />
      </div>
      <div className="mt-auto flex items-end gap-2 pt-3">
        <span className="font-[IBM_Plex_Sans_Condensed] text-2xl font-semibold tabular-nums md:text-3xl">
          {display}
        </span>
        {suffix ? <span className="pb-0.5 text-sm text-[var(--muted)]">{suffix}</span> : null}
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
    <section className="grid grid-cols-2 items-stretch gap-3 xl:grid-cols-5">
      <KpiCard label="Active Orders" value={activeOrders} icon={ClipboardList} />
      <KpiCard label="Total Packages" value={totalPackages} suffix="pcs" icon={Boxes} />
      <KpiCard label="Total Weight" value={totalWeight} suffix="kg" icon={Scale} decimals />
      <KpiCard label="Active Warehouses" value={activeWarehouses} icon={Warehouse} />
      <div className="col-span-2 xl:col-span-1">
        <KpiCard
          label="Cross-Check Flags"
          value={attentionFlags}
          icon={AlertTriangle}
          onClick={onAttentionClick}
          active={attentionActive}
        />
      </div>
    </section>
  )
}
