"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StatCard } from "@/components/garden/stat-card"
import { WeekSelector } from "@/components/garden/week-selector"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { Droplets, DollarSign, CloudOff, TrendingDown, Award } from "lucide-react"
import { weeklyUsageData, moistureTrendsData, eventLog } from "@/lib/data"
import { cn } from "@/lib/utils"
import { getWeeklyStats } from "@/lib/api"

export function StatsPage() {
  const [weekOffset, setWeekOffset] = useState(0)
  const [apiStats, setApiStats] = useState<{
    baseline_gal: number
    actual_gal: number
    saved_gal: number
    saved_pct: number
    saved_usd: number
    skipped_events: number
    zone_breakdown: Record<string, number>
  } | null>(null)

  useEffect(() => {
    getWeeklyStats()
      .then(setApiStats)
      .catch(() => setApiStats(null))
  }, [])

  const usageBarData = useMemo(() => {
    if (!apiStats) return weeklyUsageData
    return [
      { day: "Week", yours: apiStats.actual_gal, average: apiStats.baseline_gal },
    ]
  }, [apiStats])

  const zoneWinner = useMemo(() => {
    if (!apiStats || Object.keys(apiStats.zone_breakdown).length === 0) return "Zone 3"
    return Object.entries(apiStats.zone_breakdown).sort((a, b) => a[1] - b[1])[0][0]
  }, [apiStats])

  const getWeekLabel = (offset: number) => {
    const today = new Date()
    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - today.getDay() + 1 - offset * 7)
    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 6)

    const formatDate = (date: Date) =>
      date.toLocaleDateString("en-US", { month: "short", day: "numeric" })

    return `${formatDate(startOfWeek)} - ${formatDate(endOfWeek)}`
  }

  return (
    <div className="space-y-6">
      {/* Header with Week Selector */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Statistics</h1>
          <p className="text-sm text-muted-foreground">
            Your water usage and savings overview
          </p>
        </div>
        <WeekSelector
          weekLabel={getWeekLabel(weekOffset)}
          onPrevious={() => setWeekOffset((prev) => prev + 1)}
          onNext={() => setWeekOffset((prev) => Math.max(0, prev - 1))}
          canGoNext={weekOffset > 0}
        />
      </div>

      {/* Hero Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          title="Water Saved This Week"
          value={`${(apiStats?.saved_gal ?? 127).toFixed(0)} gal`}
          subtitle="vs. Bay Area average"
          trend="up"
          trendLabel={`${(apiStats?.saved_pct ?? 23).toFixed(0)}% less than neighbors`}
          icon={<Droplets className="h-5 w-5 text-primary" />}
          variant="success"
        />
        <StatCard
          title="Estimated Savings"
          value={`$${(apiStats?.saved_usd ?? 4.2).toFixed(2)}`}
          subtitle={`$${((apiStats?.saved_usd ?? 4.2) * 4.3).toFixed(2)} projected this month`}
          icon={<DollarSign className="h-5 w-5 text-primary" />}
        />
      </div>

      {/* Usage Comparison Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Your Usage vs. Bay Area Average</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={usageBarData} barGap={2}>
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
                  unit=" gal"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #B7E4C7",
                    borderRadius: "8px",
                  }}
                />
                <Legend />
                <Bar
                  dataKey="yours"
                  name="Your Usage"
                  fill="#2D6A4F"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="average"
                  name="Bay Area Avg"
                  fill="#B7E4C7"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Soil Moisture Trends Line Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Soil Moisture Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={moistureTrendsData}>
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
                <Legend />
                <Line
                  type="monotone"
                  dataKey="frontLawn"
                  name="Front Lawn"
                  stroke="#2D6A4F"
                  strokeWidth={2}
                  dot={{ fill: "#2D6A4F", strokeWidth: 0, r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="backyard"
                  name="Backyard"
                  stroke="#40916C"
                  strokeWidth={2}
                  dot={{ fill: "#40916C", strokeWidth: 0, r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="gardenBed"
                  name="Garden Bed"
                  stroke="#52B788"
                  strokeWidth={2}
                  dot={{ fill: "#52B788", strokeWidth: 0, r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="pottedPlants"
                  name="Potted Plants"
                  stroke="#74C69D"
                  strokeWidth={2}
                  dot={{ fill: "#74C69D", strokeWidth: 0, r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Stat Chips Row */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <CloudOff className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-lg font-bold text-foreground">{apiStats?.skipped_events ?? 3}</p>
              <p className="text-xs text-muted-foreground">Watering events skipped</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/20">
              <TrendingDown className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-lg font-bold text-foreground">{(apiStats?.saved_pct ?? 43).toFixed(0)}%</p>
              <p className="text-xs text-muted-foreground">Below avg usage</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/20">
              <Award className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-lg font-bold text-foreground">{zoneWinner}</p>
              <p className="text-xs text-muted-foreground">Saved most water</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Event Log Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Weekly Event Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Day</TableHead>
                  <TableHead>Zone</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead className="text-right">Gallons</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {eventLog.map((event, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{event.day}</TableCell>
                    <TableCell>{event.zone}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          event.action === "Watered"
                            ? "border-accent text-accent bg-accent/10"
                            : "border-blue-500 text-blue-500 bg-blue-50"
                        )}
                      >
                        {event.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {event.reason}
                    </TableCell>
                    <TableCell className="text-right">
                      {event.gallons > 0 ? `${event.gallons} gal` : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
