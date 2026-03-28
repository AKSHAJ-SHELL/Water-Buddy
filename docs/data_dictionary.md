# Data Dictionary

## `sensor_readings`

- `sensor_id` string: unique sensor hardware ID per zone.
- `zone_id` int: FK to `zones`.
- `moisture_pct` float: 0-100 normalized moisture.
- `battery_pct` int: 0-100 battery signal.
- `timestamp` datetime: sensor observation time.
- `quality_flag` string: `ok` or quality-control fallback flags.

## `weather_daily`

- `date` date: day of weather snapshot.
- `et0_in_day` float: evapotranspiration in inches/day.
- `precip_forecast_in` float: forecast precipitation inches.
- `source` string: `cimis+openweather`, `openweather`, or `fallback`.

## `watering_events`

- `planned_min` float: planned watering duration.
- `gallons_est` float: estimated gallons for event.
- `reason_code` string: scheduling reason code.
