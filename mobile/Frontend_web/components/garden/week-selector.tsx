"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface WeekSelectorProps {
  weekLabel: string
  onPrevious: () => void
  onNext: () => void
  canGoNext?: boolean
}

export function WeekSelector({ weekLabel, onPrevious, onNext, canGoNext = true }: WeekSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="icon"
        onClick={onPrevious}
        className="h-8 w-8"
      >
        <ChevronLeft className="h-4 w-4" />
        <span className="sr-only">Previous week</span>
      </Button>
      <span className="min-w-[140px] text-center text-sm font-medium text-foreground">
        {weekLabel}
      </span>
      <Button
        variant="outline"
        size="icon"
        onClick={onNext}
        disabled={!canGoNext}
        className="h-8 w-8"
      >
        <ChevronRight className="h-4 w-4" />
        <span className="sr-only">Next week</span>
      </Button>
    </div>
  )
}
