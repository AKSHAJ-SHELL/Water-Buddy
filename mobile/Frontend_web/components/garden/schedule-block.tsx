"use client"

import { cn } from "@/lib/utils"

interface ScheduleBlockProps {
  zoneName: string
  zoneColor: string
  startTime: string
  duration: number
  className?: string
}

export function ScheduleBlock({ zoneName, zoneColor, startTime, duration, className }: ScheduleBlockProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm",
        className
      )}
      style={{ borderLeftColor: zoneColor, borderLeftWidth: 4 }}
    >
      <div
        className="h-3 w-3 rounded-full"
        style={{ backgroundColor: zoneColor }}
      />
      <span className="font-medium text-foreground">{zoneName}</span>
      <span className="text-muted-foreground">{startTime}</span>
      <span className="text-xs text-muted-foreground">({duration}min)</span>
    </div>
  )
}
