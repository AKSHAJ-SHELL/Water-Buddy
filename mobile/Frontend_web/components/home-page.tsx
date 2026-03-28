"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ZoneCard } from "@/components/garden/zone-card"
import { WeatherStrip } from "@/components/garden/weather-strip"
import { RainBanner } from "@/components/garden/rain-banner"
import { Clock, Droplets } from "lucide-react"
import { zones, weatherForecast, nextWatering } from "@/lib/data"
import { getLatestReadings, getWeeklySchedule, slugifyZone } from "@/lib/api"

export function HomePage() {
  const [liveZones, setLiveZones] = useState(zones)
  const [liveNextWatering, setLiveNextWatering] = useState(nextWatering)

  const today = new Date()
  const greeting = getGreeting()
  const dateString = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  })

  useEffect(() => {
    async function load() {
      try {
        const [readings, weekly] = await Promise.all([getLatestReadings(), getWeeklySchedule()])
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
        if (weekly.schedule.length > 0) {
          const first = weekly.schedule[0]
          setLiveNextWatering({
            zone: first.zone,
            day: first.day,
            time: "6:00 AM",
            duration: `${Math.round(first.duration_min)} min`,
          })
        }
      } catch {
        // Keep visual demo stable even if backend is unreachable.
      }
    }
    load()
  }, [])

  // Check if rain is in forecast
  const rainDay = weatherForecast.find((day) => day.hasRain)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-foreground">
          {greeting}, Alex
        </h1>
        <p className="text-sm text-muted-foreground">{dateString}</p>
      </div>

      {/* Rain Banner */}
      {rainDay && (
        <RainBanner
          message={`Rain expected ${rainDay.day} — watering skipped automatically`}
        />
      )}

      {/* Weather Strip */}
      <section>
        <h2 className="mb-3 text-sm font-medium text-muted-foreground">
          7-Day Forecast
        </h2>
        <WeatherStrip forecast={weatherForecast} />
      </section>

      {/* Zone Moisture Cards */}
      <section>
        <h2 className="mb-3 text-sm font-medium text-muted-foreground">
          Zone Moisture Levels
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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
      </section>

      {/* Next Watering Card */}
      <section>
        <Card className="bg-primary text-primary-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-medium text-primary-foreground">
              <Droplets className="h-5 w-5" />
              Next Scheduled Watering
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{liveNextWatering.zone}</p>
                <p className="text-sm text-primary-foreground/80">
                  {liveNextWatering.day} at {liveNextWatering.time}
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-primary-foreground/20 px-3 py-2">
                <Clock className="h-4 w-4" />
                <span className="font-semibold">{liveNextWatering.duration}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}
