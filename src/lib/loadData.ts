import type { DashboardData } from '../types'
import { FLEET_FALLBACK } from './fleetFallback'
import { parseFleetFeed } from './parseFleet'

async function loadFleet(): Promise<{ fleet: DashboardData['fleet']; fleetFromFallback: boolean }> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}data/vessels.json`)
    if (!response.ok) {
      return { fleet: FLEET_FALLBACK, fleetFromFallback: true }
    }
    const parsed = parseFleetFeed(await response.json())
    if (!parsed) {
      return { fleet: FLEET_FALLBACK, fleetFromFallback: true }
    }
    return { fleet: parsed.vessels, fleetFromFallback: false }
  } catch {
    return { fleet: FLEET_FALLBACK, fleetFromFallback: true }
  }
}

export async function loadDashboardData(): Promise<DashboardData> {
  const url = `${import.meta.env.BASE_URL}data/warehouse-orders.json`
  const [response, fleetResult] = await Promise.all([fetch(url), loadFleet()])
  if (!response.ok) {
    throw new Error(`Unable to load warehouse orders (${response.status})`)
  }
  const data = (await response.json()) as Omit<DashboardData, 'fleet' | 'fleetFromFallback'>
  return {
    ...data,
    fleet: fleetResult.fleet,
    fleetFromFallback: fleetResult.fleetFromFallback,
  }
}
