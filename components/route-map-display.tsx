"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapIcon, ListIcon } from "lucide-react"
import { MapView } from "./map-view"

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

interface RouteMapDisplayProps {
  customers: Customer[]
  routeTitle: string
  routeDistance: number
  routeDuration: number
  viewMode: "map" | "list"
  onViewModeChange: (mode: "map" | "list") => void
}

// Shanghai approximate center
const SHANGHAI_CENTER: [number, number] = [31.2304, 121.4737]

export function RouteMapDisplay({
  customers,
  routeTitle,
  routeDistance,
  routeDuration,
  viewMode,
  onViewModeChange,
}: RouteMapDisplayProps) {
  if (viewMode === "list") {
    return (
      <div className="w-full min-w-0 rounded-2xl border bg-slate-50 px-3 pb-3 pt-2">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex min-w-0 items-center gap-2">
            <h3 className="font-semibold">路线列表</h3>
            <Badge variant="outline">{routeTitle}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{`全程 ${routeDistance} km`}</Badge>
            <Badge variant="outline">{`预计 ${routeDuration} 小时`}</Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onViewModeChange("map")}
              className="gap-1"
            >
              <MapIcon className="h-3.5 w-3.5" />
              地图
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl bg-white px-4 py-3 text-sm shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                起
              </div>
              <span>XX 支行 / 客户经理当前位置</span>
            </div>
          </div>

          {customers.map((item, index) => (
            <div key={item.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-500 text-xs font-bold text-white">
                  {index + 1}
                </div>
                {index !== customers.length - 1 && (
                  <div className="mt-1 h-10 w-px bg-slate-300" />
                )}
              </div>
              <div className="flex-1 rounded-xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-medium">{item.name}</div>
                  <Badge variant="outline">{item.area}</Badge>
                </div>
                <div className="mt-1 text-sm text-slate-500">
                  {item.industry} · {item.tag} · 企业评级 {item.rating}
                </div>
              </div>
            </div>
          ))}

          <div className="rounded-xl bg-white px-4 py-3 text-sm shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                终
              </div>
              <span>回访收口：返回支行 / 就近转入下一业务场景</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-w-0 rounded-2xl border bg-slate-50 px-3 pb-3 pt-2">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="font-semibold">地图路线示意</h3>
          <Badge variant="outline">{routeTitle}</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{`全程 ${routeDistance} km`}</Badge>
          <Badge variant="outline">{`预计 ${routeDuration} 小时`}</Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewModeChange("list")}
            className="gap-1"
          >
            <ListIcon className="h-3.5 w-3.5" />
            列表
          </Button>
        </div>
      </div>

      <div className="h-[380px] overflow-hidden rounded-xl border">
        <MapView customers={customers} />
      </div>
    </div>
  )
}
