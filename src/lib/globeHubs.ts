export interface GlobeHub {
  name: string
  lat: number
  lng: number
}

export const GLOBE_HUBS: GlobeHub[] = [
  { name: 'Rotterdam', lat: 51.9244, lng: 4.4777 },
  { name: 'Shanghai', lat: 31.2304, lng: 121.4737 },
  { name: 'Osaka', lat: 34.6937, lng: 135.5023 },
  { name: 'Singapore', lat: 1.3521, lng: 103.8198 },
  { name: 'Busan', lat: 35.1796, lng: 129.0756 },
]
