export type LonLat = [number, number]
export type GlobeRotation = [number, number, number]

export const OVERVIEW_ROTATION: GlobeRotation = [-47, -18, 0]

export function rotationForPoint(lng: number, lat: number): GlobeRotation {
  return [-lng, -lat, 0]
}

export function shortestAngleDelta(from: number, to: number): number {
  return ((((to - from) % 360) + 540) % 360) - 180
}

export function interpolateRotation(
  from: GlobeRotation,
  to: GlobeRotation,
  t: number,
): GlobeRotation {
  return [
    from[0] + shortestAngleDelta(from[0], to[0]) * t,
    from[1] + (to[1] - from[1]) * t,
    from[2] + (to[2] - from[2]) * t,
  ]
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

export function clampLatitudeRotation(phi: number): number {
  return Math.max(-90, Math.min(90, phi))
}

export function destinationPoint(lng: number, lat: number, courseDeg: number, distanceDeg: number): LonLat {
  const course = (courseDeg * Math.PI) / 180
  const nextLat = lat + distanceDeg * Math.cos(course)
  const cosLat = Math.cos((lat * Math.PI) / 180)
  const nextLng = lng + (distanceDeg * Math.sin(course)) / Math.max(0.2, Math.abs(cosLat))
  return [nextLng, nextLat]
}
