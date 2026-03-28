"use client"

import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MoistureGauge } from "./moisture-gauge"
import { cn } from "@/lib/utils"

interface ZoneCardProps {
  id: string
  name: string
  moisture: number
  lastUpdated: string
  className?: string
}

function getStatus(moisture: number): { label: string; variant: "destructive" | "warning" | "success" } {
  if (moisture < 25) return { label: "Dry — Schedule Today", variant: "destructive" }
  if (moisture <= 50) return { label: "Needs Water", variant: "warning" }
  return { label: "Well Hydrated", variant: "success" }
}

export function ZoneCard({ id, name, moisture, lastUpdated, className }: ZoneCardProps) {
  const status = getStatus(moisture)

  return (
    <Link href={`/zones/${id}`}>
      <Card className={cn(
        "transition-all hover:shadow-md hover:border-primary/30 cursor-pointer",
        className
      )}>
        <CardContent className="flex flex-col items-center gap-3 p-4">
          <MoistureGauge percentage={moisture} size="md" />
          <div className="text-center">
            <h3 className="font-medium text-foreground">{name}</h3>
            <Badge
              variant="outline"
              className={cn(
                "mt-1.5 text-xs",
                status.variant === "destructive" && "border-destructive text-destructive bg-destructive/10",
                status.variant === "warning" && "border-warning text-warning bg-warning/10",
                status.variant === "success" && "border-accent text-accent bg-accent/10"
              )}
            >
              {status.label}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">Updated {lastUpdated}</p>
        </CardContent>
      </Card>
    </Link>
  )
}
