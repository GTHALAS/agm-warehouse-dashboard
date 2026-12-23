import type { WarehouseOrder } from '../types'

const CSV_COLUMNS: Array<keyof WarehouseOrder> = [
  'id',
  'vessel',
  'forwarder',
  'warehouse',
  'po_ref',
  'supplier',
  'description',
  'pcs',
  'weight_kg',
  'dimensions',
  'value',
  'dg',
  'status',
  'received_date',
  'target_port',
  'source_mail',
  'crosscheck_flag',
  'notes',
]

function escapeCsv(value: string | number | null): string {
  const text = value === null ? '' : String(value)
  if (/[",\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`
  }
  return text
}

export function ordersToCsv(orders: WarehouseOrder[]): string {
  const header = CSV_COLUMNS.join(',')
  const rows = orders.map((order) =>
    CSV_COLUMNS.map((column) => escapeCsv(order[column])).join(','),
  )
  return [header, ...rows].join('\n')
}

export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
