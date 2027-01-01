import type { CropId } from '@/lib/data/up'
import { clamp01 } from '@/lib/format'

export interface DiseaseInfo {
  id: string
  name: string
  hindi: string
  pathogen: string
  kind: 'disease' | 'healthy'
  risk: 'High' | 'Moderate' | 'Low'
  /** 0–100, higher = healthier */
  healthScore: number
  spread: string
  symptoms: string[]
  prevention: string[]
  nextSteps: string[]
}

export const DISEASES: Record<CropId, DiseaseInfo[]> = {
  potato: [
    {
      id: 'late-blight',
      name: 'Late blight',
      hindi: 'पछेती झुलसा',
      pathogen: 'Phytophthora infestans',
      kind: 'disease',
      risk: 'High',
      healthScore: 42,
      spread: 'Explosive in cool, foggy weather above 85% humidity',
      symptoms: [
        'Water-soaked, dark green to brown patches spreading from leaf edges',
        'Pale yellow halo around lesions; white mould on the underside in humid weather',
        'Lesions can consume a whole leaf within 4–6 days',
      ],
      prevention: [
        'Use certified seed and blight-tolerant varieties where available',
        'Earth up ridges so spores do not wash down to the tubers',
        'Avoid overhead irrigation in foggy weather and remove volunteer plants',
      ],
      nextSteps: [
        'If a local expert confirms late blight, use only a currently registered product for potato and follow its label rate, protective-equipment and waiting-period instructions.',
        'Reapply only at the interval stated on the product label if local conditions warrant it',
        'Dehaulm infected tops 10–14 days before harvest to protect tubers',
      ],
    },
    {
      id: 'early-blight',
      name: 'Early blight',
      hindi: 'अगेती झुलसा',
      pathogen: 'Alternaria solani',
      kind: 'disease',
      risk: 'Moderate',
      healthScore: 64,
      spread: 'Slower; builds on older leaves in warm, dry spells',
      symptoms: [
        'Brown target-board rings on older, lower leaves',
        'Yellowing around lesions; the plant looks tired from the bottom up',
      ],
      prevention: [
        'Rotate away from potato and tomato for two seasons',
        'Balanced potash; avoid excess nitrogen',
      ],
      nextSteps: [
        'Remove badly affected lower leaves',
        'Spray Mancozeb if lesions cover more than 10% of leaf area',
      ],
    },
    {
      id: 'healthy',
      name: 'No disease signature',
      hindi: 'स्वस्थ पत्ती',
      pathogen: '—',
      kind: 'healthy',
      risk: 'Low',
      healthScore: 94,
      spread: 'No active spread detected',
      symptoms: ['Even green colour with no lesions or halos', 'Leaf margins firm and intact'],
      prevention: ['Keep scouting twice a week, especially after fog', 'Irrigate evenly and keep ridges clean'],
      nextSteps: ['No spray needed — re-scan in seven days or after a wet spell'],
    },
  ],
  wheat: [
    {
      id: 'yellow-rust',
      name: 'Yellow rust',
      hindi: 'पीला रतुआ',
      pathogen: 'Puccinia striiformis',
      kind: 'disease',
      risk: 'High',
      healthScore: 44,
      spread: 'Wind-borne; can cross a village in days',
      symptoms: [
        'Bright yellow pustules arranged in stripes between the veins',
        'Yellow powder rubs off on fingers',
        'Moves from lower leaves to the flag leaf',
      ],
      prevention: [
        'Sow rust-resistant varieties recommended for the district',
        'Avoid late sowing and excess nitrogen',
      ],
      nextSteps: [
        'For confirmed rust, ask your local KVK which product is currently registered for wheat and follow its label rate and safety instructions.',
        'Inform the local KVK — rust spreads by wind across villages',
        'Re-inspect neighbouring fields every second day for two weeks',
      ],
    },
    {
      id: 'brown-rust',
      name: 'Brown rust',
      hindi: 'भूरा रतुआ',
      pathogen: 'Puccinia triticina',
      kind: 'disease',
      risk: 'Moderate',
      healthScore: 62,
      spread: 'Spreads in warm, humid weather; slower than yellow rust',
      symptoms: ['Round orange-brown pustules scattered across the leaf', 'Pustules darken toward the leaf tip'],
      prevention: ['Resistant varieties and timely sowing', 'Avoid dense stands with excess nitrogen'],
      nextSteps: ['Spray Propiconazole if pustules reach the top two leaves', 'Record the field for next season’s variety choice'],
    },
    {
      id: 'healthy',
      name: 'No disease signature',
      hindi: 'स्वस्थ पत्ती',
      pathogen: '—',
      kind: 'healthy',
      risk: 'Low',
      healthScore: 94,
      spread: 'No active spread detected',
      symptoms: ['Uniform green blade with clean veins', 'No pustules or chlorotic stripes'],
      prevention: ['Scout after every fog or rain spell', 'Keep the crop on schedule for irrigation'],
      nextSteps: ['No spray needed — re-scan in seven days'],
    },
  ],
  rice: [
    {
      id: 'bacterial-blight',
      name: 'Bacterial leaf blight',
      hindi: 'जीवाणु झुलसा',
      pathogen: 'Xanthomonas oryzae pv. oryzae',
      kind: 'disease',
      risk: 'High',
      healthScore: 45,
      spread: 'Fast in standing water after heavy rain and wind',
      symptoms: [
        'Water-soaked streaks from the leaf tip turning yellow-white',
        'Wavy lesion margins; seedlings wilt in the nursery',
      ],
      prevention: ['Avoid excess nitrogen; use resistant varieties', 'Drain the field briefly to reduce spread'],
      nextSteps: ['Remove infected clumps and stop the nitrogen top-dress', 'Spray Streptocycline at the label dose if it keeps spreading'],
    },
    {
      id: 'brown-spot',
      name: 'Brown spot',
      hindi: 'भूरा धब्बा',
      pathogen: 'Bipolaris oryzae',
      kind: 'disease',
      risk: 'Moderate',
      healthScore: 60,
      spread: 'Builds in nutrient-poor soils and water stress',
      symptoms: ['Oval brown spots with a grey centre on older leaves', 'Spots appear first on the lower leaves'],
      prevention: ['Balanced nutrition, especially potash', 'Avoid water stress at tillering'],
      nextSteps: ['Top-dress potash and maintain shallow standing water', 'Spray Mancozeb if spots cover more than 15% of leaf area'],
    },
    {
      id: 'healthy',
      name: 'No disease signature',
      hindi: 'स्वस्थ पत्ती',
      pathogen: '—',
      kind: 'healthy',
      risk: 'Low',
      healthScore: 93,
      spread: 'No active spread detected',
      symptoms: ['Deep green blade with no lesions', 'Clean margins from tip to sheath'],
      prevention: ['Keep scouting at tillering and panicle initiation', 'Maintain balanced nutrition'],
      nextSteps: ['No spray needed — re-scan in seven days'],
    },
  ],
  mustard: [
    {
      id: 'alternaria',
      name: 'Alternaria blight',
      hindi: 'अल्टरनेरिया झुलसा',
      pathogen: 'Alternaria brassicae',
      kind: 'disease',
      risk: 'High',
      healthScore: 46,
      spread: 'Spreads fast in humid, cloudy weather at pod filling',
      symptoms: [
        'Dark brown round spots with concentric rings on leaves',
        'Spots join up on stems and pods, cutting seed filling',
      ],
      prevention: ['Seed treatment with Thiram and crop rotation', 'Use certified seed and remove crop debris'],
      nextSteps: ['Confirm the diagnosis with a local KVK before spraying; use only a currently registered product and follow its label rate and safety instructions', 'Re-scout after the interval specified on the product label, especially at siliqua formation'],
    },
    {
      id: 'white-rust',
      name: 'White rust',
      hindi: 'सफेद रतुआ',
      pathogen: 'Albugo candida',
      kind: 'disease',
      risk: 'Moderate',
      healthScore: 58,
      spread: 'Cool, moist weather; spreads by wind and infected seed',
      symptoms: ['Shiny white pustules on the underside of leaves', 'Swollen, distorted flowering shoots'],
      prevention: ['Seed treatment and resistant varieties', 'Avoid low-lying fields with slow drainage'],
      nextSteps: ['Remove malformed shoots', 'Spray Metalaxyl + Mancozeb at first pustules'],
    },
    {
      id: 'healthy',
      name: 'No disease signature',
      hindi: 'स्वस्थ पत्ती',
      pathogen: '—',
      kind: 'healthy',
      risk: 'Low',
      healthScore: 94,
      spread: 'No active spread detected',
      symptoms: ['Even green leaf with clean veins', 'No spots, pustules or distortion'],
      prevention: ['Scout at pod filling after each wet spell', 'Keep the crop weed-free'],
      nextSteps: ['No spray needed — re-scan in seven days'],
    },
  ],
  sugarcane: [
    {
      id: 'red-rot',
      name: 'Red rot',
      hindi: 'लाल सड़न',
      pathogen: 'Colletotrichum falcatum',
      kind: 'disease',
      risk: 'High',
      healthScore: 45,
      spread: 'Spreads through infected setts, water and soil',
      symptoms: [
        'Reddening of the midrib on upper leaves',
        'Internal stalk tissues turn red with white cross-bands and a sour smell',
      ],
      prevention: ['Use seed from disease-free plots with hot-water treatment', 'Avoid waterlogging; rotate the field'],
      nextSteps: ['Uproot and burn affected clumps', 'Do not use setts from affected clumps for planting'],
    },
    {
      id: 'smut',
      name: 'Whip smut',
      hindi: 'कोड़ा',
      pathogen: 'Sporisorium scitamineum',
      kind: 'disease',
      risk: 'Moderate',
      healthScore: 60,
      spread: 'Air-borne spores; ratoon crops build the problem',
      symptoms: ['Long black whip-like growth from the growing point', 'Thin, grassy shoots beside healthy clumps'],
      prevention: ['Hot-water sett treatment and crop rotation', 'Avoid repeated ratoons in the same plot'],
      nextSteps: ['Cut and burn whip smuts before spores release', 'Remove affected clumps and fill gaps with new setts'],
    },
    {
      id: 'healthy',
      name: 'No disease signature',
      hindi: 'स्वस्थ पत्ती',
      pathogen: '—',
      kind: 'healthy',
      risk: 'Low',
      healthScore: 93,
      spread: 'No active spread detected',
      symptoms: ['Uniform green blade with no midrib reddening', 'No whip growth at the growing point'],
      prevention: ['Scout after rain and before the milling window', 'Keep ratoons down to two at most'],
      nextSteps: ['No action needed — re-scan next month'],
    },
  ],
}

export interface LeafFeatures {
  /** share of leaf pixels readable as healthy green, 0–1 */
  green: number
  /** share of yellow / chlorotic pixels */
  yellow: number
  /** share of brown necrotic pixels */
  brown: number
  /** share of very dark pixels */
  dark: number
  /** mean saturation, 0–1 */
  saturation: number
  /** pixels sampled */
  samples: number
}

export function extractLeafFeatures(data: ImageData): LeafFeatures {
  const { data: px, width, height } = data
  let counted = 0
  let green = 0
  let yellow = 0
  let brown = 0
  let dark = 0
  let saturationSum = 0

  // sample on a grid for speed; 4px step keeps previews responsive
  for (let y = 0; y < height; y += 4) {
    for (let x = 0; x < width; x += 4) {
      const i = (y * width + x) * 4
      const r = px[i] / 255
      const g = px[i + 1] / 255
      const b = px[i + 2] / 255

      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)
      const l = (max + min) / 2
      const d = max - min
      const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))

      // ignore blown-out background and near-black noise
      if (l > 0.93) continue
      counted++
      saturationSum += s

      let h = 0
      if (d !== 0) {
        if (max === r) h = ((g - b) / d) % 6
        else if (max === g) h = (b - r) / d + 2
        else h = (r - g) / d + 4
        h *= 60
        if (h < 0) h += 360
      }

      const isGreen = h >= 65 && h < 175 && s > 0.12

      if (l < 0.18 && !(isGreen && s > 0.25)) {
        dark++
      } else if (isGreen) {
        green++
      } else if (h >= 38 && h < 70 && s > 0.2 && l > 0.28) {
        yellow++
      } else if (h >= 5 && h < 48 && s > 0.15 && l <= 0.62) {
        brown++
      }
    }
  }

  const n = Math.max(1, counted)
  return {
    green: green / n,
    yellow: yellow / n,
    brown: brown / n,
    dark: dark / n,
    saturation: saturationSum / n,
    samples: counted,
  }
}

export interface ClassificationResult {
  condition: DiseaseInfo
  /** 0–100, demo-engine confidence — never a clinical probability */
  confidence: number
  evidenceLabel: string
  features: LeafFeatures
  /** share of pixels that look symptomatic, 0–1 */
  damage: number
}

/**
 * Demonstration classifier.
 *
 * It reads colour signatures from the uploaded pixels (green tissue, yellowing,
 * brown necrosis) and maps them onto a hand-curated crop disease catalogue.
 * It is explainable and useful for a live demo, but it is NOT a trained
 * diagnostic model and must never be presented as a confirmed diagnosis.
 */
export function classifyLeaf(cropId: CropId, features: LeafFeatures): ClassificationResult {
  const catalogue = DISEASES[cropId]
  const healthy = catalogue.find((d) => d.kind === 'healthy') ?? catalogue[catalogue.length - 1]
  const primary = catalogue.find((d) => d.kind === 'disease') ?? healthy
  const secondary = catalogue.filter((d) => d.kind === 'disease')[1]

  // share of pixels that look symptomatic: necrotic, very dark, or chlorotic
  const symptomShare = clamp01(features.brown + features.dark + features.yellow * 0.8)
  const yellowness = clamp01(features.yellow * 2.4)

  let condition = healthy
  let evidence = clamp01(features.green * 1.1 + 0.15)
  let evidenceLabel = 'healthy green tissue'

  if (cropId === 'wheat' && features.yellow >= 0.05) {
    condition = catalogue.find((d) => d.id === 'yellow-rust') ?? primary
    evidence = clamp01(0.45 + yellowness * 0.9)
    evidenceLabel = 'yellow pustule colour between veins'
  } else if (symptomShare >= 0.115) {
    condition = primary
    evidence = clamp01(0.45 + symptomShare * 2.2)
    evidenceLabel = 'brown and necrotic tissue outside the veins'
  } else if (yellowness >= 0.3) {
    condition = secondary ?? primary
    evidence = clamp01(0.32 + yellowness * 0.7)
    evidenceLabel = 'chlorotic yellowing'
  }

  const confidence = Math.round(Math.max(56, Math.min(93, 56 + evidence * 37)))

  return {
    condition,
    confidence,
    evidenceLabel,
    features,
    damage: symptomShare,
  }
}

export interface LeafSample {
  id: string
  cropId: CropId
  title: string
  image: string
  hint: string
}

export const LEAF_SAMPLES: LeafSample[] = [
  {
    id: 'healthy',
    cropId: 'potato',
    title: 'Healthy potato leaf',
    image: '/images/sample-healthy.png',
    hint: 'Uniform green, no lesions',
  },
  {
    id: 'blight',
    cropId: 'potato',
    title: 'Potato · late blight',
    image: '/images/sample-blight.png',
    hint: 'Brown patches with pale halos',
  },
  {
    id: 'rust',
    cropId: 'wheat',
    title: 'Wheat · yellow rust',
    image: '/images/sample-rust.png',
    hint: 'Yellow pustules in stripes',
  },
]
