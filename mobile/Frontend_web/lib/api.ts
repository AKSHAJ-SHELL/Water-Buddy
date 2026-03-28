export type Reading = {
  sensor_id: string
  zone_label: string
  moisture_pct: number
  battery_pct: number
  quality_flag: string
  timestamp: string
}

export type WeeklySchedule = {
  schedule: { zone: string; day: string; duration_min: number; reason: string }[]
  weekly_gallons_needed: number
  estimated_savings_vs_baseline: number
  llm_used: boolean
  llm_fallback_used: boolean
}

export type WeeklyStats = {
  week_start: string
  baseline_gal: number
  actual_gal: number
  saved_gal: number
  saved_pct: number
  saved_usd: number
  skipped_events: number
  skipped_days: string[]
  zone_breakdown: Record<string, number>
}

export type ZoneStatus = {
  sensor_id: string
  zone_label: string
  plant_type: string
  area_sq_ft: number
  root_depth_in: number
  flow_rate_l_min: number
  latest_moisture_pct: number | null
  latest_battery_pct: number | null
  latest_timestamp: string | null
}

export type RecommendationContext = {
  generated_at: string
  weather_source: string
  et0_in_day: number
  precip_forecast_in: number
  zone_moisture: Record<string, number>
  deterministic_schedule: { zone: string; day: string; duration_min: number; reason: string }[]
  llm_schedule: { zone: string; day: string; duration_min: number; reason: string }[]
  llm_used: boolean
  llm_fallback_used: boolean
  warnings: string[]
}

export type KnowledgeCitation = {
  source_id: string
  title: string
  url?: string | null
  score: number
  snippet: string
}

export type KnowledgeQueryResult = {
  answer: string
  citations: KnowledgeCitation[]
}

export type SprinklerCommandResult = {
  status: "dry_run" | "sent" | "blocked"
  reason: string
  zone_label: string
  duration_min: number
  command_payload: Record<string, unknown>
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api"

export function slugifyZone(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
}

export async function getLatestReadings(): Promise<Reading[]> {
  const response = await fetch(`${API_BASE_URL}/readings/latest`, { cache: "no-store" })
  if (!response.ok) throw new Error("Failed to load readings")
  return response.json()
}

export async function getWeeklySchedule(): Promise<WeeklySchedule> {
  const response = await fetch(`${API_BASE_URL}/schedule/weekly`, { cache: "no-store" })
  if (!response.ok) throw new Error("Failed to load schedule")
  return response.json()
}

export async function getWeeklyStats(): Promise<WeeklyStats> {
  const response = await fetch(`${API_BASE_URL}/stats/weekly`, { cache: "no-store" })
  if (!response.ok) throw new Error("Failed to load stats")
  return response.json()
}

export async function getZones(): Promise<ZoneStatus[]> {
  const response = await fetch(`${API_BASE_URL}/zones`, { cache: "no-store" })
  if (!response.ok) throw new Error("Failed to load zones")
  return response.json()
}

export async function getCurrentRecommendationContext(): Promise<RecommendationContext> {
  const response = await fetch(`${API_BASE_URL}/recommendations/current`, { cache: "no-store" })
  if (!response.ok) throw new Error("Failed to load recommendation context")
  return response.json()
}

export async function recomputeWeeklySchedule(): Promise<WeeklySchedule> {
  const response = await fetch(`${API_BASE_URL}/schedule/recompute`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  })
  if (!response.ok) throw new Error("Failed to recompute schedule")
  return response.json()
}

export async function saveOnboarding(payload: {
  zip_code: string
  monthly_bill_usd: number
  outdoor_bill_pct: number
  water_rate_per_gallon: number
}): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/onboarding`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error("Failed to save onboarding profile")
}

export async function queryPlantCare(payload: {
  query: string
  top_k?: number
}): Promise<KnowledgeQueryResult> {
  const response = await fetch(`${API_BASE_URL}/knowledge/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: payload.query, top_k: payload.top_k ?? 5 }),
  })
  if (!response.ok) throw new Error("Failed to query plant-care knowledge base")
  return response.json()
}

export async function sendSprinklerCommand(payload: {
  zone_label: string
  duration_min: number
  dry_run: boolean
}): Promise<SprinklerCommandResult> {
  const response = await fetch(`${API_BASE_URL}/automation/sprinkler`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error("Failed to send sprinkler command")
  return response.json()
}
