import { useEffect, useMemo, useState } from 'react'
import { Charts } from './components/Charts'
import { FilterBar } from './components/FilterBar'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { HubChartModal } from './components/HubChartModal'
import { KpiCards } from './components/KpiCards'
import { OrderDrawer } from './components/OrderDrawer'
import { OrdersTable } from './components/OrdersTable'
import { isAttentionFlag } from './components/statusStyles'
import { VesselStrip } from './components/VesselStrip'
import { useTheme } from './hooks/useTheme'
import { downloadCsv, ordersToCsv } from './lib/csv'
import { numericOrZero } from './lib/format'
import { hubForWarehouse } from './lib/hubs'
import { loadDashboardData } from './lib/loadData'
import {
  CLOSED_STATUS,
  type DashboardData,
  type SortDir,
  type SortKey,
  type WarehouseOrder,
} from './types'

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b))
}

function compareOrders(a: WarehouseOrder, b: WarehouseOrder, key: SortKey, dir: SortDir): number {
  const left = a[key]
  const right = b[key]
  const leftNumber = typeof left === 'number' ? left : left === null ? Number.NEGATIVE_INFINITY : null
  const rightNumber = typeof right === 'number' ? right : right === null ? Number.NEGATIVE_INFINITY : null
  const result =
    leftNumber !== null && rightNumber !== null
      ? leftNumber - rightNumber
      : String(left ?? '').localeCompare(String(right ?? ''), undefined, { numeric: true, sensitivity: 'base' })
  return dir === 'asc' ? result : -result
}

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [vessel, setVessel] = useState('All')
  const [forwarder, setForwarder] = useState('All')
  const [status, setStatus] = useState('All')
  const [hub, setHub] = useState<string | null>(null)
  const [showClosed, setShowClosed] = useState(false)
  const [attentionOnly, setAttentionOnly] = useState(false)
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('vessel')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [selected, setSelected] = useState<WarehouseOrder | null>(null)
  const [hubChartOpen, setHubChartOpen] = useState(false)

  useEffect(() => {
    loadDashboardData()
      .then(setData)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Unable to load warehouse orders')
      })
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (hubChartOpen) {
        setHubChartOpen(false)
        return
      }
      setSelected(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [hubChartOpen])

  const filtered = useMemo(() => {
    if (!data) return []
    const query = search.trim().toLowerCase()
    return data.orders
      .filter((order) => (showClosed ? true : order.status !== CLOSED_STATUS))
      .filter((order) => (vessel === 'All' ? true : order.vessel === vessel))
      .filter((order) => (forwarder === 'All' ? true : order.forwarder === forwarder))
      .filter((order) => (status === 'All' ? true : order.status === status))
      .filter((order) => (hub ? hubForWarehouse(order.warehouse) === hub : true))
      .filter((order) => (attentionOnly ? isAttentionFlag(order.crosscheck_flag) : true))
      .filter((order) => {
        if (!query) return true
        return [
          order.po_ref,
          order.supplier,
          order.description,
          order.warehouse,
          order.source_mail,
          order.notes,
        ]
          .join(' ')
          .toLowerCase()
          .includes(query)
      })
      .sort((a, b) => compareOrders(a, b, sortKey, sortDir))
  }, [attentionOnly, data, forwarder, hub, search, showClosed, sortDir, sortKey, status, vessel])

  const kpis = useMemo(() => {
    const active = filtered.filter((order) => order.status !== CLOSED_STATUS)
    return {
      activeOrders: active.length,
      totalPackages: filtered.reduce((sum, order) => sum + numericOrZero(order.pcs), 0),
      totalWeight: filtered.reduce((sum, order) => sum + numericOrZero(order.weight_kg), 0),
      activeWarehouses: new Set(active.map((order) => order.warehouse)).size,
      attentionFlags: filtered.filter((order) => isAttentionFlag(order.crosscheck_flag)).length,
    }
  }, [filtered])

  const chartOrders = useMemo(() => {
    if (!data) return []
    return data.orders.filter((order) => {
      if (!showClosed && order.status === CLOSED_STATUS) return false
      if (vessel !== 'All' && order.vessel !== vessel) return false
      if (forwarder !== 'All' && order.forwarder !== forwarder) return false
      return true
    })
  }, [data, forwarder, showClosed, vessel])

  if (error) {
    return (
      <main className="mx-auto flex min-h-screen max-w-3xl items-center px-4">
        <div className="glass-card rounded-2xl p-8">
          <h1 className="text-2xl font-semibold">AGM Forwarding — Warehouse Orders</h1>
          <p className="mt-3 text-[var(--danger)]">{error}</p>
        </div>
      </main>
    )
  }

  if (!data) {
    return (
      <main className="mx-auto flex min-h-screen max-w-3xl items-center px-4">
        <div className="glass-card rounded-2xl p-8">
          <p className="text-sm uppercase tracking-[0.16em] text-[var(--gold)]">Loading warehouse orders</p>
        </div>
      </main>
    )
  }

  const vessels = uniqueSorted(data.vessels.map((item) => item.name))
  const forwarders = uniqueSorted(data.orders.map((order) => order.forwarder))
  const statuses = uniqueSorted(data.orders.map((order) => order.status))

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((current) => (current === 'asc' ? 'desc' : 'asc'))
      return
    }
    setSortKey(key)
    setSortDir(key === 'pcs' || key === 'weight_kg' ? 'desc' : 'asc')
  }

  return (
    <div className="relative mx-auto flex min-h-screen w-full max-w-[1440px] min-w-0 flex-col gap-3 overflow-x-clip px-3 py-4 md:gap-4 md:px-6 md:py-6">
      <Header metadata={data.metadata} theme={theme} onToggleTheme={toggleTheme} />
      <KpiCards
        {...kpis}
        attentionActive={attentionOnly}
        onAttentionClick={() => setAttentionOnly((current) => !current)}
      />
      <VesselStrip vessels={data.vessels} fleet={data.fleet} selected={vessel} onSelect={setVessel} />
      <Charts
        orders={chartOrders}
        fleet={data.fleet}
        fleetFromFallback={data.fleetFromFallback}
        selectedHub={hub}
        selectedStatus={status}
        onStatusClick={(nextStatus) => setStatus((current) => (current === nextStatus ? 'All' : nextStatus))}
        onOpenHubChart={() => setHubChartOpen(true)}
      />
      <FilterBar
        vessels={vessels}
        vessel={vessel}
        forwarders={forwarders}
        forwarder={forwarder}
        statuses={statuses}
        status={status}
        showClosed={showClosed}
        search={search}
        onVesselChange={setVessel}
        onForwarderChange={setForwarder}
        onStatusChange={setStatus}
        onShowClosedChange={setShowClosed}
        onSearchChange={setSearch}
      />
      {(hub || attentionOnly) && (
        <div className="flex flex-wrap gap-2">
          {hub ? (
            <button
              type="button"
              onClick={() => setHub(null)}
              className="min-h-10 rounded-full border border-[var(--gold)] px-3 py-1 text-sm"
            >
              Hub: {hub} ×
            </button>
          ) : null}
          {attentionOnly ? (
            <button
              type="button"
              onClick={() => setAttentionOnly(false)}
              className="min-h-10 rounded-full border border-[var(--gold)] px-3 py-1 text-sm"
            >
              Attention flags ×
            </button>
          ) : null}
        </div>
      )}
      <OrdersTable
        orders={filtered}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={handleSort}
        onSelect={setSelected}
      />
      <Footer
        sources={data.metadata.sources}
        onExport={() => downloadCsv('agm-warehouse-orders-filtered.csv', ordersToCsv(filtered))}
      />
      <OrderDrawer order={selected} onClose={() => setSelected(null)} />
      <HubChartModal
        open={hubChartOpen}
        orders={chartOrders}
        selectedHub={hub}
        onHubClick={(nextHub: string) => {
          setHub((current) => (current === nextHub ? null : nextHub))
          setHubChartOpen(false)
        }}
        onClose={() => setHubChartOpen(false)}
      />
    </div>
  )
}
