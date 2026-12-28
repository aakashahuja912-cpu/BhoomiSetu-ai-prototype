import {
  Activity,
  CloudRainWind,
  Gauge,
  Layers,
  Route,
  ScanLine,
  Snowflake,
  Store,
} from 'lucide-react'

type IconComponent = React.ComponentType<{ className?: string }>

export interface ModuleMeta {
  id: string
  name: string
  hindi: string
  tagline: string
  description: string
  href: string
  icon: IconComponent
  /** short capability chip shown on the landing page */
  chip: string
}

export const MODULES: ModuleMeta[] = [
  {
    id: 'cropvision',
    name: 'CropVision',
    hindi: 'फसल दृष्टि',
    tagline: 'Leaf-level disease triage',
    description:
      'Photograph a leaf and get the likely condition, confidence, symptoms to look for and a spray window — with an on-device demo engine that shows exactly which colour evidence it used.',
    href: '/dashboard/cropvision',
    icon: ScanLine,
    chip: '5 crops · 10 disease signatures',
  },
  {
    id: 'climate',
    name: 'ClimateGuard',
    hindi: 'जलवायु रक्षक',
    tagline: 'Agricultural climate risk score',
    description:
      'A 0–100 risk score built from temperature deviation, rainfall against normal, humidity and growth-stage exposure — with the arithmetic shown and a harvest window picked from the forecast.',
    href: '/dashboard/climate',
    icon: CloudRainWind,
    chip: '7-day district forecast',
  },
  {
    id: 'coldchain',
    name: 'ColdChain Sentinel',
    hindi: 'शीत श्रृंखला',
    tagline: 'Predictive spoilage engine',
    description:
      'Watch chamber temperature and humidity, detect excursions against the crop band, and get a corrective action before the lot is written off.',
    href: '/dashboard/coldchain',
    icon: Snowflake,
    chip: '14 facilities · IoT simulation',
  },
  {
    id: 'mandi',
    name: 'MandiMitra',
    hindi: 'मंडी मित्र',
    tagline: 'Smart selling intelligence',
    description:
      'Price is only half the story. MandiMitra nets transport, handling loss and demand against distance to recommend where to sell — and explains why.',
    href: '/dashboard/mandi',
    icon: Store,
    chip: '16 mandis · net realisation',
  },
  {
    id: 'routes',
    name: 'RuralRoute',
    hindi: 'ग्रामीण मार्ग',
    tagline: 'Net-profit route optimiser',
    description:
      'Ranks direct hauls and cold-store holds by the rupees they leave in the farmer’s hand, not the kilometres on the odometer.',
    href: '/dashboard/routes',
    icon: Route,
    chip: 'Direct vs cold-hold routes',
  },
  {
    id: 'twin',
    name: 'Digital Twin',
    hindi: 'डिजिटल ट्विन',
    tagline: 'Farm-to-market in one chain',
    description:
      'Flip a scenario — rain, disease, a storage fault, a local glut — and watch the whole chain re-route to protect the final rupee.',
    href: '/dashboard/twin',
    icon: Layers,
    chip: '7 connected stages',
  },
]

export interface NavItem {
  href: string
  label: string
  icon: IconComponent
  exact?: boolean
}

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: 'Brief',
    items: [{ href: '/dashboard', label: 'KisanScore brief', icon: Gauge, exact: true }],
  },
  {
    label: 'Intelligence',
    items: MODULES.slice(0, 3).map((m) => ({ href: m.href, label: m.name, icon: m.icon })),
  },
  {
    label: 'Market & movement',
    items: MODULES.slice(3, 5).map((m) => ({ href: m.href, label: m.name, icon: m.icon })),
  },
  {
    label: 'Synthesis',
    items: [
      { href: '/dashboard/twin', label: 'Digital Twin', icon: Layers },
      { href: '/dashboard/impact', label: 'Impact ledger', icon: Activity },
    ],
  },
]
