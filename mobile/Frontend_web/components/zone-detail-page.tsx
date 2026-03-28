"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { MoistureGauge } from "@/components/garden/moisture-gauge"
import { SensorBadge } from "@/components/garden/sensor-badge"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { ArrowLeft, Droplets, Clock, Cpu } from "lucide-react"
import { zones, sensors, zoneHistoricalEvents, zoneMoistureHistory } from "@/lib/data"
import { cn } from "@/lib/utils"

interface ZoneDetailPageProps {
  zone: (typeof zones)[0]
}

export function ZoneDetailPage({ zone }: ZoneDetailPageProps) {
  const [waterBelowThreshold, setWaterBelowThreshold] = useState(30)
  const [stopWateringAt, setStopWateringAt] = useState(60)

  const sensor = sensors.find((s) => s.zone === zone.name)
  const historicalEvents = zoneHistoricalEvents[zone.id as keyof typeof zoneHistoricalEvents] || []
  const moistureHistory = zoneMoistureHistory[zone.id as keyof typeof zoneMoistureHistory] || []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/zones">
            <ArrowLeft className="h-5 w-5" />
            <span className="sr-only">Back to zones</span>
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-foreground">{zone.name}</h1>
            <SensorBadge status="online" />
          </div>
          <Badge variant="secondary" className="mt-2">
            {zone.plantType} — Field Capacity: {zone.fieldCapacity}%
          </Badge>
        </div>
      </div>

      {/* Current Moisture */}
      <Card>
        <CardContent className="flex flex-col items-center py-6">
          <MoistureGauge percentage={zone.moisture} size="lg" />
          <p className="mt-3 text-lg font-semibold text-foreground">
            Current Moisture
          </p>
          <p className="text-sm text-muted-foreground">
            Updated {zone.lastUpdated}
          </p>
        </CardContent>
      </Card>

      {/* 7-Day Moisture Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">7-Day Moisture Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={moistureHistory}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#B7E4C7" />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 12, fill: "#40916C" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#40916C" }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #B7E4C7",
                    borderRadius: "8px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="moisture"
                  stroke="#2D6A4F"
                  strokeWidth={2}
                  dot={{ fill: "#2D6A4F", strokeWidth: 0, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Historical Watering Events */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Historical Watering Events</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {historicalEvents.map((event, index) => (
            <div
              key={index}
              className="flex items-center justify-between rounded-lg border border-border p-3"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                  <Droplets className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">{event.date}</p>
                  <p className="text-xs text-muted-foreground">{event.reason}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-foreground">{event.gallons} gal</p>
                <p className="text-xs text-muted-foreground">{event.duration} min</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Moisture Threshold Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Moisture Threshold Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Water when below</span>
              <span className="text-sm font-semibold text-primary">
                {waterBelowThreshold}%
              </span>
            </div>
            <Slider
              value={[waterBelowThreshold]}
              onValueChange={([value]) => setWaterBelowThreshold(value)}
              max={60}
              min={10}
              step={5}
              className="[&_[role=slider]]:bg-primary"
            />
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Stop watering at</span>
              <span className="text-sm font-semibold text-accent">
                {stopWateringAt}%
              </span>
            </div>
            <Slider
              value={[stopWateringAt]}
              onValueChange={([value]) => setStopWateringAt(value)}
              max={90}
              min={40}
              step={5}
              className="[&_[role=slider]]:bg-accent"
            />
          </div>
        </CardContent>
      </Card>

      {/* Sensor Info */}
      {sensor && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Cpu className="h-4 w-4" />
              Sensor Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Sensor ID</p>
                <p className="font-medium text-foreground">{sensor.id}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Battery</p>
                <p className={cn(
                  "font-medium",
                  sensor.battery <= 20 ? "text-destructive" : 
                  sensor.battery <= 50 ? "text-warning" : "text-foreground"
                )}>
                  {sensor.battery}%
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">WiFi Signal</p>
                <p className="font-medium text-foreground">{sensor.wifiStrength}%</p>
              </div>
              <div>
                <p className="text-muted-foreground">Last Ping</p>
                <p className="font-medium text-foreground">{sensor.lastPing}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
