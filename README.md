# Hvordan er været for faen

A weather app that asks three weather services about the weather and lets them argue about it.

- **Yr** (MET Norway), no key needed
- **OpenWeather**, through a small Worker (`worker/index.ts`) that keeps the API key off the page
- **Open-Meteo**, no key needed

The sources vote on the weather (a tie goes to the worst weather) and average the temperature.
The Krangelmeter shows how much they disagree. The coldest source is labelled the pessimist,
the warmest the optimist.

The **Langtid** tab (`#langtid`) shows up to 16 days. Yr and three global models (ECMWF, GFS
and ICON, all through Open-Meteo) vote on each day the same way, and each day's bar has a dot
per forecaster so you can see where they start to disagree.

## Develop

Uses [Vite+](https://viteplus.dev) and pnpm.

```sh
cp .env.example .env.local   # add your OpenWeather key
vp install
vp build && pnpm dev:worker  # the Worker on :8791; without it OpenWeather shows an error
vp dev                       # in a second terminal
vp check                     # format, lint, type check
vp build
```
