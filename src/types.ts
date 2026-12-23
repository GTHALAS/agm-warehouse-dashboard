export interface SourceRef {
  name: string
  mail_id: string
  date: string
}

export interface KnPortalCrosscheck {
  url: string
  status: string
  note: string
}

export interface DashboardMetadata {
  title: string
  owner: string
  last_updated: string
  sources: SourceRef[]
  kn_portal_crosscheck: KnPortalCrosscheck
}

export interface VesselItinerary {
  name: string
  imo: string
  route: string
}

export interface WarehouseOrder {
  id: string
  vessel: string
  forwarder: string
  warehouse: string
  po_ref: string
  supplier: string
  description: string
  pcs: number | null
  weight_kg: number | null
  dimensions: string
  value: string
  dg: string
  status: string
  received_date: string
  target_port: string
  source_mail: string
  crosscheck_flag: string
  notes: string
}

export interface VesselWeather {
  waveHeightM: number
  windKn: number
  windDir: string
  airTempC: number
  seaTempC: number
}

export interface UpcomingPort {
  name: string
  lat: number
  lng: number
  eta: string
}

export interface FleetVessel {
  name: string
  imo: string
  callSign: string
  voyage: string
  mmsi: string
  flag: string
  lat: number
  lng: number
  positionLabel: string
  reportedAt: string
  source: string
  courseDeg: number
  speedKn: number
  distToGoNm: number | null
  status: string
  nextPort: string
  nextPortCoords: [number, number]
  eta: string
  weather: VesselWeather | null
  upcomingPorts: UpcomingPort[]
}

export interface FleetFeed {
  updatedAt: string
  vessels: FleetVessel[]
}

export interface DashboardData {
  metadata: DashboardMetadata
  vessels: VesselItinerary[]
  orders: WarehouseOrder[]
  fleet: FleetVessel[]
  fleetFromFallback: boolean
}

export const CLOSED_STATUS = 'Closed / Cleanup K+N'

export const ATTENTION_FLAGS = [
  'Mismatch',
  'Verify',
  'Action Needed',
  'Urgent Cut-off 23/12',
  'Waiting',
] as const

export const HUBS = [
  'Rotterdam',
  'Shanghai/Caesar',
  'Osaka',
  'Amsterdam',
  'Antwerp',
  'Liverpool',
  'EXW Glyfada',
  'Nantong',
] as const

export type HubName = (typeof HUBS)[number]
export type VesselFilter = 'All' | string
export type SortKey =
  | 'vessel'
  | 'po_ref'
  | 'supplier'
  | 'description'
  | 'warehouse'
  | 'pcs'
  | 'weight_kg'
  | 'status'
  | 'crosscheck_flag'
  | 'forwarder'
export type SortDir = 'asc' | 'desc'
export type ThemeMode = 'dark' | 'light'
