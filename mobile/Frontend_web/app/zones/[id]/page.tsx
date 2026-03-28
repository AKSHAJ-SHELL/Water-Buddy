"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { AppShell } from "@/components/app-shell"
import { ZoneDetailPage } from "@/components/zone-detail-page"
import { zones } from "@/lib/data"
import { getLatestReadings, slugifyZone } from "@/lib/api"

export default function ZoneDetail() {
  const params = useParams<{ id: string }>()
  const [zone, setZone] = useState<(typeof zones)[0] | null>(null)

  useEffect(() => {
    async function load() {
      const routeId = params.id
      const staticZone = zones.find((z) => z.id === routeId)
      if (staticZone) {
        setZone(staticZone)
        return
      }
      try {
        const readings = await getLatestReadings()
        const reading = readings.find((r) => slugifyZone(r.zone_label) === routeId)
        if (reading) {
          setZone({
            id: routeId,
            name: reading.zone_label,
            moisture: Math.round(reading.moisture_pct),
            lastUpdated: new Date(reading.timestamp).toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
            }),
            plantType: "Mixed",
            fieldCapacity: 60,
          })
          return
        }
      } catch {
        // Keep null and render fallback.
      }
      setZone(null)
    }
    load()
  }, [params.id])

  if (!zone) {
    return (
      <AppShell>
        <div className="text-sm text-muted-foreground">Zone not found.</div>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <ZoneDetailPage zone={zone} />
    </AppShell>
  )
}
