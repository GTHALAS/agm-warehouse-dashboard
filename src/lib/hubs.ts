import { HUBS, type HubName } from '../types'

export function hubForWarehouse(warehouse: string): HubName | string {
  const value = warehouse.toLowerCase()
  if (value.includes('rotterdam')) return 'Rotterdam'
  if (value.includes('shanghai')) return 'Shanghai/Caesar'
  if (value.includes('osaka')) return 'Osaka'
  if (value.includes('amsterdam') || value.includes('schiphol')) return 'Amsterdam'
  if (value.includes('antwerp')) return 'Antwerp'
  if (value.includes('liverpool') || value.includes('bromborough')) return 'Liverpool'
  if (value.includes('glyfada')) return 'EXW Glyfada'
  if (value.includes('nantong')) return 'Nantong'
  if (value.includes('aveiro')) return 'Aveiro'
  if (value.includes('eastern power')) return 'Eastern Power'
  if (value.includes('exw')) return 'EXW Glyfada'
  return warehouse
}

export function isKnownHub(value: string): value is HubName {
  return (HUBS as readonly string[]).includes(value)
}

export function hubsInOrders(warehouses: string[]): string[] {
  const present = new Set(warehouses.map((warehouse) => hubForWarehouse(warehouse)))
  const extras = [...present].filter((hub) => !isKnownHub(hub)).sort((a, b) => a.localeCompare(b))
  return [...HUBS.filter((hub) => present.has(hub)), ...extras]
}
