"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SensorBadge, WifiSignal } from "@/components/garden/sensor-badge"
import { Home, DollarSign, Cpu, Bell, Sparkles, Plus, Pencil, Trash2, Check, X } from "lucide-react"
import { zones } from "@/lib/data"
import {
  getCurrentRecommendationContext,
  getZones,
  queryPlantCare,
  sendSprinklerCommand,
  type KnowledgeQueryResult,
  type RecommendationContext,
  type ZoneStatus,
} from "@/lib/api"

export function SettingsPage() {
  const [yardSize, setYardSize] = useState("2500")
  const [monthlyBill, setMonthlyBill] = useState("85")
  const [outdoorPercent, setOutdoorPercent] = useState(40)
  const [utilityRate, setUtilityRate] = useState("0.007")
  const [utilityProvider, setUtilityProvider] = useState("ebmud")
  const [ollamaUrl, setOllamaUrl] = useState("http://localhost:11434")
  const [selectedModel, setSelectedModel] = useState("llama3:8b")
  const [connectionStatus, setConnectionStatus] = useState<"idle" | "testing" | "success" | "error">("idle")
  const [recommendationContext, setRecommendationContext] = useState<RecommendationContext | null>(null)
  const [contextError, setContextError] = useState("")
  const [plantQuery, setPlantQuery] = useState("How often should I water tomatoes in Bay Area summer?")
  const [queryResult, setQueryResult] = useState<KnowledgeQueryResult | null>(null)
  const [queryLoading, setQueryLoading] = useState(false)
  const [sprinklerZone, setSprinklerZone] = useState("Front Lawn")
  const [sprinklerDuration, setSprinklerDuration] = useState("10")
  const [dryRun, setDryRun] = useState(true)
  const [automationResult, setAutomationResult] = useState("")
  const [zonesLoading, setZonesLoading] = useState(false)
  const [zonesError, setZonesError] = useState("")
  const [liveZones, setLiveZones] = useState<ZoneStatus[]>([])

  // Notifications
  const [dryAlert, setDryAlert] = useState(true)
  const [rainSkipAlert, setRainSkipAlert] = useState(true)
  const [weeklyReport, setWeeklyReport] = useState(true)

  const testConnection = async () => {
    setConnectionStatus("testing")
    setContextError("")
    try {
      const context = await getCurrentRecommendationContext()
      setRecommendationContext(context)
      setConnectionStatus("success")
      setTimeout(() => setConnectionStatus("idle"), 3000)
    } catch (error) {
      setConnectionStatus("error")
      setContextError((error as Error).message)
      setTimeout(() => setConnectionStatus("idle"), 3000)
    }
  }

  const runPlantCareQuery = async () => {
    setQueryLoading(true)
    try {
      const result = await queryPlantCare({ query: plantQuery, top_k: 5 })
      setQueryResult(result)
    } catch (error) {
      setQueryResult({
        answer: `Query failed: ${(error as Error).message}`,
        citations: [],
      })
    } finally {
      setQueryLoading(false)
    }
  }

  const sendSprinkler = async () => {
    try {
      const result = await sendSprinklerCommand({
        zone_label: sprinklerZone,
        duration_min: Number(sprinklerDuration),
        dry_run: dryRun,
      })
      setAutomationResult(`${result.status.toUpperCase()}: ${result.reason}`)
    } catch (error) {
      setAutomationResult(`FAILED: ${(error as Error).message}`)
    }
  }

  useEffect(() => {
    async function loadZones() {
      setZonesLoading(true)
      setZonesError("")
      try {
        setLiveZones(await getZones())
      } catch (error) {
        setZonesError((error as Error).message)
        setLiveZones([])
      } finally {
        setZonesLoading(false)
      }
    }
    loadZones()
  }, [])

  const zonesForUi = useMemo(() => {
    if (liveZones.length > 0) return liveZones
    return zones.map((zone) => ({
      sensor_id: zone.id,
      zone_label: zone.name,
      plant_type: zone.plantType,
      area_sq_ft: 50,
      root_depth_in: 6,
      flow_rate_l_min: 7.6,
      latest_moisture_pct: zone.moisture,
      latest_battery_pct: null,
      latest_timestamp: null,
    }))
  }, [liveZones])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Configure your Garden Grower preferences
        </p>
      </div>

      {/* My Yard Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Home className="h-4 w-4" />
            My Yard
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="yard-size">Yard Size (sq ft)</Label>
            <Input
              id="yard-size"
              type="number"
              value={yardSize}
              onChange={(e) => setYardSize(e.target.value)}
              placeholder="Enter yard size"
            />
          </div>

          <div className="space-y-2">
            <Label>Zones ({zonesForUi.length})</Label>
            <div className="space-y-2">
              {zonesForUi.map((zone) => (
                <div
                  key={zone.sensor_id}
                  className="flex items-center justify-between rounded-lg border border-border p-3"
                >
                  <div>
                    <p className="font-medium text-foreground">{zone.zone_label}</p>
                    <p className="text-xs text-muted-foreground">
                      Sensor {zone.sensor_id} - {zone.plant_type}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Pencil className="h-4 w-4" />
                      <span className="sr-only">Edit {zone.zone_label}</span>
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Delete {zone.zone_label}</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            {zonesLoading ? <p className="text-xs text-muted-foreground">Loading zones...</p> : null}
            {zonesError ? <p className="text-xs text-destructive">{zonesError}</p> : null}
            <Button variant="outline" className="w-full gap-2">
              <Plus className="h-4 w-4" />
              Add Zone
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Water & Billing Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <DollarSign className="h-4 w-4" />
            Water & Billing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="monthly-bill">Monthly Water Bill ($)</Label>
            <Input
              id="monthly-bill"
              type="number"
              value={monthlyBill}
              onChange={(e) => setMonthlyBill(e.target.value)}
              placeholder="Enter monthly bill"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Outdoor Water Usage (%)</Label>
              <span className="text-sm font-semibold text-primary">
                {outdoorPercent}%
              </span>
            </div>
            <Slider
              value={[outdoorPercent]}
              onValueChange={([value]) => setOutdoorPercent(value)}
              max={80}
              min={10}
              step={5}
            />
            <p className="text-xs text-muted-foreground">
              Percentage of water bill attributed to outdoor irrigation
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="utility-rate">Utility Rate ($/gallon)</Label>
            <Input
              id="utility-rate"
              type="number"
              step="0.001"
              value={utilityRate}
              onChange={(e) => setUtilityRate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Utility Provider</Label>
            <Select value={utilityProvider} onValueChange={setUtilityProvider}>
              <SelectTrigger>
                <SelectValue placeholder="Select provider" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ebmud">EBMUD</SelectItem>
                <SelectItem value="sfpuc">SFPUC</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Sensors Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Cpu className="h-4 w-4" />
            Sensors
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {zonesForUi.map((zone) => (
            <div
              key={zone.sensor_id}
              className="flex items-center justify-between rounded-lg border border-border p-3"
            >
              <div>
                <p className="font-medium text-foreground">{zone.zone_label}</p>
                <p className="text-xs text-muted-foreground">ID: {zone.sensor_id}</p>
              </div>
              <div className="flex items-center gap-4">
                <SensorBadge
                  status={zone.latest_timestamp ? "online" : "offline"}
                  battery={zone.latest_battery_pct ?? undefined}
                />
                <WifiSignal strength={zone.latest_timestamp ? 88 : 0} />
              </div>
            </div>
          ))}
          <Button variant="outline" className="w-full gap-2">
            <Plus className="h-4 w-4" />
            Add Sensor
          </Button>
        </CardContent>
      </Card>

      {/* Notifications Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="h-4 w-4" />
            Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Dry Zone Alerts</p>
              <p className="text-xs text-muted-foreground">
                Alert when a zone moisture is critically low
              </p>
            </div>
            <Switch checked={dryAlert} onCheckedChange={setDryAlert} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Rain Skip Notifications</p>
              <p className="text-xs text-muted-foreground">
                Notify when watering is skipped due to rain
              </p>
            </div>
            <Switch checked={rainSkipAlert} onCheckedChange={setRainSkipAlert} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Weekly Savings Report</p>
              <p className="text-xs text-muted-foreground">
                Receive a summary of your water savings
              </p>
            </div>
            <Switch checked={weeklyReport} onCheckedChange={setWeeklyReport} />
          </div>
        </CardContent>
      </Card>

      {/* AI Model Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4" />
            AI Model
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ollama-url">Ollama Server URL</Label>
            <Input
              id="ollama-url"
              type="url"
              value={ollamaUrl}
              onChange={(e) => setOllamaUrl(e.target.value)}
              placeholder="http://localhost:11434"
            />
          </div>

          <div className="space-y-2">
            <Label>Model</Label>
            <Select value={selectedModel} onValueChange={setSelectedModel}>
              <SelectTrigger>
                <SelectValue placeholder="Select model" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="llama3:8b">llama3:8b</SelectItem>
                <SelectItem value="mistral:7b">mistral:7b</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={testConnection}
              disabled={connectionStatus === "testing"}
              className="gap-2"
            >
              {connectionStatus === "testing" ? (
                "Testing..."
              ) : connectionStatus === "success" ? (
                <>
                  <Check className="h-4 w-4 text-accent" />
                  Connected
                </>
              ) : connectionStatus === "error" ? (
                <>
                  <X className="h-4 w-4 text-destructive" />
                  Failed
                </>
              ) : (
                "Test Connection"
              )}
            </Button>
            {connectionStatus === "success" && (
              <span className="text-sm text-accent">Connection successful!</span>
            )}
            {connectionStatus === "error" && (
              <span className="text-sm text-destructive">Connection failed.</span>
            )}
          </div>
          {contextError ? (
            <p className="text-xs text-destructive">{contextError}</p>
          ) : null}
          {recommendationContext ? (
            <div className="rounded-lg border border-border bg-secondary/30 p-3 text-xs text-muted-foreground">
              <p>Weather source: {recommendationContext.weather_source}</p>
              <p>ET0: {recommendationContext.et0_in_day} in/day</p>
              <p>Forecast rain: {recommendationContext.precip_forecast_in} in</p>
              <p>
                LLM used: {String(recommendationContext.llm_used)} | Fallback:{" "}
                {String(recommendationContext.llm_fallback_used)}
              </p>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Plant Care Assistant (RAG) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4" />
            Plant Care Assistant (RAG)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="plant-query">Question</Label>
            <Input
              id="plant-query"
              value={plantQuery}
              onChange={(e) => setPlantQuery(e.target.value)}
              placeholder="Ask maintenance question..."
            />
          </div>
          <Button onClick={runPlantCareQuery} disabled={queryLoading}>
            {queryLoading ? "Searching..." : "Query Knowledge Base"}
          </Button>
          {queryResult ? (
            <div className="space-y-2 rounded-lg border border-border bg-secondary/30 p-3 text-sm">
              <p className="text-foreground">{queryResult.answer}</p>
              <div className="space-y-1">
                {queryResult.citations.map((citation) => (
                  <p key={`${citation.source_id}-${citation.score}`} className="text-xs text-muted-foreground">
                    [{citation.title}] score={citation.score} - {citation.snippet}
                  </p>
                ))}
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Home Assistant Sprinkler Control */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Cpu className="h-4 w-4" />
            Sprinkler Command
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label>Zone</Label>
            <Select value={sprinklerZone} onValueChange={setSprinklerZone}>
              <SelectTrigger>
                <SelectValue placeholder="Select zone" />
              </SelectTrigger>
              <SelectContent>
                {zonesForUi.map((zone) => (
                  <SelectItem key={zone.sensor_id} value={zone.zone_label}>
                    {zone.zone_label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sprinkler-duration">Duration (minutes)</Label>
            <Input
              id="sprinkler-duration"
              type="number"
              min="1"
              max="60"
              value={sprinklerDuration}
              onChange={(e) => setSprinklerDuration(e.target.value)}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Dry-run mode</p>
              <p className="text-xs text-muted-foreground">Keep enabled until HA is fully configured.</p>
            </div>
            <Switch checked={dryRun} onCheckedChange={setDryRun} />
          </div>
          <Button onClick={sendSprinkler}>Send Command</Button>
          {automationResult ? <p className="text-xs text-muted-foreground">{automationResult}</p> : null}
        </CardContent>
      </Card>
    </div>
  )
}
