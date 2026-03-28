# Plant Care Sources For RAG

Use trusted California-focused horticulture data sources when ingesting maintenance knowledge:

1. UC Cooperative Extension / UC ANR gardening articles
2. WUCOLS (Water Use Classification of Landscape Species)
3. California Department of Water Resources irrigation guides
4. USDA Plant Hardiness references for Bay Area conditions

## Example Ingest Payload

```json
{
  "source_id": "uc-anr-tomato-care",
  "title": "UC ANR Tomato Irrigation Guidance",
  "url": "https://example.org/uc-anr/tomato-care",
  "raw_text": "Tomatoes in coastal California benefit from deep, infrequent watering..."
}
```

## Query Example

`POST /api/knowledge/query` with:

```json
{
  "query": "How often should I water tomatoes in Bay Area summer?",
  "top_k": 5
}
```
