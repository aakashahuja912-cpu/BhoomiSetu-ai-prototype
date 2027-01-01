/**
 * Bhoomi Setu seed data — India, rabi season 2026–27.
 *
 * Every number in this file is an illustrative prototype seed, not a live
 * mandi feed or a government dataset. Engines consume these records so a real
 * source (Agmarknet, IMD, IoT sensors) can replace them without touching UI.
 */

export type CropId = 'potato' | 'wheat' | 'rice' | 'mustard' | 'sugarcane'

export const REFERENCE_DATE = '2026-12-28'

export interface CropStage {
  id: string
  label: string
  /** how exposed the crop is at this stage, 0–1 */
  sensitivity: number
}

export interface Crop {
  id: CropId
  name: string
  hindi: string
  season: 'Rabi' | 'Kharif' | 'Annual'
  /** optimum growing temperature band, °C */
  temp: [number, number]
  /** optimum relative humidity band, % */
  humidity: [number, number]
  /** indicative yield, quintals per hectare */
  yieldPerHa: number
  /** reference price, ₹ per quintal */
  referencePrice: number
  priceBasis: string
  /** cold-storage band, °C */
  storageTemp: [number, number]
  /** temperature above which spoilage accelerates sharply, °C */
  criticalStorageTemp: number
  ambientShelfDays: number
  coldShelfDays: number
  /** 0 = storable grain, 1 = highly perishable */
  perishability: number
  /** typical weekly price drift after harvest, % */
  priceDriftPerWeek: number
  stages: CropStage[]
  defaultStage: string
  harvestNote: string
}

export const CROPS: Record<CropId, Crop> = {
  potato: {
    id: 'potato',
    name: 'Potato',
    hindi: 'आलू',
    season: 'Rabi',
    temp: [13, 22],
    humidity: [70, 85],
    yieldPerHa: 235,
    referencePrice: 1150,
    priceBasis: 'Market reference · India, illustrative',
    storageTemp: [2, 4],
    criticalStorageTemp: 12,
    ambientShelfDays: 14,
    coldShelfDays: 120,
    perishability: 0.85,
    priceDriftPerWeek: 2.2,
    stages: [
      { id: 'tuber-init', label: 'Tuber initiation', sensitivity: 0.45 },
      { id: 'bulking', label: 'Tuber bulking', sensitivity: 0.6 },
      { id: 'maturity', label: 'Maturity & harvest', sensitivity: 0.9 },
    ],
    defaultStage: 'maturity',
    harvestNote: 'Lift in a dry window; tubers bruised in wet soil store badly.',
  },
  wheat: {
    id: 'wheat',
    name: 'Wheat',
    hindi: 'गेहूँ',
    season: 'Rabi',
    temp: [15, 25],
    humidity: [50, 70],
    yieldPerHa: 46,
    referencePrice: 2425,
    priceBasis: 'MSP rabi 2025–26',
    storageTemp: [8, 30],
    criticalStorageTemp: 38,
    ambientShelfDays: 180,
    coldShelfDays: 270,
    perishability: 0.12,
    priceDriftPerWeek: -0.3,
    stages: [
      { id: 'crown-root', label: 'Crown root establishment', sensitivity: 0.65 },
      { id: 'tillering', label: 'Tillering', sensitivity: 0.5 },
      { id: 'booting', label: 'Booting & flowering', sensitivity: 0.8 },
      { id: 'grain-filling', label: 'Grain filling', sensitivity: 0.85 },
      { id: 'maturity', label: 'Maturity & harvest', sensitivity: 0.75 },
    ],
    defaultStage: 'tillering',
    harvestNote: 'A bright, dry week at maturity keeps grain within moisture spec.',
  },
  rice: {
    id: 'rice',
    name: 'Paddy',
    hindi: 'धान',
    season: 'Kharif',
    temp: [22, 32],
    humidity: [70, 90],
    yieldPerHa: 54,
    referencePrice: 2369,
    priceBasis: 'MSP kharif 2025–26 (common)',
    storageTemp: [8, 28],
    criticalStorageTemp: 36,
    ambientShelfDays: 150,
    coldShelfDays: 300,
    perishability: 0.2,
    priceDriftPerWeek: -0.2,
    stages: [
      { id: 'tillering', label: 'Tillering', sensitivity: 0.5 },
      { id: 'panicle', label: 'Panicle initiation', sensitivity: 0.8 },
      { id: 'grain-filling', label: 'Grain filling', sensitivity: 0.7 },
      { id: 'maturity', label: 'Maturity & harvest', sensitivity: 0.75 },
    ],
    defaultStage: 'grain-filling',
    harvestNote: 'Drain the field 10 days before harvest for uniform drying.',
  },
  mustard: {
    id: 'mustard',
    name: 'Mustard',
    hindi: 'सरसों',
    season: 'Rabi',
    temp: [10, 25],
    humidity: [50, 70],
    yieldPerHa: 18,
    referencePrice: 6200,
    priceBasis: 'MSP rabi 2025–26',
    storageTemp: [8, 20],
    criticalStorageTemp: 32,
    ambientShelfDays: 120,
    coldShelfDays: 240,
    perishability: 0.22,
    priceDriftPerWeek: 0.5,
    stages: [
      { id: 'vegetative', label: 'Vegetative', sensitivity: 0.45 },
      { id: 'siliqua', label: 'Siliqua formation', sensitivity: 0.65 },
      { id: 'pod-filling', label: 'Pod filling', sensitivity: 0.8 },
      { id: 'maturity', label: 'Maturity & harvest', sensitivity: 0.8 },
    ],
    defaultStage: 'pod-filling',
    harvestNote: 'Harvest at 75–80% pod browning to limit shattering loss.',
  },
  sugarcane: {
    id: 'sugarcane',
    name: 'Sugarcane',
    hindi: 'गन्ना',
    season: 'Annual',
    temp: [12, 34],
    humidity: [60, 85],
    yieldPerHa: 720,
    referencePrice: 370,
    priceBasis: 'SAP reference, illustrative',
    storageTemp: [10, 20],
    criticalStorageTemp: 34,
    ambientShelfDays: 10,
    coldShelfDays: 30,
    perishability: 0.6,
    priceDriftPerWeek: -0.6,
    stages: [
      { id: 'growth', label: 'Grand growth', sensitivity: 0.5 },
      { id: 'maturity', label: 'Maturity', sensitivity: 0.7 },
      { id: 'harvest', label: 'Harvest & milling', sensitivity: 0.75 },
    ],
    defaultStage: 'maturity',
    harvestNote: 'Sucrose peaks in January; stale cane loses recoverable sugar fast.',
  },
}

export const CROP_LIST: Crop[] = Object.values(CROPS)

export interface DistrictWeather {
  tmax: number
  tmin: number
  humidity: number
  rainNormal: number
  condition: string
  foggy: boolean
}

export interface ForecastDay {
  day: string
  date: string
  tmax: number
  tmin: number
  rain: number
  humidity: number
  condition: string
}

export interface District {
  id: string
  name: string
  hindi: string
  zone: string
  state?: string
  lat: number
  lng: number
  soil: string
  primaryCrops: CropId[]
  weather: DistrictWeather
  /** forecast rain per day, mm */
  rainSeries: number[]
  yieldByCrop: Partial<Record<CropId, number>>
}

const ALL_CLIMATE_DISTRICTS: District[] = [
  {
    id: 'agra',
    name: 'Agra',
    hindi: 'आगरा',
    zone: 'Braj belt',
    lat: 27.1767,
    lng: 78.0081,
    soil: 'Sandy loam, alluvial',
    primaryCrops: ['potato', 'wheat', 'mustard'],
    weather: { tmax: 19, tmin: 6, humidity: 86, rainNormal: 5, condition: 'Dense morning fog, rain from Tue', foggy: true },
    rainSeries: [0, 3, 11, 8, 0, 0, 0],
    yieldByCrop: { potato: 238, wheat: 45, mustard: 18 },
  },
  {
    id: 'kanpur',
    name: 'Kanpur Nagar',
    hindi: 'कानपुर',
    zone: 'Doab',
    lat: 26.4499,
    lng: 80.3319,
    soil: 'Alluvial loam',
    primaryCrops: ['potato', 'wheat', 'rice'],
    weather: { tmax: 22, tmin: 9, humidity: 74, rainNormal: 4, condition: 'Clear days, cool nights', foggy: false },
    rainSeries: [0, 0, 1, 4, 0, 0, 0],
    yieldByCrop: { potato: 244, wheat: 48, rice: 55 },
  },
  {
    id: 'lucknow',
    name: 'Lucknow',
    hindi: 'लखनऊ',
    zone: 'Awadh',
    lat: 26.8467,
    lng: 80.9462,
    soil: 'Sandy loam',
    primaryCrops: ['wheat', 'potato', 'mustard'],
    weather: { tmax: 22, tmin: 8, humidity: 72, rainNormal: 4, condition: 'Hazy sunshine', foggy: false },
    rainSeries: [0, 0, 2, 5, 0, 0, 0],
    yieldByCrop: { potato: 240, wheat: 47, mustard: 19 },
  },
  {
    id: 'gorakhpur',
    name: 'Gorakhpur',
    hindi: 'गोरखपुर',
    zone: 'Terai belt',
    lat: 26.7606,
    lng: 83.3732,
    soil: 'Silty clay loam',
    primaryCrops: ['wheat', 'potato', 'rice'],
    weather: { tmax: 23, tmin: 10, humidity: 68, rainNormal: 6, condition: 'Partly cloudy', foggy: false },
    rainSeries: [0, 0, 0, 2, 0, 0, 0],
    yieldByCrop: { potato: 225, wheat: 49, rice: 58 },
  },
  {
    id: 'varanasi',
    name: 'Varanasi',
    hindi: 'वाराणसी',
    zone: 'Purvanchal',
    lat: 25.3176,
    lng: 82.9739,
    soil: 'Alluvial, light textured',
    primaryCrops: ['wheat', 'mustard', 'potato'],
    weather: { tmax: 23, tmin: 9, humidity: 70, rainNormal: 4, condition: 'Clear', foggy: false },
    rainSeries: [0, 0, 1, 3, 0, 0, 0],
    yieldByCrop: { potato: 230, wheat: 46, mustard: 18 },
  },
  {
    id: 'prayagraj',
    name: 'Prayagraj',
    hindi: 'प्रयागराज',
    zone: 'Yamuna belt',
    lat: 25.4358,
    lng: 81.8463,
    soil: 'Alluvial loam',
    primaryCrops: ['wheat', 'mustard', 'potato'],
    weather: { tmax: 23, tmin: 9, humidity: 70, rainNormal: 4, condition: 'Clear', foggy: false },
    rainSeries: [0, 0, 1, 2, 0, 0, 0],
    yieldByCrop: { potato: 232, wheat: 46, mustard: 18 },
  },
  {
    id: 'meerut',
    name: 'Meerut',
    hindi: 'मेरठ',
    zone: 'Ganga canal belt',
    lat: 28.9845,
    lng: 77.7064,
    soil: 'Sandy loam',
    primaryCrops: ['sugarcane', 'wheat', 'potato'],
    weather: { tmax: 19, tmin: 6, humidity: 84, rainNormal: 5, condition: 'Cold wave, morning fog', foggy: true },
    rainSeries: [0, 3, 9, 3, 0, 0, 0],
    yieldByCrop: { sugarcane: 760, wheat: 47, potato: 228 },
  },
  {
    id: 'azamgarh',
    name: 'Azamgarh',
    hindi: 'आज़मगढ़',
    zone: 'Purvanchal',
    lat: 26.0685,
    lng: 83.1833,
    soil: 'Clay loam',
    primaryCrops: ['wheat', 'potato', 'rice'],
    weather: { tmax: 23, tmin: 10, humidity: 70, rainNormal: 6, condition: 'Partly cloudy', foggy: false },
    rainSeries: [0, 0, 0, 2, 0, 0, 0],
    yieldByCrop: { potato: 222, wheat: 45, rice: 54 },
  },
  {
    id: 'bareilly',
    name: 'Bareilly',
    hindi: 'बरेली',
    zone: 'Rohilkhand',
    lat: 28.367,
    lng: 79.4304,
    soil: 'Sandy loam, alluvial',
    primaryCrops: ['wheat', 'potato', 'sugarcane'],
    weather: { tmax: 20, tmin: 7, humidity: 80, rainNormal: 5, condition: 'Fog, light rain', foggy: true },
    rainSeries: [0, 2, 7, 3, 0, 0, 0],
    yieldByCrop: { potato: 226, wheat: 46, sugarcane: 700 },
  },
  {
    id: 'amritsar', name: 'Amritsar', hindi: 'अमृतसर', state: 'Punjab', zone: 'Punjab plains', lat: 31.634, lng: 74.872,
    soil: 'Alluvial loam', primaryCrops: ['wheat', 'rice', 'mustard'], weather: { tmax: 17, tmin: 5, humidity: 72, rainNormal: 4, condition: 'Cool and mostly clear', foggy: true }, rainSeries: [0, 0, 2, 1, 0, 0, 0], yieldByCrop: { wheat: 48, rice: 58, mustard: 18 },
  },
  {
    id: 'jaipur', name: 'Jaipur', hindi: 'जयपुर', state: 'Rajasthan', zone: 'Semi-arid plains', lat: 26.912, lng: 75.787,
    soil: 'Sandy loam', primaryCrops: ['wheat', 'mustard', 'rice'], weather: { tmax: 22, tmin: 8, humidity: 48, rainNormal: 2, condition: 'Dry, clear weather', foggy: false }, rainSeries: [0, 0, 0, 1, 0, 0, 0], yieldByCrop: { wheat: 38, mustard: 15, rice: 42 },
  },
  {
    id: 'patna', name: 'Patna', hindi: 'पटना', state: 'Bihar', zone: 'Gangetic plains', lat: 25.594, lng: 85.137,
    soil: 'Alluvial loam', primaryCrops: ['wheat', 'rice', 'mustard'], weather: { tmax: 22, tmin: 10, humidity: 74, rainNormal: 5, condition: 'Hazy with light cloud', foggy: false }, rainSeries: [0, 1, 2, 3, 0, 0, 0], yieldByCrop: { wheat: 42, rice: 48, mustard: 14 },
  },
  {
    id: 'bhopal', name: 'Bhopal', hindi: 'भोपाल', state: 'Madhya Pradesh', zone: 'Malwa plateau', lat: 23.259, lng: 77.413,
    soil: 'Black cotton soil', primaryCrops: ['wheat', 'rice', 'mustard'], weather: { tmax: 25, tmin: 11, humidity: 55, rainNormal: 3, condition: 'Sunny and dry', foggy: false }, rainSeries: [0, 0, 0, 2, 0, 0, 0], yieldByCrop: { wheat: 35, rice: 40, mustard: 13 },
  },
  {
    id: 'ahmedabad', name: 'Ahmedabad', hindi: 'અમદાવાદ', state: 'Gujarat', zone: 'Saurashtra and Gujarat plains', lat: 23.023, lng: 72.571,
    soil: 'Black and alluvial soil', primaryCrops: ['wheat', 'rice', 'mustard'], weather: { tmax: 27, tmin: 13, humidity: 52, rainNormal: 1, condition: 'Dry and sunny', foggy: false }, rainSeries: [0, 0, 0, 0, 1, 0, 0], yieldByCrop: { wheat: 34, rice: 38, mustard: 12 },
  },
  {
    id: 'mumbai', name: 'Mumbai', hindi: 'मुंबई', state: 'Maharashtra', zone: 'Konkan coast', lat: 19.076, lng: 72.878,
    soil: 'Coastal lateritic soil', primaryCrops: ['rice', 'sugarcane'], weather: { tmax: 29, tmin: 19, humidity: 68, rainNormal: 2, condition: 'Warm with coastal cloud', foggy: false }, rainSeries: [0, 0, 1, 0, 0, 1, 0], yieldByCrop: { rice: 42, sugarcane: 700 },
  },
  {
    id: 'bhubaneswar', name: 'Bhubaneswar', hindi: 'ଭୁବନେଶ୍ୱର', state: 'Odisha', zone: 'Eastern coastal plains', lat: 20.296, lng: 85.825,
    soil: 'Coastal alluvial soil', primaryCrops: ['rice', 'mustard'], weather: { tmax: 28, tmin: 16, humidity: 66, rainNormal: 3, condition: 'Warm, partly cloudy', foggy: false }, rainSeries: [0, 0, 0, 2, 0, 1, 0], yieldByCrop: { rice: 48, mustard: 13 },
  },
  {
    id: 'kolkata', name: 'Kolkata', hindi: 'কলকাতা', state: 'West Bengal', zone: 'Lower Gangetic plains', lat: 22.572, lng: 88.364,
    soil: 'Deltaic alluvial soil', primaryCrops: ['rice', 'potato', 'mustard'], weather: { tmax: 27, tmin: 16, humidity: 70, rainNormal: 4, condition: 'Humid with light cloud', foggy: false }, rainSeries: [0, 1, 0, 2, 1, 0, 0], yieldByCrop: { rice: 50, potato: 220, mustard: 14 },
  },
  {
    id: 'guwahati', name: 'Guwahati', hindi: 'গুৱাহাটী', state: 'Assam', zone: 'Brahmaputra valley', lat: 26.145, lng: 91.736,
    soil: 'Alluvial soil', primaryCrops: ['rice', 'mustard'], weather: { tmax: 24, tmin: 12, humidity: 78, rainNormal: 7, condition: 'Cloudy with scattered showers', foggy: false }, rainSeries: [0, 3, 4, 0, 1, 0, 0], yieldByCrop: { rice: 46, mustard: 12 },
  },
  {
    id: 'hyderabad', name: 'Hyderabad', hindi: 'హైదరాబాద్', state: 'Telangana', zone: 'Deccan plateau', lat: 17.385, lng: 78.486,
    soil: 'Red and black soil', primaryCrops: ['rice', 'sugarcane'], weather: { tmax: 29, tmin: 16, humidity: 48, rainNormal: 2, condition: 'Warm and mostly clear', foggy: false }, rainSeries: [0, 0, 1, 0, 0, 0, 0], yieldByCrop: { rice: 46, sugarcane: 680 },
  },
  {
    id: 'bengaluru', name: 'Bengaluru', hindi: 'ಬೆಂಗಳೂರು', state: 'Karnataka', zone: 'Southern plateau', lat: 12.972, lng: 77.595,
    soil: 'Red loam', primaryCrops: ['rice', 'sugarcane'], weather: { tmax: 27, tmin: 15, humidity: 55, rainNormal: 3, condition: 'Mild with scattered cloud', foggy: false }, rainSeries: [0, 0, 0, 2, 1, 0, 0], yieldByCrop: { rice: 45, sugarcane: 720 },
  },
  {
    id: 'chennai', name: 'Chennai', hindi: 'சென்னை', state: 'Tamil Nadu', zone: 'Coromandel coast', lat: 13.083, lng: 80.270,
    soil: 'Coastal alluvial soil', primaryCrops: ['rice', 'sugarcane'], weather: { tmax: 29, tmin: 21, humidity: 72, rainNormal: 5, condition: 'Warm and humid', foggy: false }, rainSeries: [0, 1, 1, 4, 0, 0, 0],     yieldByCrop: { rice: 52, sugarcane: 760 },
  },
  {
    id: 'visakhapatnam', name: 'Visakhapatnam', hindi: 'విశాఖపట్నం', state: 'Andhra Pradesh', zone: 'Coastal Andhra', lat: 17.687, lng: 83.218,
    soil: 'Coastal alluvial soil', primaryCrops: ['rice', 'sugarcane'], weather: { tmax: 29, tmin: 20, humidity: 70, rainNormal: 4, condition: 'Warm with coastal cloud', foggy: false }, rainSeries: [0, 1, 2, 0, 1, 0, 0], yieldByCrop: { rice: 50, sugarcane: 750 },
  },
  {
    id: 'itanagar', name: 'Itanagar', hindi: 'ईटानगर', state: 'Arunachal Pradesh', zone: 'Eastern Himalaya', lat: 27.084, lng: 93.606,
    soil: 'Hilly loam', primaryCrops: ['rice', 'mustard'], weather: { tmax: 19, tmin: 8, humidity: 78, rainNormal: 8, condition: 'Cloudy with showers', foggy: true }, rainSeries: [2, 3, 4, 0, 1, 2, 0], yieldByCrop: { rice: 35, mustard: 10 },
  },
  {
    id: 'raipur', name: 'Raipur', hindi: 'रायपुर', state: 'Chhattisgarh', zone: 'Central plains', lat: 21.251, lng: 81.629,
    soil: 'Clay loam', primaryCrops: ['rice', 'mustard'], weather: { tmax: 27, tmin: 13, humidity: 54, rainNormal: 3, condition: 'Warm and mostly clear', foggy: false }, rainSeries: [0, 0, 1, 1, 0, 0, 0], yieldByCrop: { rice: 50, mustard: 12 },
  },
  {
    id: 'panaji', name: 'Panaji', hindi: 'पणजी', state: 'Goa', zone: 'Konkan coast', lat: 15.491, lng: 73.828,
    soil: 'Coastal lateritic soil', primaryCrops: ['rice', 'sugarcane'], weather: { tmax: 31, tmin: 21, humidity: 65, rainNormal: 2, condition: 'Warm and partly cloudy', foggy: false }, rainSeries: [0, 0, 1, 0, 0, 0, 0], yieldByCrop: { rice: 30, sugarcane: 650 },
  },
  {
    id: 'gurugram', name: 'Gurugram', hindi: 'गुरुग्राम', state: 'Haryana', zone: 'Haryana plains', lat: 28.459, lng: 77.026,
    soil: 'Alluvial loam', primaryCrops: ['wheat', 'rice', 'mustard'], weather: { tmax: 20, tmin: 7, humidity: 58, rainNormal: 3, condition: 'Cool and hazy', foggy: true }, rainSeries: [0, 1, 2, 0, 0, 0, 0], yieldByCrop: { wheat: 46, rice: 48, mustard: 16 },
  },
  {
    id: 'shimla', name: 'Shimla', hindi: 'शिमला', state: 'Himachal Pradesh', zone: 'Western Himalaya', lat: 31.104, lng: 77.173,
    soil: 'Mountain loam', primaryCrops: ['wheat', 'rice', 'mustard'], weather: { tmax: 11, tmin: 1, humidity: 62, rainNormal: 5, condition: 'Cold with high-elevation cloud', foggy: true }, rainSeries: [0, 2, 2, 1, 0, 0, 0], yieldByCrop: { wheat: 24, rice: 20, mustard: 8 },
  },
  {
    id: 'ranchi', name: 'Ranchi', hindi: 'राँची', state: 'Jharkhand', zone: 'Chota Nagpur plateau', lat: 23.345, lng: 85.309,
    soil: 'Red and lateritic soil', primaryCrops: ['rice', 'mustard'], weather: { tmax: 24, tmin: 10, humidity: 58, rainNormal: 3, condition: 'Mild and mostly clear', foggy: false }, rainSeries: [0, 0, 1, 2, 0, 0, 0], yieldByCrop: { rice: 30, mustard: 10 },
  },
  {
    id: 'thiruvananthapuram', name: 'Thiruvananthapuram', hindi: 'തിരുവനന്തപുരം', state: 'Kerala', zone: 'Malabar coast', lat: 8.524, lng: 76.937,
    soil: 'Lateritic coastal soil', primaryCrops: ['rice', 'sugarcane'], weather: { tmax: 31, tmin: 23, humidity: 75, rainNormal: 6, condition: 'Warm and humid with showers', foggy: false }, rainSeries: [1, 2, 1, 3, 0, 1, 0], yieldByCrop: { rice: 35, sugarcane: 700 },
  },
  {
    id: 'imphal', name: 'Imphal', hindi: 'ইম্ফল', state: 'Manipur', zone: 'Imphal valley', lat: 24.817, lng: 93.936,
    soil: 'Valley alluvial soil', primaryCrops: ['rice', 'mustard'], weather: { tmax: 22, tmin: 8, humidity: 67, rainNormal: 5, condition: 'Cool with passing clouds', foggy: true }, rainSeries: [0, 2, 1, 1, 0, 0, 0], yieldByCrop: { rice: 40, mustard: 9 },
  },
  {
    id: 'shillong', name: 'Shillong', hindi: 'Shillong', state: 'Meghalaya', zone: 'Meghalaya plateau', lat: 25.578, lng: 91.893,
    soil: 'Mountain red loam', primaryCrops: ['rice', 'mustard'], weather: { tmax: 17, tmin: 7, humidity: 74, rainNormal: 8, condition: 'Cloudy with hill showers', foggy: true }, rainSeries: [2, 2, 3, 1, 0, 1, 0], yieldByCrop: { rice: 25, mustard: 8 },
  },
  {
    id: 'aizawl', name: 'Aizawl', hindi: 'आइज़ोल', state: 'Mizoram', zone: 'Mizoram hills', lat: 23.727, lng: 92.717,
    soil: 'Hilly red loam', primaryCrops: ['rice', 'mustard'], weather: { tmax: 21, tmin: 10, humidity: 72, rainNormal: 6, condition: 'Cloudy with light showers', foggy: true }, rainSeries: [1, 2, 1, 2, 0, 0, 0], yieldByCrop: { rice: 24, mustard: 7 },
  },
  {
    id: 'kohima', name: 'Kohima', hindi: 'कोहिमा', state: 'Nagaland', zone: 'Naga hills', lat: 25.675, lng: 94.109,
    soil: 'Hilly loam', primaryCrops: ['rice', 'mustard'], weather: { tmax: 19, tmin: 8, humidity: 70, rainNormal: 6, condition: 'Cool and cloudy', foggy: true }, rainSeries: [1, 2, 1, 1, 0, 0, 0], yieldByCrop: { rice: 22, mustard: 7 },
  },
  {
    id: 'gangtok', name: 'Gangtok', hindi: 'गान्तोक', state: 'Sikkim', zone: 'Eastern Himalaya', lat: 27.331, lng: 88.613,
    soil: 'Mountain loam', primaryCrops: ['rice', 'mustard'], weather: { tmax: 14, tmin: 4, humidity: 70, rainNormal: 6, condition: 'Cold with hill cloud', foggy: true }, rainSeries: [1, 2, 2, 1, 0, 0, 0], yieldByCrop: { rice: 18, mustard: 6 },
  },
  {
    id: 'agartala', name: 'Agartala', hindi: 'আগরতলা', state: 'Tripura', zone: 'Tripura plains', lat: 23.831, lng: 91.286,
    soil: 'Alluvial loam', primaryCrops: ['rice', 'mustard'], weather: { tmax: 26, tmin: 14, humidity: 70, rainNormal: 5, condition: 'Warm and cloudy', foggy: false }, rainSeries: [1, 1, 2, 1, 0, 0, 0], yieldByCrop: { rice: 44, mustard: 10 },
  },
  {
    id: 'dehradun', name: 'Dehradun', hindi: 'देहरादून', state: 'Uttarakhand', zone: 'Doon valley', lat: 30.316, lng: 78.032,
    soil: 'Valley alluvial soil', primaryCrops: ['wheat', 'rice', 'mustard'], weather: { tmax: 19, tmin: 6, humidity: 64, rainNormal: 5, condition: 'Cool with valley cloud', foggy: true }, rainSeries: [0, 2, 2, 1, 0, 0, 0], yieldByCrop: { wheat: 32, rice: 30, mustard: 10 },
  },
  {
    id: 'delhi', name: 'New Delhi', hindi: 'नई दिल्ली', state: 'Delhi', zone: 'National Capital Territory', lat: 28.614, lng: 77.209,
    soil: 'Alluvial loam', primaryCrops: ['wheat', 'rice', 'mustard'], weather: { tmax: 20, tmin: 7, humidity: 56, rainNormal: 3, condition: 'Hazy winter weather', foggy: true }, rainSeries: [0, 1, 1, 0, 0, 0, 0], yieldByCrop: { wheat: 42, rice: 45, mustard: 14 },
  },
  {
    id: 'srinagar', name: 'Srinagar', hindi: 'श्रीनगर', state: 'Jammu and Kashmir', zone: 'Kashmir valley', lat: 34.084, lng: 74.797,
    soil: 'Valley loam', primaryCrops: ['wheat', 'rice', 'mustard'], weather: { tmax: 7, tmin: -2, humidity: 66, rainNormal: 6, condition: 'Cold with possible snow', foggy: true }, rainSeries: [1, 2, 1, 2, 0, 0, 0], yieldByCrop: { wheat: 28, rice: 30, mustard: 9 },
  },
  {
    id: 'leh', name: 'Leh', hindi: 'लेह', state: 'Ladakh', zone: 'Cold desert', lat: 34.153, lng: 77.577,
    soil: 'High-altitude sandy soil', primaryCrops: ['wheat'], weather: { tmax: -2, tmin: -14, humidity: 30, rainNormal: 1, condition: 'Very cold and dry', foggy: false }, rainSeries: [0, 0, 0, 0, 0, 0, 0], yieldByCrop: { wheat: 12 },
  },
  {
    id: 'chandigarh', name: 'Chandigarh', hindi: 'ਚੰਡੀਗੜ੍ਹ', state: 'Chandigarh', zone: 'Shivalik foothills', lat: 30.734, lng: 76.779,
    soil: 'Alluvial loam', primaryCrops: ['wheat', 'rice', 'mustard'], weather: { tmax: 18, tmin: 6, humidity: 60, rainNormal: 4, condition: 'Cool with morning haze', foggy: true }, rainSeries: [0, 2, 1, 1, 0, 0, 0], yieldByCrop: { wheat: 44, rice: 47, mustard: 15 },
  },
  {
    id: 'sri-vijaya-puram', name: 'Sri Vijaya Puram', hindi: 'श्री विजय पुरम', state: 'Andaman and Nicobar Islands', zone: 'Bay of Bengal islands', lat: 11.624, lng: 92.727,
    soil: 'Coastal sandy loam', primaryCrops: ['rice'], weather: { tmax: 29, tmin: 24, humidity: 80, rainNormal: 7, condition: 'Tropical cloud and showers', foggy: false }, rainSeries: [2, 1, 2, 3, 1, 0, 0], yieldByCrop: { rice: 28 },
  },
  {
    id: 'silvassa', name: 'Silvassa', hindi: 'સિલવાસા', state: 'Dadra and Nagar Haveli and Daman and Diu', zone: 'Western coastal plains', lat: 20.276, lng: 73.008,
    soil: 'Lateritic soil', primaryCrops: ['rice', 'sugarcane'], weather: { tmax: 29, tmin: 17, humidity: 62, rainNormal: 3, condition: 'Warm and partly cloudy', foggy: false }, rainSeries: [0, 1, 1, 0, 0, 0, 0], yieldByCrop: { rice: 38, sugarcane: 600 },
  },
  {
    id: 'kavaratti', name: 'Kavaratti', hindi: 'കവരത്തി', state: 'Lakshadweep', zone: 'Arabian Sea islands', lat: 10.567, lng: 72.642,
    soil: 'Coral sandy soil', primaryCrops: ['rice'], weather: { tmax: 30, tmin: 26, humidity: 80, rainNormal: 5, condition: 'Warm and humid', foggy: false }, rainSeries: [1, 1, 2, 0, 1, 0, 0], yieldByCrop: { rice: 20 },
  },
  {
    id: 'puducherry', name: 'Puducherry', hindi: 'புதுச்சேரி', state: 'Puducherry', zone: 'Coromandel coast', lat: 11.942, lng: 79.808,
    soil: 'Coastal alluvial soil', primaryCrops: ['rice', 'sugarcane'], weather: { tmax: 29, tmin: 22, humidity: 74, rainNormal: 5, condition: 'Warm and humid', foggy: false }, rainSeries: [1, 1, 2, 1, 0, 1, 0], yieldByCrop: { rice: 44, sugarcane: 700 },
  },
]

export const DISTRICTS: District[] = ALL_CLIMATE_DISTRICTS.slice(0, 9)
export const INDIA_CLIMATE_DISTRICTS: District[] = ALL_CLIMATE_DISTRICTS

export const DISTRICT_BY_ID: Record<string, District> = Object.fromEntries(
  INDIA_CLIMATE_DISTRICTS.map((d) => [d.id, d]),
)

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const DAY_DATES = ['28 Dec', '29 Dec', '30 Dec', '31 Dec', '1 Jan', '2 Jan', '3 Jan']
const WOBBLE = [0, 1.5, -1, 1, 0.5, -1.5, 1]

const forecastCache = new Map<string, ForecastDay[]>()

export function getForecast(districtId: string): ForecastDay[] {
  const cached = forecastCache.get(districtId)
  if (cached) return cached
  const district = DISTRICT_BY_ID[districtId]
  if (!district) return []
  const days = district.rainSeries.map((rain, i) => {
    const tmax = Math.round((district.weather.tmax + WOBBLE[i] - (rain > 4 ? 1.5 : 0)) * 10) / 10
    const tmin = Math.round((district.weather.tmin + WOBBLE[(i + 3) % 7] * 0.6 + (rain > 4 ? 1 : 0)) * 10) / 10
    const humidity = Math.min(98, Math.round(district.weather.humidity + (rain > 1 ? 5 : -4) + WOBBLE[i]))
    const condition =
      rain >= 8 ? 'Rain' : rain >= 1 ? 'Light rain' : district.weather.foggy && i < 3 ? 'Fog' : i < 4 ? 'Partly cloudy' : 'Clear'
    return { day: WEEKDAYS[i], date: DAY_DATES[i], tmax, tmin, rain, humidity, condition }
  })
  forecastCache.set(districtId, days)
  return days
}

export function rain7d(district: District): number {
  return district.rainSeries.reduce((sum, mm) => sum + mm, 0)
}

/** First dry window (two consecutive days below 1 mm) starting from today. */
export function dryWindow(district: District): { date: string; day: string } | null {
  const forecast = getForecast(district.id)
  for (let i = 0; i < forecast.length - 1; i++) {
    if (forecast[i].rain < 1 && forecast[i + 1].rain < 1) {
      return { date: forecast[i].date, day: forecast[i].day }
    }
  }
  return null
}

export interface Mandi {
  id: string
  name: string
  town: string
  lat: number
  lng: number
  /** buyer demand index, 0–100 */
  demand: number
  /** arrivals today, tonnes */
  arrivalsT: number
  prices: Record<CropId, number>
}

export const MANDIS: Mandi[] = [
  { id: 'agra', name: 'Agra Mandi', town: 'Agra', lat: 27.184, lng: 78.021, demand: 72, arrivalsT: 310, prices: { potato: 1180, wheat: 2510, rice: 2440, mustard: 6180, sugarcane: 362 } },
  { id: 'mathura', name: 'Mathura Mandi', town: 'Mathura', lat: 27.4924, lng: 77.6737, demand: 81, arrivalsT: 245, prices: { potato: 1250, wheat: 2480, rice: 2420, mustard: 6120, sugarcane: 360 } },
  { id: 'hathras', name: 'Hathras Mandi', town: 'Hathras', lat: 27.5956, lng: 78.0527, demand: 58, arrivalsT: 140, prices: { potato: 1105, wheat: 2470, rice: 2400, mustard: 6100, sugarcane: 358 } },
  { id: 'firozabad', name: 'Firozabad Mandi', town: 'Firozabad', lat: 27.1591, lng: 78.3957, demand: 52, arrivalsT: 165, prices: { potato: 1085, wheat: 2440, rice: 2390, mustard: 6050, sugarcane: 355 } },
  { id: 'aligarh', name: 'Aligarh Mandi', town: 'Aligarh', lat: 27.8974, lng: 78.088, demand: 64, arrivalsT: 190, prices: { potato: 1155, wheat: 2490, rice: 2410, mustard: 6110, sugarcane: 360 } },
  { id: 'kanpur', name: 'Kanpur Mandi', town: 'Kanpur', lat: 26.466, lng: 80.29, demand: 86, arrivalsT: 420, prices: { potato: 1310, wheat: 2520, rice: 2460, mustard: 6210, sugarcane: 368 } },
  { id: 'lucknow', name: 'Lucknow Mandi', town: 'Lucknow', lat: 26.8899, lng: 80.9462, demand: 88, arrivalsT: 395, prices: { potato: 1285, wheat: 2530, rice: 2470, mustard: 6230, sugarcane: 366 } },
  { id: 'gorakhpur', name: 'Gorakhpur Mandi', town: 'Gorakhpur', lat: 26.7725, lng: 83.365, demand: 70, arrivalsT: 230, prices: { potato: 1225, wheat: 2485, rice: 2405, mustard: 6130, sugarcane: 360 } },
  { id: 'varanasi', name: 'Varanasi Mandi', town: 'Varanasi', lat: 25.3305, lng: 82.9855, demand: 79, arrivalsT: 275, prices: { potato: 1265, wheat: 2505, rice: 2450, mustard: 6190, sugarcane: 364 } },
  { id: 'prayagraj', name: 'Prayagraj Mandi', town: 'Prayagraj', lat: 25.4465, lng: 81.8604, demand: 69, arrivalsT: 250, prices: { potato: 1205, wheat: 2495, rice: 2425, mustard: 6160, sugarcane: 362 } },
  { id: 'meerut', name: 'Meerut Mandi', town: 'Meerut', lat: 28.977, lng: 77.707, demand: 82, arrivalsT: 340, prices: { potato: 1165, wheat: 2500, rice: 2430, mustard: 6140, sugarcane: 361 } },
  { id: 'azamgarh', name: 'Azamgarh Mandi', town: 'Azamgarh', lat: 26.0725, lng: 83.191, demand: 55, arrivalsT: 120, prices: { potato: 1210, wheat: 2470, rice: 2400, mustard: 6110, sugarcane: 358 } },
  { id: 'bareilly', name: 'Bareilly Mandi', town: 'Bareilly', lat: 28.373, lng: 79.425, demand: 62, arrivalsT: 205, prices: { potato: 1135, wheat: 2460, rice: 2390, mustard: 6080, sugarcane: 356 } },
  { id: 'farrukhabad', name: 'Farrukhabad Mandi', town: 'Farrukhabad', lat: 27.39, lng: 79.58, demand: 66, arrivalsT: 186, prices: { potato: 1225, wheat: 2490, rice: 2415, mustard: 6120, sugarcane: 359 } },
  { id: 'shahjahanpur', name: 'Shahjahanpur Mandi', town: 'Shahjahanpur', lat: 27.883, lng: 79.91, demand: 54, arrivalsT: 148, prices: { potato: 1120, wheat: 2450, rice: 2380, mustard: 6070, sugarcane: 356 } },
  { id: 'jaunpur', name: 'Jaunpur Mandi', town: 'Jaunpur', lat: 25.753, lng: 82.686, demand: 57, arrivalsT: 132, prices: { potato: 1195, wheat: 2475, rice: 2405, mustard: 6095, sugarcane: 358 } },
]

export const MANDI_BY_ID: Record<string, Mandi> = Object.fromEntries(
  MANDIS.map((m) => [m.id, m]),
)

export interface ColdStorage {
  id: string
  name: string
  town: string
  lat: number
  lng: number
  capacityT: number
  usedT: number
  /** current chamber temperature, °C */
  tempC: number
  /** current relative humidity, % */
  humidity: number
  /** ₹ per quintal per month */
  ratePerQtlMonth: number
  power: 'Solar-backed' | 'Grid + DG' | 'Grid only'
  operator: string
  storedDays: number
}

export const COLD_STORAGES: ColdStorage[] = [
  { id: 'yamuna-agra', name: 'Yamuna Cold Chain', town: 'Agra', lat: 27.155, lng: 78.036, capacityT: 14000, usedT: 12950, tempC: 4.4, humidity: 88, ratePerQtlMonth: 20, power: 'Solar-backed', operator: 'Agra FPO Federation', storedDays: 46 },
  { id: 'sikandra-agra', name: 'Sikandra Potato Cold Store', town: 'Agra', lat: 27.213, lng: 77.948, capacityT: 8000, usedT: 6100, tempC: 3.6, humidity: 90, ratePerQtlMonth: 24, power: 'Grid + DG', operator: 'Sikandra Kisan Samiti', storedDays: 38 },
  { id: 'braj-mathura', name: 'Braj Cold Storage', town: 'Mathura', lat: 27.474, lng: 77.69, capacityT: 9500, usedT: 8200, tempC: 4.1, humidity: 87, ratePerQtlMonth: 23, power: 'Grid + DG', operator: 'Braj Agro LLP', storedDays: 41 },
  { id: 'kisan-hathras', name: 'Kisan Suvidha Cold Store', town: 'Hathras', lat: 27.584, lng: 78.06, capacityT: 6000, usedT: 4200, tempC: 3.8, humidity: 89, ratePerQtlMonth: 19, power: 'Solar-backed', operator: 'Hathras FPO', storedDays: 33 },
  { id: 'shivani-firozabad', name: 'Shivani Cold Storage', town: 'Firozabad', lat: 27.142, lng: 78.384, capacityT: 5500, usedT: 3900, tempC: 4.0, humidity: 88, ratePerQtlMonth: 19, power: 'Grid only', operator: 'Shivani Agro', storedDays: 29 },
  { id: 'aligarh-krishi', name: 'Aligarh Krishi Cold Chain', town: 'Aligarh', lat: 27.883, lng: 78.083, capacityT: 7000, usedT: 5400, tempC: 4.2, humidity: 86, ratePerQtlMonth: 20, power: 'Grid + DG', operator: 'Aligarh Kisan Producer Co.', storedDays: 36 },
  { id: 'panki-kanpur', name: 'Panki Cold Storage', town: 'Kanpur', lat: 26.472, lng: 80.268, capacityT: 10000, usedT: 7100, tempC: 4.3, humidity: 87, ratePerQtlMonth: 22, power: 'Grid + DG', operator: 'Panki Cold Chain Pvt Ltd', storedDays: 44 },
  { id: 'sitapur-lucknow', name: 'Sitapur Road Cold Hub', town: 'Lucknow', lat: 26.874, lng: 80.932, capacityT: 9000, usedT: 6300, tempC: 4.0, humidity: 88, ratePerQtlMonth: 23, power: 'Solar-backed', operator: 'Awadh Cold Logistics', storedDays: 40 },
  { id: 'gorakhpur-cold', name: 'Gorakhpur Cold Storage', town: 'Gorakhpur', lat: 26.742, lng: 83.358, capacityT: 12000, usedT: 9900, tempC: 4.2, humidity: 87, ratePerQtlMonth: 21, power: 'Grid + DG', operator: 'Purvanchal Cold Chain', storedDays: 48 },
  { id: 'rajatalab-varanasi', name: 'Rajatalab Cold Chain', town: 'Varanasi', lat: 25.331, lng: 82.985, capacityT: 7500, usedT: 5100, tempC: 4.1, humidity: 86, ratePerQtlMonth: 22, power: 'Grid + DG', operator: 'Kashi Farmers Union', storedDays: 34 },
  { id: 'naini-prayagraj', name: 'Naini Cold Storage', town: 'Prayagraj', lat: 25.402, lng: 81.868, capacityT: 8000, usedT: 5900, tempC: 4.4, humidity: 85, ratePerQtlMonth: 21, power: 'Grid only', operator: 'Naini Agro Cold', storedDays: 31 },
  { id: 'meerut-farmers', name: 'Meerut Farmers Cold Hub', town: 'Meerut', lat: 28.968, lng: 77.72, capacityT: 11000, usedT: 8600, tempC: 4.3, humidity: 88, ratePerQtlMonth: 22, power: 'Solar-backed', operator: 'Meerut FPO Cluster', storedDays: 42 },
  { id: 'azamgarh-cold', name: 'Azamgarh Cold Storage', town: 'Azamgarh', lat: 26.062, lng: 83.199, capacityT: 5000, usedT: 3300, tempC: 4.0, humidity: 87, ratePerQtlMonth: 20, power: 'Grid only', operator: 'Azamgarh Kisan Seva', storedDays: 27 },
  { id: 'bareilly-agro', name: 'Bareilly Agro Cold Chain', town: 'Bareilly', lat: 28.358, lng: 79.423, capacityT: 6500, usedT: 4100, tempC: 4.2, humidity: 86, ratePerQtlMonth: 20, power: 'Grid + DG', operator: 'Rohilkhand Cold Co.', storedDays: 35 },
]

export const STORAGE_BY_ID: Record<string, ColdStorage> = Object.fromEntries(
  COLD_STORAGES.map((s) => [s.id, s]),
)

export interface FarmerProfile {
  id: string
  name: string
  village: string
  districtId: string
  crop: CropId
  areaHa: number
  harvestDate: string
  story: string
}

export const FARMERS: FarmerProfile[] = [
  {
    id: 'ramesh',
    name: 'Ramesh Yadav',
    village: 'Kheria, Agra',
    districtId: 'agra',
    crop: 'potato',
    areaHa: 1.15,
    harvestDate: '2026-12-31',
    story: 'Potato ready to lift this week. Fog and a wet spell are forecast; the nearest cold store is nearly full.',
  },
  {
    id: 'lakshmi',
    name: 'Lakshmi Narayan',
    village: 'Maharajpur, Kanpur Nagar',
    districtId: 'kanpur',
    crop: 'potato',
    areaHa: 2.2,
    harvestDate: '2027-01-06',
    story: 'Larger potato plot close to Kanpur Mandi. Weighing price against transport and storage hold.',
  },
  {
    id: 'sunita',
    name: 'Sunita Devi',
    village: 'Sahjanwa, Gorakhpur',
    districtId: 'gorakhpur',
    crop: 'wheat',
    areaHa: 1.8,
    harvestDate: '2027-03-25',
    story: 'Wheat at tillering. Wants irrigation timing and a watch on dry spells through the season.',
  },
  {
    id: 'seema',
    name: 'Seema Verma',
    village: 'Pindra, Varanasi',
    districtId: 'varanasi',
    crop: 'mustard',
    areaHa: 1.4,
    harvestDate: '2027-02-18',
    story: 'Mustard in pod filling. Deciding whether a late sale is worth the storage cost.',
  },
  {
    id: 'rajpal',
    name: 'Rajpal Singh',
    village: 'Mawana, Meerut',
    districtId: 'meerut',
    crop: 'sugarcane',
    areaHa: 1.6,
    harvestDate: '2027-01-15',
    story: 'Sugarcane for the January mill slot. Cold wave and fog over the Ganga canal belt.',
  },
  {
    id: 'anwar',
    name: 'Anwar Ali',
    village: 'Mubarakpur, Azamgarh',
    districtId: 'azamgarh',
    crop: 'potato',
    areaHa: 0.9,
    harvestDate: '2026-12-29',
    story: 'Small potato holding harvested early. Price spread between Azamgarh and Varanasi is wide.',
  },
]

export const FARMER_BY_ID: Record<string, FarmerProfile> = Object.fromEntries(
  FARMERS.map((f) => [f.id, f]),
)

export function yieldFor(districtId: string, cropId: CropId): number {
  const district = DISTRICT_BY_ID[districtId]
  return district?.yieldByCrop[cropId] ?? CROPS[cropId].yieldPerHa
}

export function estimatedQty(farmer: FarmerProfile): number {
  return Math.round(farmer.areaHa * yieldFor(farmer.districtId, farmer.crop))
}

/** Farm coordinates: the district centre nudged into its rural belt. */
export function farmerOrigin(district: District) {
  return {
    lat: Number((district.lat - 0.055).toFixed(4)),
    lng: Number((district.lng + 0.04).toFixed(4)),
  }
}
