# Bhoomi Setu — from soil to market, intelligence at every step

An agricultural intelligence and climate-resilience prototype for Uttar Pradesh.
Bhoomi Setu links weather, leaf health, cold storage, mandi prices and logistics into one
explainable decision chain, so a farmer can see when to lift, where to store and where to sell.

> **Prototype, not a live service.** Every price, weather reading, yield, mandi and cold-store
> reading comes from labelled seed data in `lib/data/up.ts` for rabi 2026–27. No Agmarknet, IMD,
> IoT, payment or auth service is connected. Impact figures are model estimates, never field
> measurements — the interface says so wherever a number appears.

## What is inside

| Route | Module | What it does |
| --- | --- | --- |
| `/` | Landing | Animated bridge visual, problem framing, module explorer, interactive scenario console, impact ledger summary, architecture and CTA |
| `/dashboard` | KisanScore brief | Resilience score, five dimensions, baseline vs optimised money, alerts, seven-stage chain |
| `/dashboard/cropvision` | CropVision | On-device leaf colour analysis mapped to a curated disease catalogue, with confidence, symptoms, prevention and next steps |
| `/dashboard/climate` | ClimateGuard | 0–100 Agricultural Climate Risk Score from temperature, rainfall, humidity and growth stage, plus 7-day outlook, irrigation and harvest window |
| `/dashboard/coldchain` | ColdChain Sentinel | Predictive spoilage risk, anomalies, corrective action, live IoT simulation and compressor-fault drill |
| `/dashboard/mandi` | MandiMitra | Net realisation by mandi (price − freight − transit loss), twelve-week trend and price spread |
| `/dashboard/routes` | RuralRoute | Net-profit route optimiser on a Leaflet/OpenStreetMap map: direct hauls vs cold-store holds |
| `/dashboard/twin` | Digital Twin | The whole chain under four scenario toggles (rain delay, disease, storage fault, local glut) and a holding-window slider |
| `/dashboard/impact` | Impact ledger | Aggregate model output across six seeded holdings, plus the evidence a real pilot would have to collect |

Bright and dark themes are both first-class (`components/theme-provider.tsx`, tokens in
`app/globals.css`). The preference is stored in `localStorage`; with no stored preference the app
follows `prefers-color-scheme`.

## Decision engines

Engines are pure TypeScript functions with no UI or network dependency, so they can be unit-tested,
moved to a server or swapped for a Python service without touching the interface.

| File | Engine | Inputs → output |
| --- | --- | --- |
| `lib/engines/climate.ts` | ClimateGuard | district + crop + stage → 0–100 risk score with four weighted factors, alerts, irrigation and harvest advisory |
| `lib/engines/spoilage.ts` | ColdChain Sentinel | facility + crop + temperature/humidity/days → 0–100 spoilage risk, anomalies, corrective action, shelf-life estimate |
| `lib/engines/market.ts` | MandiMitra | origin + crop + quantity → mandis ranked by net realisation (price, freight, transit loss) |
| `lib/engines/routes.ts` | RuralRoute | origin + crop + quantity + hold days → direct and cold-chain routes ranked by net |
| `lib/engines/resilience.ts` | KisanScore | five risk systems → weighted 0–100 resilience score with weakest link |
| `lib/engines/cropvision.ts` | CropVision (demo) | leaf pixels → colour features → candidate condition, confidence, actions |
| `lib/engines/twin.ts` | Digital Twin | farmer profile + scenarios + hold days → seven-stage result, baseline vs optimised money, interventions |

Every score is explainable by construction: each point in the total comes from a named factor with
a visible weight and a sentence describing the evidence.

### Assumptions baked into the models

- Freight: ₹800 per truck + ₹30/km; trucks carry 90 qtl; transit averages 34 km/h plus two hours
  of loading.
- Transit and handling loss scale with the crop's perishability; covered yard time adds loss for
  perishables.
- Cold-store holding applies the crop's post-harvest price drift for up to 45 days; after that,
  storage cost outruns the lift.
- CropVision reads colour-class shares (green, yellow, brown, very dark) on a 256 px canvas in the
  browser and maps them onto a hand-curated catalogue. It is a demonstration classifier, not a
  trained or validated diagnostic model, and the UI says so on every result.

## Stack

- Next.js 16 (App Router, RSC) · React 19 · TypeScript
- Tailwind CSS v4 with semantic tokens for bright/dark themes
- Framer Motion for choreography, Recharts for analytics, Leaflet + OpenStreetMap for the route map
- Lucide icons, Bricolage Grotesque + Manrope + Noto Sans Devanagari (Hindi labels)

## Run locally

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build    # production build
pnpm start    # serve the production build
```

No environment variables or API keys are required for the prototype.

## Project shape

```
app/
  page.tsx                 landing page (server component, composes the engines for the hero)
  dashboard/               layout + nine decision screens
  globals.css              design tokens, motion, Leaflet theming
components/
  landing/                 hero, animated bridge, contour field, capabilities, scenario console
  dashboard/               shell, context, shared cards, journey, money comparison
  cropvision/              scan result card
  maps/                    Leaflet route map
lib/
  data/up.ts               typed seed data: districts, crops, mandis, cold storages, farmers
  engines/                 the seven decision engines
  format.ts, geo.ts        formatting and distance helpers
  modules.ts               module registry used by navigation and the landing page
```

## Scaling path

- **Add a district:** add a record to `DISTRICTS` (with crops, yield factors and weather) — every
  screen, engine and map picks it up. Mandis and cold storages are separate records, matched by
  road distance, so a new market does not need new logic.
- **Swap in live data:** engines take plain inputs. Replacing seed records with Agmarknet price
  feeds, IMD nowcasts, IoT packets or FPO records is an adapter change at the data boundary.
- **Add a crop:** extend `CROPS` with its bands, shelf life, perishability, price drift and growth
  stages, plus a catalogue entry in `CROPS` inside `cropvision.ts`.
- **Hindi and low bandwidth:** Devanagari fonts and bilingual labels are part of the shell; pages
  are server-rendered with no heavy client data layer.

## Limitations

- No authentication, database or persistence: farmer profiles, scenarios and scans live in memory
  for the session.
- Weather, mandi, storage and yield data are illustrative seeds, not published statistics.
- The map uses OpenStreetMap tiles, which require network access at view time.
