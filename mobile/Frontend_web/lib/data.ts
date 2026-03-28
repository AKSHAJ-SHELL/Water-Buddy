// Dummy data for Garden Grower app - Bay Area context

export const zones = [
  { id: "front-lawn", name: "Front Lawn", moisture: 28, lastUpdated: "5 min ago", plantType: "Grass", fieldCapacity: 60 },
  { id: "backyard", name: "Backyard", moisture: 41, lastUpdated: "5 min ago", plantType: "Mixed Grass", fieldCapacity: 55 },
  { id: "garden-bed", name: "Garden Bed", moisture: 19, lastUpdated: "3 min ago", plantType: "Vegetables", fieldCapacity: 65 },
  { id: "potted-plants", name: "Potted Plants", moisture: 72, lastUpdated: "2 min ago", plantType: "Succulents", fieldCapacity: 40 },
]

export const zoneColors: Record<string, string> = {
  "front-lawn": "#2D6A4F",
  "backyard": "#40916C",
  "garden-bed": "#52B788",
  "potted-plants": "#74C69D",
}

export const weatherForecast = [
  { day: "Mon", icon: "sun" as const, high: 72, hasRain: false },
  { day: "Tue", icon: "rain" as const, high: 65, hasRain: true },
  { day: "Wed", icon: "partly-cloudy" as const, high: 68, hasRain: false },
  { day: "Thu", icon: "sun" as const, high: 74, hasRain: false },
  { day: "Fri", icon: "sun" as const, high: 76, hasRain: false },
  { day: "Sat", icon: "partly-cloudy" as const, high: 71, hasRain: false },
  { day: "Sun", icon: "cloud" as const, high: 67, hasRain: false },
]

export const nextWatering = {
  zone: "Garden Bed",
  time: "6:00 AM",
  duration: "15 min",
  day: "Tomorrow",
}

export const scheduleEvents = [
  {
    id: "1",
    zoneId: "garden-bed",
    zoneName: "Garden Bed",
    day: "Mon",
    startTime: "6:00 AM",
    duration: 15,
    gallons: 12,
    reason: "Soil at 19% — below 30% threshold",
    aiExplanation: "Based on current soil moisture readings of 19%, which is significantly below the optimal 30% threshold for vegetables, I recommend watering this zone. The evapotranspiration rate (ET₀) today is 0.18 in/day, and with clear skies expected, moisture levels will continue to decline without intervention. Recommended water volume: 12 gallons over 15 minutes for optimal soil penetration.",
    completed: false,
  },
  {
    id: "2",
    zoneId: "front-lawn",
    zoneName: "Front Lawn",
    day: "Mon",
    startTime: "6:30 AM",
    duration: 20,
    gallons: 18,
    reason: "ET₀ high today (0.21 in/day)",
    aiExplanation: "Today's evapotranspiration rate is elevated at 0.21 inches/day due to high temperatures (forecast: 72°F) and low humidity (35%). The front lawn currently sits at 28% moisture, approaching the critical threshold. To maintain healthy grass coverage and prevent drought stress, scheduling 20 minutes of irrigation in the early morning will provide adequate replenishment while minimizing evaporation loss.",
    completed: false,
  },
  {
    id: "3",
    zoneId: "backyard",
    zoneName: "Backyard",
    day: "Tue",
    startTime: "Skipped",
    duration: 0,
    gallons: 0,
    reason: "Rain expected — watering skipped",
    aiExplanation: "Weather forecast indicates 0.4 inches of rainfall expected Tuesday. This natural precipitation will adequately replenish soil moisture in the backyard zone, currently at 41%. Skipping scheduled irrigation saves an estimated 15 gallons and $0.11 on your water bill.",
    completed: true,
    skipped: true,
  },
  {
    id: "4",
    zoneId: "garden-bed",
    zoneName: "Garden Bed",
    day: "Wed",
    startTime: "6:00 AM",
    duration: 12,
    gallons: 10,
    reason: "Post-rain moisture check — needs top-up",
    aiExplanation: "Following Tuesday's rainfall, soil sensors indicate the garden bed received less moisture than anticipated due to canopy interception from tomato plants. Current reading: 35%. Scheduling a brief 12-minute top-up to ensure consistent moisture for vegetable growth.",
    completed: false,
  },
  {
    id: "5",
    zoneId: "front-lawn",
    zoneName: "Front Lawn",
    day: "Thu",
    startTime: "6:15 AM",
    duration: 25,
    gallons: 22,
    reason: "Hot day forecast — preemptive hydration",
    aiExplanation: "Thursday forecast shows temperatures reaching 74°F with full sun exposure. Front lawn faces south and experiences high evapotranspiration. Pre-watering in early morning hours ensures grass resilience through peak heat.",
    completed: false,
  },
]

export const weeklyUsageData = [
  { day: "Mon", yours: 30, average: 52 },
  { day: "Tue", yours: 0, average: 48 },
  { day: "Wed", yours: 10, average: 50 },
  { day: "Thu", yours: 22, average: 55 },
  { day: "Fri", yours: 18, average: 51 },
  { day: "Sat", yours: 25, average: 58 },
  { day: "Sun", yours: 22, average: 54 },
]

export const moistureTrendsData = [
  { day: "Mon", frontLawn: 35, backyard: 48, gardenBed: 28, pottedPlants: 65 },
  { day: "Tue", frontLawn: 28, backyard: 41, gardenBed: 19, pottedPlants: 58 },
  { day: "Wed", frontLawn: 45, backyard: 55, gardenBed: 42, pottedPlants: 72 },
  { day: "Thu", frontLawn: 38, backyard: 48, gardenBed: 35, pottedPlants: 68 },
  { day: "Fri", frontLawn: 32, backyard: 42, gardenBed: 28, pottedPlants: 62 },
  { day: "Sat", frontLawn: 28, backyard: 38, gardenBed: 22, pottedPlants: 55 },
  { day: "Sun", frontLawn: 42, backyard: 52, gardenBed: 45, pottedPlants: 72 },
]

export const eventLog = [
  { day: "Mon", zone: "Garden Bed", action: "Watered", reason: "Below threshold", gallons: 12 },
  { day: "Mon", zone: "Front Lawn", action: "Watered", reason: "High ET₀", gallons: 18 },
  { day: "Tue", zone: "Backyard", action: "Skipped", reason: "Rain expected", gallons: 0 },
  { day: "Tue", zone: "Front Lawn", action: "Skipped", reason: "Rain expected", gallons: 0 },
  { day: "Wed", zone: "Garden Bed", action: "Watered", reason: "Post-rain top-up", gallons: 10 },
  { day: "Thu", zone: "Front Lawn", action: "Watered", reason: "Hot day prep", gallons: 22 },
  { day: "Fri", zone: "Backyard", action: "Watered", reason: "Below threshold", gallons: 18 },
  { day: "Sat", zone: "Garden Bed", action: "Watered", reason: "Scheduled", gallons: 12 },
  { day: "Sat", zone: "Potted Plants", action: "Watered", reason: "Scheduled", gallons: 8 },
  { day: "Sun", zone: "Front Lawn", action: "Watered", reason: "Scheduled", gallons: 22 },
]

export const sensors = [
  { id: "SNS-001", zone: "Front Lawn", battery: 85, wifiStrength: 92, lastPing: "2 min ago" },
  { id: "SNS-002", zone: "Backyard", battery: 72, wifiStrength: 78, lastPing: "3 min ago" },
  { id: "SNS-003", zone: "Garden Bed", battery: 45, wifiStrength: 88, lastPing: "1 min ago" },
  { id: "SNS-004", zone: "Potted Plants", battery: 91, wifiStrength: 95, lastPing: "30 sec ago" },
]

export const zoneHistoricalEvents = {
  "front-lawn": [
    { date: "Mar 17", duration: 20, gallons: 18, reason: "High ET₀" },
    { date: "Mar 15", duration: 25, gallons: 22, reason: "Hot day prep" },
    { date: "Mar 13", duration: 18, gallons: 16, reason: "Below threshold" },
    { date: "Mar 10", duration: 20, gallons: 18, reason: "Scheduled" },
  ],
  "backyard": [
    { date: "Mar 16", duration: 15, gallons: 12, reason: "Below threshold" },
    { date: "Mar 13", duration: 0, gallons: 0, reason: "Rain — skipped" },
    { date: "Mar 11", duration: 18, gallons: 15, reason: "Scheduled" },
    { date: "Mar 8", duration: 20, gallons: 18, reason: "Hot day prep" },
  ],
  "garden-bed": [
    { date: "Mar 18", duration: 15, gallons: 12, reason: "Below 30% threshold" },
    { date: "Mar 16", duration: 12, gallons: 10, reason: "Post-rain top-up" },
    { date: "Mar 14", duration: 15, gallons: 12, reason: "Scheduled" },
    { date: "Mar 12", duration: 10, gallons: 8, reason: "Below threshold" },
  ],
  "potted-plants": [
    { date: "Mar 17", duration: 5, gallons: 3, reason: "Scheduled" },
    { date: "Mar 14", duration: 5, gallons: 3, reason: "Scheduled" },
    { date: "Mar 11", duration: 5, gallons: 3, reason: "Scheduled" },
    { date: "Mar 8", duration: 5, gallons: 3, reason: "Scheduled" },
  ],
}

export const zoneMoistureHistory = {
  "front-lawn": [
    { day: "Mon", moisture: 35 },
    { day: "Tue", moisture: 28 },
    { day: "Wed", moisture: 45 },
    { day: "Thu", moisture: 38 },
    { day: "Fri", moisture: 32 },
    { day: "Sat", moisture: 28 },
    { day: "Sun", moisture: 42 },
  ],
  "backyard": [
    { day: "Mon", moisture: 48 },
    { day: "Tue", moisture: 41 },
    { day: "Wed", moisture: 55 },
    { day: "Thu", moisture: 48 },
    { day: "Fri", moisture: 42 },
    { day: "Sat", moisture: 38 },
    { day: "Sun", moisture: 52 },
  ],
  "garden-bed": [
    { day: "Mon", moisture: 28 },
    { day: "Tue", moisture: 19 },
    { day: "Wed", moisture: 42 },
    { day: "Thu", moisture: 35 },
    { day: "Fri", moisture: 28 },
    { day: "Sat", moisture: 22 },
    { day: "Sun", moisture: 45 },
  ],
  "potted-plants": [
    { day: "Mon", moisture: 65 },
    { day: "Tue", moisture: 58 },
    { day: "Wed", moisture: 72 },
    { day: "Thu", moisture: 68 },
    { day: "Fri", moisture: 62 },
    { day: "Sat", moisture: 55 },
    { day: "Sun", moisture: 72 },
  ],
}
