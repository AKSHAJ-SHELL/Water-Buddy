"use client"

import { useState } from "react"
import { CloudRain, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface RainBannerProps {
  message: string
  className?: string
}

export function RainBanner({ message, className }: RainBannerProps) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  return (
    <div className={cn(
      "flex items-center justify-between gap-3 rounded-xl bg-blue-50 border border-blue-200 px-4 py-3",
      className
    )}>
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
          <CloudRain className="h-4 w-4 text-blue-600" />
        </div>
        <p className="text-sm font-medium text-blue-800">{message}</p>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="rounded-lg p-1 text-blue-600 hover:bg-blue-100 transition-colors"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
