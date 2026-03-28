"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { ChevronDown, RefreshCw, Droplets, Clock, Sparkles } from "lucide-react"
import { scheduleEvents, zoneColors } from "@/lib/data"
import { cn } from "@/lib/utils"
import { getWeeklySchedule, recomputeWeeklySchedule, slugifyZone } from "@/lib/api"

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const fallbackColors = ["#2D6A4F", "#40916C", "#52B788", "#74C69D"]

function colorForZone(zoneId: string, index: number): string {
  return zoneColors[zoneId] || fallbackColors[index % fallbackColors.length]
}

export function SchedulePage() {
  const [selectedDay, setSelectedDay] = useState("Mon")
  const [events, setEvents] = useState(scheduleEvents)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const payload = await getWeeklySchedule()
        if (payload.schedule.length > 0) {
          setEvents(
            payload.schedule.map((item, index) => ({
              id: String(index + 1),
              zoneId: slugifyZone(item.zone),
              zoneName: item.zone,
              day: item.day,
              startTime: "6:00 AM",
              duration: Math.round(item.duration_min),
              gallons: Math.max(0, Math.round(item.duration_min * 0.528)),
              reason: item.reason,
              aiExplanation: `Model recommendation: ${item.reason}.`,
              completed: false,
              skipped: item.reason === "skip_due_to_rain" || item.duration_min === 0,
            }))
          )
        }
      } catch {
        // Keep static data when backend is unavailable.
      }
    }
    load()
  }, [])

  const regenerate = async () => {
    setRefreshing(true)
    try {
      const payload = await recomputeWeeklySchedule()
      if (payload.schedule.length > 0) {
        setEvents(
          payload.schedule.map((item, index) => ({
            id: String(index + 1),
            zoneId: slugifyZone(item.zone),
            zoneName: item.zone,
            day: item.day,
            startTime: "6:00 AM",
            duration: Math.round(item.duration_min),
            gallons: Math.max(0, Math.round(item.duration_min * 0.528)),
            reason: item.reason,
            aiExplanation: `Model recommendation: ${item.reason}. LLM used=${payload.llm_used}, fallback=${payload.llm_fallback_used}.`,
            completed: false,
            skipped: item.reason === "skip_due_to_rain" || item.duration_min === 0,
          }))
        )
      }
    } catch {
      // Keep previous schedule if recompute fails.
    } finally {
      setRefreshing(false)
    }
  }

  const dayEvents = events.filter((event) => event.day === selectedDay)

  const toggleEvent = (eventId: string) => {
    setEvents((prev) =>
      prev.map((event) =>
        event.id === eventId ? { ...event, completed: !event.completed } : event
      )
    )
  }

  // Get events for each day for the calendar strip
  const getDayEvents = (day: string) => {
    return events.filter((event) => event.day === day && !event.skipped)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI Schedule</h1>
          <p className="text-sm text-muted-foreground">
            Smart watering optimized for your yard
          </p>
        </div>
      </div>

      {/* Weekly Calendar Strip */}
      <section>
        <div className="overflow-x-auto pb-2">
          <div className="flex gap-2">
            {days.map((day) => {
              const dayEvts = getDayEvents(day)
              const isSelected = day === selectedDay
              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={cn(
                    "flex min-w-[80px] flex-col items-center gap-2 rounded-xl p-3 transition-all",
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-border hover:border-primary/30"
                  )}
                >
                  <span
                    className={cn(
                      "text-xs font-medium",
                      isSelected
                        ? "text-primary-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    {day}
                  </span>
                  <div className="flex flex-wrap justify-center gap-1">
                    {dayEvts.length > 0 ? (
                      dayEvts.map((evt) => (
                        <div
                          key={evt.id}
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor: isSelected
                              ? "white"
                              : colorForZone(evt.zoneId, dayEvts.indexOf(evt)),
                          }}
                        />
                      ))
                    ) : (
                      <span
                        className={cn(
                          "text-[10px]",
                          isSelected
                            ? "text-primary-foreground/70"
                            : "text-muted-foreground"
                        )}
                      >
                        None
                      </span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Day Events */}
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          {selectedDay} Schedule
        </h2>
        {dayEvents.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-8 text-center">
              <Droplets className="h-10 w-10 text-muted-foreground/50" />
              <p className="mt-2 text-sm text-muted-foreground">
                No watering scheduled for {selectedDay}
              </p>
            </CardContent>
          </Card>
        ) : (
          dayEvents.map((event) => (
            <ScheduleEventCard
              key={event.id}
              event={event}
              onToggle={() => toggleEvent(event.id)}
            />
          ))
        )}
      </section>

      {/* Regenerate Button */}
      <div className="fixed bottom-24 right-4 md:bottom-6 md:right-6">
        <Button size="lg" className="gap-2 rounded-full shadow-lg" onClick={regenerate} disabled={refreshing}>
          <RefreshCw className="h-4 w-4" />
          {refreshing ? "Regenerating..." : "Regenerate Schedule"}
        </Button>
      </div>
    </div>
  )
}

interface ScheduleEventCardProps {
  event: (typeof scheduleEvents)[0]
  onToggle: () => void
}

function ScheduleEventCard({ event, onToggle }: ScheduleEventCardProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Card
      className={cn(
        "transition-opacity",
        event.completed && "opacity-60",
        event.skipped && "bg-muted/30"
      )}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${colorForZone(event.zoneId, 0)}20` }}
            >
              <Droplets
                className="h-5 w-5"
                style={{ color: colorForZone(event.zoneId, 0) }}
              />
            </div>
            <div>
              <CardTitle className="text-base font-semibold">
                {event.zoneName}
              </CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {event.startTime}
                </div>
                {!event.skipped && (
                  <>
                    <span className="text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground">
                      {event.duration} min
                    </span>
                    <span className="text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground">
                      {event.gallons} gal
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {event.skipped ? (
              <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50">
                Skipped
              </Badge>
            ) : (
              <Switch
                checked={event.completed}
                onCheckedChange={onToggle}
                aria-label="Mark as completed"
              />
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <Badge variant="secondary" className="text-xs">
          {event.reason}
        </Badge>

        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <CollapsibleTrigger asChild>
            <button className="flex items-center gap-1 text-xs text-primary hover:underline">
              <Sparkles className="h-3 w-3" />
              AI Reasoning
              <ChevronDown
                className={cn(
                  "h-3 w-3 transition-transform",
                  isOpen && "rotate-180"
                )}
              />
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="mt-2 rounded-lg bg-secondary/50 p-3">
              <p className="text-xs leading-relaxed text-muted-foreground">
                {event.aiExplanation}
              </p>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  )
}
