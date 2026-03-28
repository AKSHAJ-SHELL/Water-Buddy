# Garden Grower Architecture Sketch

```mermaid
flowchart LR
  esp32[ESP32_MoistureSensors] -->|POST /api/readings| api[FastAPI_Backend]
  weatherCimis[CIMIS_API] --> weatherService[WeatherFusionService]
  weatherOpen[OpenWeather_API] --> weatherService
  weatherService --> api

  api --> db[(SQLite garden_grower.db)]
  db --> recEngine[DeterministicIrrigationEngine]
  recEngine --> recCtx[RecommendationContext]

  recCtx --> ollama[Ollama_LLM]
  ollama --> recCtx

  recCtx --> schedEndpoint["/api/schedule/weekly"]
  recCtx --> recEndpoint["/api/recommendations/current"]
  db --> statsEndpoint["/api/stats/weekly"]

  docs[PlantCareDocs OCR_Text] --> ragIngest["/api/knowledge/ingest"]
  ragIngest --> kb[(KnowledgeStore JSON)]
  kb --> ragQuery["/api/knowledge/query"]

  recCtx --> autoEndpoint["/api/automation/sprinkler"]
  autoEndpoint --> safety[SafetyPolicyChecks]
  safety -->|dry_run or send| homeAssistant[HomeAssistant_Service]

  web[Next.js Frontend_web] --> schedEndpoint
  web --> recEndpoint
  web --> statsEndpoint
  web --> ragQuery
  web --> autoEndpoint
  web --> onboarding["/api/onboarding + /api/zones"]
```

## Control Principles

- Deterministic irrigation math is authoritative; LLM only explains.
- Weather outages degrade to cached/fallback weather, not hard failure.
- Automation is blocked on stale sensor data and high rain forecast.
- Home Assistant commands should start in `dry_run` mode before live send.
