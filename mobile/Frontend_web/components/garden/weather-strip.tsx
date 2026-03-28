"use client"

import { Sun, Cloud, CloudRain, CloudSun } from "lucide-react"
import { cn } from "@/lib/utils"

interface WeatherDay {
  day: string
  icon: "sun" | "cloud" | "rain" | "partly-cloudy"
  high: number
  hasRain: boolean
}

interface WeatherStripProps {
  forecast: WeatherDay[]
  className?: string
}

const iconMap = {
  sun: Sun,
  cloud: Cloud,
  rain: CloudRain,
  "partly-cloudy": CloudSun,
}

export function WeatherStrip({ forecast, className }: WeatherStripProps) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <div className="flex gap-2 pb-2">
        {forecast.map((day, index) => {
          const Icon = iconMap[day.icon]
          const isToday = index === 0
          return (
            <div
              key={day.day}
              className={cn(
                "flex min-w-[72px] flex-col items-center gap-1.5 rounded-xl p-3 transition-colors",
                isToday ? "bg-primary text-primary-foreground" : "bg-card border border-border"
              )}
            >
              <span className={cn(
                "text-xs font-medium",
                isToday ? "text-primary-foreground" : "text-muted-foreground"
              )}>
                {isToday ? "Today" : day.day}
              </span>
              <Icon className={cn(
                "h-6 w-6",
                isToday ? "text-primary-foreground" : day.hasRain ? "text-blue-500" : "text-warning"
              )} />
              <span className={cn(
                "text-sm font-semibold",
                isToday ? "text-primary-foreground" : "text-foreground"
              )}>
                {day.high}°
              </span>
              {day.hasRain && (
                <span className={cn(
                  "text-[10px]",
                  isToday ? "text-primary-foreground/80" : "text-blue-500"
                )}>
                  Rain
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
