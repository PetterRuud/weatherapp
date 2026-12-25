/**
 * GET /api/openweather?lat=…&lon=…: OpenWeather's current weather, fetched here so the API key
 * never reaches the browser. Everything else on the site is a static file.
 */

const OPENWEATHER_URL = "https://api.openweathermap.org/data/2.5/weather";
/** OpenWeather updates every 10 minutes, so asking more often only spends quota. */
const MAX_AGE_SECONDS = 600;

/** Two decimals is about 1 km: plenty for weather, and neighbours share a cached answer. */
function coordinate(value: string | null, limit: number): string | undefined {
  if (!value?.trim()) return undefined;
  const number = Number(value);
  return Math.abs(number) <= limit ? number.toFixed(2) : undefined;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/openweather") return new Response("Not found", { status: 404 });
    if (request.method !== "GET") {
      return new Response("Method not allowed", { status: 405, headers: { Allow: "GET" } });
    }

    const lat = coordinate(url.searchParams.get("lat"), 90);
    const lon = coordinate(url.searchParams.get("lon"), 180);
    if (!lat || !lon) return new Response("Bad lat or lon", { status: 400 });

    const cacheKey = `${url.origin}${url.pathname}?lat=${lat}&lon=${lon}`;
    const cached = await caches.default.match(cacheKey);
    if (cached) return cached;

    const query = new URLSearchParams({
      lat,
      lon,
      units: "metric",
      lang: "no",
      appid: env.OPENWEATHER_KEY,
    });
    let upstream: Response;
    try {
      upstream = await fetch(`${OPENWEATHER_URL}?${query.toString()}`, {
        signal: AbortSignal.timeout(10_000),
      });
    } catch (error) {
      // The name only ("TimeoutError"): a message could contain the URL, and with it the key.
      const reason = error instanceof Error ? error.name : "unknown";
      console.error(JSON.stringify({ message: "OpenWeather did not answer", reason }));
      return new Response("OpenWeather did not answer", { status: 502 });
    }
    if (!upstream.ok) {
      console.error(JSON.stringify({ message: "OpenWeather failed", status: upstream.status }));
      return new Response("OpenWeather failed", { status: 502 });
    }

    const response = new Response(upstream.body, {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": `public, max-age=${MAX_AGE_SECONDS}`,
      },
    });
    ctx.waitUntil(caches.default.put(cacheKey, response.clone()));
    return response;
  },
} satisfies ExportedHandler<Env>;
