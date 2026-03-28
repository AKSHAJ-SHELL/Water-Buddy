"use client"

import { useEffect, useState } from "react"
import { ZoneCard } from "@/components/garden/zone-card"
import { zones } from "@/lib/data"
import { getLatestReadings, slugifyZone } from "@/lib/api"

export function ZonesListPage() {
  const [liveZones, setLiveZones] = useState(zones)

  useEffect(() => {
    async function load() {
      try {
        const readings = await getLatestReadings()
        if (readings.length > 0) {
          setLiveZones(
            readings.map((reading) => ({
              id: slugifyZone(reading.zone_label),
              name: reading.zone_label,
              moisture: Math.round(reading.moisture_pct),
              lastUpdated: new Date(reading.timestamp).toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
              }),
              plantType: "Mixed",
              fieldCapacity: 60,
            }))
          )
        }
      } catch {
        // Fall back to static demo zones.
      }
    }
    load()
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Zones</h1>
        <p className="text-sm text-muted-foreground">
          Monitor and manage your irrigation zones
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {liveZones.map((zone) => (
          <ZoneCard
            key={zone.id}
            id={zone.id}
            name={zone.name}
            moisture={zone.moisture}
            lastUpdated={zone.lastUpdated}
          />
        ))}
      </div>
    </div>
  )
}
