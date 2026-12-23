import type { FleetFeed, FleetVessel, UpcomingPort, VesselWeather } from '../types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function asFiniteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value : null
}

function parseWeather(value: unknown): VesselWeather | null {
  if (!isRecord(value)) return null
  const waveHeightM = asFiniteNumber(value.waveHeightM)
  const windKn = asFiniteNumber(value.windKn)
  const windDir = asString(value.windDir)
  const airTempC = asFiniteNumber(value.airTempC)
  const seaTempC = asFiniteNumber(value.seaTempC)
  if (
    waveHeightM === null ||
    windKn === null ||
    windDir === null ||
    airTempC === null ||
    seaTempC === null
  ) {
    return null
  }
  return { waveHeightM, windKn, windDir, airTempC, seaTempC }
}

function parsePort(value: unknown): UpcomingPort | null {
  if (!isRecord(value)) return null
  const name = asString(value.name)
  const lat = asFiniteNumber(value.lat)
  const lng = asFiniteNumber(value.lng)
  const eta = asString(value.eta)
  if (!name || lat === null || lng === null || !eta) return null
  return { name, lat, lng, eta }
}

function parseCoords(value: unknown): [number, number] | null {
  if (!Array.isArray(value) || value.length < 2) return null
  const lat = asFiniteNumber(value[0])
  const lng = asFiniteNumber(value[1])
  if (lat === null || lng === null) return null
  return [lat, lng]
}

export function parseFleetVessel(value: unknown): FleetVessel | null {
  if (!isRecord(value)) return null
  const name = asString(value.name)
  const imo = asString(value.imo)
  const lat = asFiniteNumber(value.lat)
  const lng = asFiniteNumber(value.lng)
  const reportedAt = asString(value.reportedAt)
  const source = asString(value.source)
  const courseDeg = asFiniteNumber(value.courseDeg)
  const speedKn = asFiniteNumber(value.speedKn)
  const status = asString(value.status)
  const nextPort = asString(value.nextPort)
  const nextPortCoords = parseCoords(value.nextPortCoords)
  const eta = asString(value.eta)
  if (
    !name ||
    !imo ||
    lat === null ||
    lng === null ||
    !reportedAt ||
    !source ||
    courseDeg === null ||
    speedKn === null ||
    !status ||
    !nextPort ||
    !nextPortCoords ||
    !eta
  ) {
    return null
  }

  const upcomingPorts = Array.isArray(value.upcomingPorts)
    ? value.upcomingPorts.map(parsePort).filter((port): port is UpcomingPort => port !== null)
    : []

  return {
    name,
    imo,
    callSign: asString(value.callSign) ?? '',
    voyage: asString(value.voyage) ?? '',
    mmsi: asString(value.mmsi) ?? '',
    flag: asString(value.flag) ?? '',
    lat,
    lng,
    positionLabel: asString(value.positionLabel) ?? `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
    reportedAt,
    source,
    courseDeg,
    speedKn,
    distToGoNm: asFiniteNumber(value.distToGoNm),
    status,
    nextPort,
    nextPortCoords,
    eta,
    weather: parseWeather(value.weather),
    upcomingPorts,
  }
}

export function parseFleetFeed(value: unknown): FleetFeed | null {
  if (!isRecord(value) || !Array.isArray(value.vessels)) return null
  const vessels = value.vessels.map(parseFleetVessel).filter((vessel): vessel is FleetVessel => vessel !== null)
  if (vessels.length === 0) return null
  return {
    updatedAt: asString(value.updatedAt) ?? '',
    vessels,
  }
}
