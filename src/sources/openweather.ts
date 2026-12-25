import { getJson, type Condition, type Source } from "./types";

// https://openweathermap.org/current
interface Current {
  name: string;
  main: { temp: number };
  wind: { speed: number };
  weather: { id: number; description: string }[];
  sys: { sunrise: number; sunset: number };
  /** Offset from UTC in seconds. */
  timezone: number;
}

// https://openweathermap.org/weather-conditions
function toCondition(id: number): Condition {
  if (id < 300) return "thunder";
  if (id < 600) return "rain";
  if (id < 700) return "snow";
  if (id < 800) return id >= 771 ? "wind" : "fog";
  if (id === 800) return "clear";
  if (id <= 802) return "partly";
  return "cloudy";
}

export const openweather: Source = {
  id: "openweather",
  name: "OpenWeather",
  url: "https://openweathermap.org",
  async fetch({ lat, lon }, signal) {
    // Through our own Worker (worker/index.ts), which adds the API key.
    const url = new URL(`/api/openweather?lat=${lat}&lon=${lon}`, location.origin);
    const data = await getJson<Current>(url.href, signal);
    const weather = data.weather[0];
    return {
      source: "openweather",
      temp: data.main.temp,
      windSpeed: data.wind.speed,
      condition: toCondition(weather?.id ?? 804),
      description: weather?.description ?? "noe",
      sunrise: new Date(data.sys.sunrise * 1000),
      sunset: new Date(data.sys.sunset * 1000),
      place: data.name || undefined,
      utcOffset: data.timezone,
    };
  },
};
