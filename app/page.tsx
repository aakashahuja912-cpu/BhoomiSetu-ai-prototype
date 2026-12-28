import {
  ArrowRight,
  ArrowUpRight,
  CloudRain,
  Cpu,
  Database,
  Layers,
  Server,
  Snowflake,
  TrendingUp,
} from 'lucide-react'
import Link from 'next/link'

import { Capabilities } from '@/components/landing/capabilities'
import { Hero } from '@/components/landing/hero'
import type { BridgeData } from '@/components/landing/setu-bridge'
import { TwinPreview } from '@/components/landing/twin-preview'
import { LogoMark, Wordmark } from '@/components/logo'
import { CountUp, CountUpCompact, Reveal, Stagger, StaggerItem } from '@/components/motion'
import { SiteHeader } from '@/components/site-header'
import { Note } from '@/components/ui/kit'
import { COLD_STORAGES, CROPS, DISTRICTS, FARMERS, MANDIS, rain7d } from '@/lib/data/up'
import { DISEASES } from '@/lib/engines/cropvision'
import { priceBand } from '@/lib/engines/market'
import { DEFAULT_SCENARIOS, runTwin } from '@/lib/engines/twin'
import { inr, signedPct } from '@/lib/format'
import { getServerSession } from '@/lib/session'

export default async function LandingPage() {
  const session = await getServerSession()
  const signedIn = Boolean(session?.user)

  const lead = FARMERS[0]
  const leadTwin = runTwin({ farmer: lead, scenarios: DEFAULT_SCENARIOS })
  const profiles = FARMERS.map((farmer) => runTwin({ farmer, scenarios: DEFAULT_SCENARIOS }))

  const totalGain = profiles.reduce((sum, twin) => sum + twin.gain, 0)
  const avgGainPct = profiles.reduce((sum, twin) => sum + twin.gainPct, 0) / profiles.length
  const bestPct = Math.max(...profiles.map((twin) => twin.gainPct))

  const potato = priceBand('potato')
  const agra = DISTRICTS.find((district) => district.id === 'agra')!
  const agraRain = rain7d(agra)
  const yamuna = COLD_STORAGES.find((storage) => storage.id === 'yamuna-agra')!
  const firozabad = COLD_STORAGES.find((storage) => storage.id === 'shivani-firozabad')!
  const diseaseCount = Object.values(DISEASES)
    .flat()
    .filter((entry) => entry.kind === 'disease').length

  const bridge: BridgeData = {
    nodes: [
      { label: 'Farm', value: `${lead.areaHa} ha potato`, tone: 'muted' },
      { label: 'Crop health', value: 'No stress', tone: 'leaf' },
      {
        label: 'Climate',
        value: `${leadTwin.climate.score}/100`,
        tone: leadTwin.climate.score >= 45 ? 'gold' : 'leaf',
      },
      {
        label: 'Storage',
        value: `${leadTwin.spoilage.risk}/100`,
        tone: leadTwin.spoilage.risk >= 25 ? 'gold' : 'leaf',
      },
      { label: 'Mandi', value: inr(leadTwin.plan.best.priceApplied), tone: 'gold' },
    ],
    net: leadTwin.optimised.net,
    gain: leadTwin.gain,
    gainPct: leadTwin.gainPct,
    route: leadTwin.optimised.label.replace(' then ', ' → ').replace('Store 30 days', 'Store 30d'),
  }

  const tickerItems = [
    ...DISTRICTS.map((district) => {
      const crop = CROPS[district.primaryCrops[0]]
      const twin = runTwin({
        farmer: { ...lead, id: `ticker-${district.id}`, districtId: district.id, crop: crop.id },
        scenarios: DEFAULT_SCENARIOS,
      })
      return `${district.name} · ${crop.name.toLowerCase()} · climate risk ${twin.climate.score}/100 ${twin.climate.level.toLowerCase()}`
    }),
    ...COLD_STORAGES.slice(0, 3).map(
      (storage) =>
        `${storage.name} · ${storage.tempC.toFixed(1)}°C · ${Math.round((storage.usedT / storage.capacityT) * 100)}% full`,
    ),
  ]

  const problemCards = [
    {
      icon: TrendingUp,
      stat: `${inr(potato.min)}–${inr(potato.max)}`,
      label: 'for the same quintal of potato',
      body: `Across ${MANDIS.length} tracked mandis the modal potato price spreads ${potato.spreadPct.toFixed(0)}%. Most farmers only ever see the one nearest to them.`,
    },
    {
      icon: CloudRain,
      stat: `${(agraRain / agra.weather.rainNormal).toFixed(1)}×`,
      label: 'normal rain in Uttar Pradesh’s harvest week',
      body: `${agraRain} mm is forecast against a ${agra.weather.rainNormal} mm normal, landing exactly as the potato crop is ready to lift. Wet lifting means bruising, curing loss and rots in store.`,
    },
    {
      icon: Snowflake,
      stat: `${Math.round((yamuna.usedT / yamuna.capacityT) * 100)}%`,
      label: 'full at the nearest cold room in Uttar Pradesh',
      body: `Yamuna Cold Chain has almost no headroom while Firozabad’s facility sits ${Math.round((100 - (firozabad.usedT / firozabad.capacityT) * 100))}% free. Nobody matching lots to chambers makes the connection.`,
    },
  ]

  const architecture = [
    {
      icon: Layers,
      layer: 'Interface',
      title: 'Mobile-first, bilingual, theme-aware',
      body: 'Next.js 16 App Router with React 19, Tailwind v4 design tokens for bright and dark modes, Framer Motion for purposeful transitions, Recharts for analytics and Leaflet over OpenStreetMap for routes.',
      stack: ['Next.js 16', 'React 19', 'Tailwind v4', 'Framer Motion', 'Recharts', 'Leaflet'],
    },
    {
      icon: Cpu,
      layer: 'Decision engines',
      title: 'Seven explainable engines in pure TypeScript',
      body: 'Climate risk, spoilage, market netting, route optimisation, resilience scoring, the CropVision demo classifier and the twin that orchestrates them. Every score is built from named factors with weights you can inspect.',
      stack: ['ClimateGuard', 'Spoilage', 'MandiMitra', 'RuralRoute', 'KisanScore', 'Twin'],
    },
    {
      icon: Database,
      layer: 'Data contracts',
      title: 'Seed data that swaps for live feeds',
      body: 'Districts, crops, mandis, cold storages and farmer profiles are typed records. Replacing them with Agmarknet price feeds, IMD nowcasts, IoT sensor packets or FPO records is an adapter change, not a redesign.',
      stack: ['9 districts', '5 crops', '16 mandis', '14 cold stores', '6 farm profiles'],
    },
    {
      icon: Server,
      layer: 'Delivery',
      title: 'Static-first shell, interaction on the client',
      body: 'Server-rendered pages carry the reading experience; interactive engines hydrate only where a decision is made. No paid API keys are needed to run the prototype, and it deploys as a standard Next.js app on Vercel.',
      stack: ['RSC shell', 'Client engines', 'Zero-key demo', 'Vercel'],
    },
  ]

  return (
    <div className="relative min-h-svh overflow-x-clip">
      <SiteHeader signedIn={signedIn} />

      <main id="main">
        <Hero
          bridge={bridge}
          stats={[
            { label: 'districts modelled', value: DISTRICTS.length },
            { label: 'mandis tracked', value: MANDIS.length },
            { label: 'cold rooms', value: COLD_STORAGES.length },
            { label: 'crops', value: Object.keys(CROPS).length },
          ]}
        />

        {/* live district ticker */}
        <div className="marquee-shell overflow-hidden bg-brand py-3.5 text-brand-foreground">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
                {tickerItems.map((item) => (
                  <span
                    key={`${copy}-${item}`}
                    className="flex items-center gap-5 px-5 text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap uppercase"
                  >
                    {item}
                    <span className="text-gold" aria-hidden="true">
                      ◆
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* problem */}
        <section className="shell py-16 md:py-24">
          <Reveal className="max-w-3xl">
            <p className="eyebrow">The gap</p>
            <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-[-0.03em] md:text-[2.75rem] md:leading-[1.02]">
              India grows enough. The loss lives in the space between.
            </h2>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
              A farmer decides when to lift, where to store and where to sell with the information
              within walking distance. The market, the weather and the cold room each hold a
              different piece of the answer — and none of them talk to each other.
            </p>
          </Reveal>

          <Stagger className="mt-10 grid gap-4 md:grid-cols-3">
            {problemCards.map((card) => {
              const Icon = card.icon
              return (
                <StaggerItem key={card.label}>
                  <article className="h-full rounded-2xl border border-border bg-card p-5 md:p-6">
                    <span className="grid size-10 place-items-center rounded-xl border border-border bg-background text-primary">
                      <Icon className="size-[18px]" aria-hidden="true" />
                    </span>
                    <p className="num mt-5 text-[1.85rem] leading-none font-semibold tracking-tight">
                      {card.stat}
                    </p>
                    <p className="mt-1.5 text-[13px] font-medium text-foreground/80">{card.label}</p>
                    <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                      {card.body}
                    </p>
                  </article>
                </StaggerItem>
              )
            })}
          </Stagger>

          <Reveal className="mt-6" delay={0.05}>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Figures above come from this prototype’s illustrative seed data for rabi 2026–27 — they
              are model inputs, not published statistics.
            </p>
          </Reveal>
        </section>

        <Capabilities />

        <TwinPreview />

        {/* impact */}
        <section id="impact" className="shell scroll-mt-24 py-16 md:py-24">
          <Reveal className="max-w-3xl">
            <p className="eyebrow">Impact, honestly framed</p>
            <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-[-0.03em] md:text-[2.75rem] md:leading-[1.02]">
              What the model claims — and what it cannot.
            </h2>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
              Six seeded farm profiles, one season, the same engines that power the dashboard. These
              are simulated outputs that show the size of the prize; a real pilot would have to earn
              each number with weighbridge slips, payment records and audited sensor logs.
            </p>
          </Reveal>

          <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StaggerItem className="rounded-2xl border border-border bg-card p-5 md:p-6">
              <p className="eyebrow">Est. net uplift · 6 holdings</p>
              <p className="mt-3 text-[2.1rem] leading-none font-semibold tracking-tight">
                <CountUpCompact value={totalGain} />
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                Additional net realisation in one season versus selling at the nearest mandi on
                harvest day.
              </p>
            </StaggerItem>
            <StaggerItem className="rounded-2xl border border-border bg-card p-5 md:p-6">
              <p className="eyebrow">Average uplift</p>
              <p className="mt-3 text-[2.1rem] leading-none font-semibold tracking-tight">
                <CountUp value={avgGainPct} decimals={1} prefix="+" suffix="%" />
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                Mean across the six profiles. The best case — a potato lot in Uttar Pradesh — reaches{' '}
                {signedPct(bestPct)}.
              </p>
            </StaggerItem>
            <StaggerItem className="rounded-2xl border border-border bg-card p-5 md:p-6">
              <p className="eyebrow">Connected stages</p>
              <p className="mt-3 text-[2.1rem] leading-none font-semibold tracking-tight">
                <CountUp value={7} />
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                Farm, crop health, climate, harvest, storage, mandi and revenue — re-priced together
                under every scenario.
              </p>
            </StaggerItem>
            <StaggerItem className="rounded-2xl border border-border bg-card p-5 md:p-6">
              <p className="eyebrow">Disease signatures</p>
              <p className="mt-3 text-[2.1rem] leading-none font-semibold tracking-tight">
                <CountUp value={diseaseCount} />
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                Catalogued across five UP crops for the demonstration classifier, each with symptoms
                and next steps.
              </p>
            </StaggerItem>
          </Stagger>

          <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
            <Reveal>
              <Note tone="gold">
                <strong className="font-semibold">No invented field results.</strong> This prototype
                has no registered farmers, no analysed field photographs and no live mandi feed.
                Impact numbers are model estimates on labelled seed data and are presented as such
                everywhere they appear.
              </Note>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="h-full rounded-2xl border border-border bg-card p-5 md:p-6">
                <p className="eyebrow">One lot, followed end to end</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {lead.name}’s {lead.areaHa} ha potato holding in {lead.village} moves from{' '}
                  {inr(leadTwin.baseline.net)} on harvest day to{' '}
                  <span className="font-semibold text-foreground">{inr(leadTwin.optimised.net)}</span>{' '}
                  under the default rain scenario — a {signedPct(leadTwin.gainPct)} uplift built from a
                  dry-window lift, {leadTwin.plan.best.holdDays > 0
                    ? `${leadTwin.plan.best.holdDays} days in cold storage`
                    : 'a direct haul'}
                  , and a better mandi.
                </p>
                <Link
                  href="/dashboard/impact"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  Open the full impact ledger
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* architecture */}
        <section id="architecture" className="scroll-mt-24 border-y border-border bg-muted/40 py-16 md:py-24">
          <div className="shell">
            <Reveal className="max-w-3xl">
              <p className="eyebrow">Architecture</p>
              <h2 className="mt-3 text-balance font-display text-3xl font-semibold tracking-[-0.03em] md:text-[2.75rem] md:leading-[1.02]">
                Built to add districts, not rebuild.
              </h2>
              <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
                Four layers keep the prototype honest: a presentational shell, deterministic decision
                engines, typed data contracts and a delivery model that runs without paid API keys.
              </p>
            </Reveal>

            <Stagger className="mt-10 grid gap-4 md:grid-cols-2" gap={0.09}>
              {architecture.map((layer) => {
                const Icon = layer.icon
                return (
                  <StaggerItem key={layer.layer}>
                    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 md:p-6">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-background text-primary">
                          <Icon className="size-[18px]" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="eyebrow">{layer.layer}</p>
                          <h3 className="mt-0.5 text-base font-semibold tracking-tight">
                            {layer.title}
                          </h3>
                        </div>
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                        {layer.body}
                      </p>
                      <div className="mt-5 flex flex-wrap gap-1.5">
                        {layer.stack.map((chip) => (
                          <span
                            key={chip}
                            className="rounded-full border border-border bg-background/70 px-2.5 py-1 text-[11px] font-medium text-muted-foreground"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                    </article>
                  </StaggerItem>
                )
              })}
            </Stagger>
          </div>
        </section>

        {/* call to action */}
        <section className="shell py-16 md:py-24">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/fields-aerial.png"
                alt="Aerial view of small farm plots in northern India at dawn, with morning mist over green and gold fields"
                className="h-[420px] w-full object-cover md:h-[460px]"
                loading="lazy"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[oklch(0.27_0.05_159/0.95)] via-[oklch(0.27_0.05_159/0.6)] to-[oklch(0.27_0.05_159/0.05)]"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
                <p className="text-[11px] font-bold tracking-[0.16em] text-gold uppercase">
                  Start with one holding
                </p>
                <h2 className="mt-3 max-w-2xl font-display text-3xl leading-tight font-semibold text-white md:text-[2.6rem]">
                  Bring your next harvest online.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80">
                  Open the decision deck, pick a seeded farmer profile and follow a single potato lot
                  from the field to the mandi. The jury walkthrough lives one click inside the
                  Digital Twin.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/dashboard"
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-primary transition-transform hover:-translate-y-0.5"
                  >
                    Open the decision deck
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/dashboard/twin"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-white/40 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    Load the jury walkthrough
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="bg-brand text-brand-foreground">
        <div className="shell grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5" aria-label="Bhoomi Setu home">
              <LogoMark className="bg-white text-brand" />
              <Wordmark inverted />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/75">
              From soil to market, intelligence at every step. Bhoomi Setu is a prototype
              agricultural decision engine for Uttar Pradesh.
            </p>
            <p className="mt-2 text-sm text-white/60">
              मिट्टी से मंडी तक — हर कदम पर एक साफ़ सलाह।
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-gold uppercase">Engines</p>
            <ul className="mt-3 space-y-2 text-sm">
              {[
                { href: '/dashboard/cropvision', label: 'CropVision' },
                { href: '/dashboard/climate', label: 'ClimateGuard' },
                { href: '/dashboard/coldchain', label: 'ColdChain Sentinel' },
                { href: '/dashboard/mandi', label: 'MandiMitra' },
                { href: '/dashboard/routes', label: 'RuralRoute' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/75 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-gold uppercase">Prototype</p>
            <ul className="mt-3 space-y-2 text-sm">
              {[
                { href: '/dashboard', label: 'KisanScore brief' },
                { href: '/dashboard/twin', label: 'Digital Twin' },
                { href: '/dashboard/impact', label: 'Impact ledger' },
                { href: '/#architecture', label: 'Architecture' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/75 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="shell flex flex-col gap-1 border-t border-white/15 py-5 text-[11px] text-white/65 md:flex-row md:items-center md:justify-between">
          <p>
            Illustrative seed data for rabi 2026–27 · not live mandi prices, weather or IoT readings.
          </p>
          <p>Map data © OpenStreetMap contributors · Built as a hackathon prototype.</p>
        </div>
      </footer>
    </div>
  )
}
