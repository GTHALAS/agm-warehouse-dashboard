export function displayValue(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : '—'
  }
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : '—'
}

export function formatWeight(kg: number | null | undefined): string {
  if (kg === null || kg === undefined || !Number.isFinite(kg)) return '—'
  return kg.toLocaleString('en-GB', {
    minimumFractionDigits: kg % 1 === 0 ? 0 : 1,
    maximumFractionDigits: 2,
  })
}

export function numericOrZero(value: number | null | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

export function formatCount(value: number): string {
  return Math.round(value).toLocaleString('en-GB')
}

export function formatWeightDisplay(value: number): string {
  return value.toLocaleString('en-GB', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
}

const MONTHS: Record<string, string> = {
  jan: '01',
  feb: '02',
  mar: '03',
  apr: '04',
  may: '05',
  jun: '06',
  jul: '07',
  aug: '08',
  sep: '09',
  oct: '10',
  nov: '11',
  dec: '12',
}

export function formatFleetEta(eta: string, withTime = false): string {
  const match = eta.trim().match(/^(\d{1,2})\s+([A-Za-z]{3})(?:\s+\d{4})?(?:\s+(\d{1,2}:\d{2}))?(?:\s+(LT|UTC))?/)
  if (!match) return eta
  const day = match[1].padStart(2, '0')
  const month = MONTHS[match[2].toLowerCase()]
  if (!month) return eta
  const date = `${day}/${month}`
  if (withTime && match[3]) {
    return `${date} ${match[3]}${match[4] ? ` ${match[4]}` : ''}`
  }
  return date
}

export function poSummary(order: {
  po_ref: string
  vessel: string
  supplier: string
  description: string
  warehouse: string
  pcs: number | null
  weight_kg: number | null
  status: string
  target_port: string
  source_mail: string
  notes: string
}): string {
  return [
    `PO: ${order.po_ref}`,
    `Vessel: ${order.vessel}`,
    `Supplier: ${order.supplier}`,
    `Description: ${order.description}`,
    `Warehouse: ${order.warehouse}`,
    `Packages: ${displayValue(order.pcs)} pcs / ${formatWeight(order.weight_kg)} kg`,
    `Status: ${order.status}`,
    `Target port: ${displayValue(order.target_port)}`,
    `Source: ${order.source_mail}`,
    `Notes: ${displayValue(order.notes)}`,
  ].join('\n')
}
