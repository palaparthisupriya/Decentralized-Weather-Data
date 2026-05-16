import { WeatherRequested, WeatherReported } from "../../generated/WeatherOracle/WeatherOracle"
import { WeatherReport } from "../../generated/schema"

export function handleWeatherRequested(event: WeatherRequested): void {
  let entity = WeatherReport.load(event.params.requestId.toHex())

  if (!entity) {
    entity = new WeatherReport(event.params.requestId.toHex())
    entity.city = event.params.city
    entity.temperature = BigInt.fromI32(0) // Default
    entity.description = "" // Default
    entity.timestamp = event.block.timestamp
    entity.requester = event.params.requester
    entity.save()
  }
}

export function handleWeatherReported(event: WeatherReported): void {
  let entity = WeatherReport.load(event.params.requestId.toHex())

  if (!entity) {
    entity = new WeatherReport(event.params.requestId.toHex())
    entity.requester = Bytes.empty() // Should have been set in WeatherRequested
  }

  entity.city = event.params.city
  entity.temperature = event.params.temperature
  entity.description = event.params.description
  entity.timestamp = event.params.timestamp
  
  entity.save()
}
