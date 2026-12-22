import type { DashboardData } from '../types'

export async function loadDashboardData(): Promise<DashboardData> {
  const url = `${import.meta.env.BASE_URL}data/warehouse-orders.json`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Unable to load warehouse orders (${response.status})`)
  }
  return (await response.json()) as DashboardData
}
