"use client"

import { useEffect, useRef } from "react"
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

// Fix default marker icon
const iconUrl = "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png"
const iconRetinaUrl = "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png"
const shadowUrl = "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"

if (typeof window !== "undefined") {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete (L.Icon.Default.prototype as any)._getIconUrl
  L.Icon.Default.mergeOptions({ iconUrl, iconRetinaUrl, shadowUrl })
}

const startIcon = L.divIcon({
  className: "",
  html: `<div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:50%;background:#1e293b;color:white;font-size:12px;font-weight:700;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);">起</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
})

const endIcon = L.divIcon({
  className: "",
  html: `<div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:50%;background:#1e293b;color:white;font-size:12px;font-weight:700;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);">终</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
})

function createNumberedIcon(index: number) {
  return L.divIcon({
    className: "",
    html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:#0ea5e9;color:white;font-size:13px;font-weight:700;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);">${index}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  })
}

interface Customer {
  id: string
  name: string
  industry: string
  credit: number
  tag: string
  rating: string
  area: string
  lat: number
  lng: number
}

interface MapViewProps {
  customers: Customer[]
}

const SHANGHAI_CENTER: [number, number] = [31.2304, 121.4737]

/** Auto-invalidate map size when parent container resizes */
function MapSizeFix() {
  const map = useMap()
  useEffect(() => {
    // Invalidate size after mount to handle parent container sizing
    setTimeout(() => map.invalidateSize(), 100)
  }, [map])
  return null
}

export function MapView({ customers }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  const positions = customers.map((c) => [c.lat, c.lng] as [number, number])
  const fullRoute: [number, number][] =
    positions.length > 0
      ? [[31.2404, 121.4637], ...positions, [31.235, 121.478]]
      : []

  return (
    <div ref={containerRef} className="h-full w-full">
      <MapContainer
        center={SHANGHAI_CENTER}
        zoom={11}
        className="h-full w-full"
        scrollWheelZoom={false}
        dragging={true}
      >
        <MapSizeFix />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker position={[31.2404, 121.4637]} icon={startIcon}>
          <Popup>出发点：XX 支行</Popup>
        </Marker>

        {customers.map((item, index) => (
          <Marker
            key={item.id}
            position={[item.lat, item.lng]}
            icon={createNumberedIcon(index + 1)}
          >
            <Popup>
              <div className="text-sm">
                <div className="font-semibold">{item.name}</div>
                <div className="text-slate-500">{item.area}</div>
                <div className="text-slate-500">
                  {item.industry} · 评级 {item.rating}
                </div>
              </div>
          </Popup>
          </Marker>
        ))}

        <Marker position={[31.235, 121.478]} icon={endIcon}>
          <Popup>回访收口</Popup>
        </Marker>

        {fullRoute.length > 1 && (
          <Polyline
            positions={fullRoute}
            color="#0ea5e9"
            weight={3}
            opacity={0.7}
            dashArray="8 6"
          />
        )}
      </MapContainer>
    </div>
  )
}

