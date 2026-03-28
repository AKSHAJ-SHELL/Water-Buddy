"use client"

import { cn } from "@/lib/utils"

interface MoistureGaugeProps {
  percentage: number
  size?: "sm" | "md" | "lg"
  className?: string
}

export function MoistureGauge({ percentage, size = "md", className }: MoistureGaugeProps) {
  const clampedPercentage = Math.min(100, Math.max(0, percentage))
  
  // Color coding: red <25%, amber 25-50%, green >50%
  const getColor = (pct: number) => {
    if (pct < 25) return { stroke: "#E76F51", text: "text-destructive" }
    if (pct <= 50) return { stroke: "#F4A261", text: "text-warning" }
    return { stroke: "#52B788", text: "text-accent" }
  }

  const { stroke, text } = getColor(clampedPercentage)
  
  const sizeConfig = {
    sm: { width: 60, strokeWidth: 6, fontSize: "text-sm" },
    md: { width: 80, strokeWidth: 8, fontSize: "text-lg" },
    lg: { width: 100, strokeWidth: 10, fontSize: "text-xl" },
  }

  const { width, strokeWidth, fontSize } = sizeConfig[size]
  const radius = (width - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (clampedPercentage / 100) * circumference

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg width={width} height={width} className="-rotate-90">
        {/* Background circle */}
        <circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-secondary"
        />
        {/* Progress circle */}
        <circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <span className={cn("absolute font-semibold", fontSize, text)}>
        {clampedPercentage}%
      </span>
    </div>
  )
}
