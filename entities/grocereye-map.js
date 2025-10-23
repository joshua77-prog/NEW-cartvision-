// Mapping from YOLOv8 class names to product entries in our catalog
// Adjust and extend these mappings as you integrate your trained classes
import { PRODUCT_CATALOG } from '../yolov8/products'
import PRICE_MAP from '../yolov8/price-map.json'
import CLASS_NAMES from '../yolov8/class_names.json'
import WEIGHT_MAP from '../yolov8/weight-map.json'

const CLASS_TO_CODE = {
  apple: 'QR:APPLE',
  banana: 'QR:BANANA',
  coffee: '8901030702378', // maps to Taj Mahal Tea 100g (demo) - adjust as needed
  tea: '8901030702378',
  milk: 'QR:MILK',
  water: 'QR:WATER',
  pasta: '8901725181248', // Maggi as placeholder
  beans: 'QR:BEANS',
  candy: 'QR:CANDY',
  chocolate: '8908001157006',
  vinegar: 'QR:VINEGAR',
  corn: 'QR:CORN',
  soda: 'QR:SODA',
  juice: 'QR:JUICE',
}

export function resolveProductFromGrocerEye(cls) {
  if (!cls) return null
  const key = String(cls).toLowerCase()
  // Prefer exact class name match from dataset-driven price map
  try {
    const nameExact = Object.keys(PRICE_MAP).find(n => n.toLowerCase() === key)
    if (nameExact) {
      const price = PRICE_MAP[nameExact]
      const titleExact = String(nameExact).replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\b\w/g, m => m.toUpperCase())
      const slugExact = String(nameExact).toLowerCase().replace(/[^a-z0-9]+/g, '-')
      const wkg = (WEIGHT_MAP && typeof WEIGHT_MAP[nameExact] === 'number') ? WEIGHT_MAP[nameExact] : 0.1
      return {
        id: `auto-${slugExact}`,
        product_name: titleExact,
        product_code: `AUTO:${slugExact}`,
        price,
        image_url: '',
        weightKg: wkg,
      }
    }
  } catch {}
  const code = CLASS_TO_CODE[key]
  if (code && PRODUCT_CATALOG[code]) return PRODUCT_CATALOG[code]
  // Coarse keyword fallback to handle fine-grained names (e.g., 'Golden-Delicious' → apple)
  const coarse = [
    { kw: ['apple', 'golden-delicious', 'granny-smith', 'royal-gala', 'red-delicious', 'pink-lady'], map: 'apple' },
    { kw: ['banana'], map: 'banana' },
    { kw: ['milk', 'oat-milk', 'soy-milk'], map: 'milk' },
    { kw: ['juice', 'grapefruit'], map: 'juice' },
    { kw: ['chocolate', 'cadbury'], map: 'chocolate' },
    { kw: ['pasta', 'noodles', 'maggi'], map: 'pasta' },
    { kw: ['tea'], map: 'tea' },
    { kw: ['water'], map: 'water' },
    { kw: ['beans'], map: 'beans' },
    { kw: ['candy'], map: 'candy' },
    { kw: ['vinegar'], map: 'vinegar' },
    { kw: ['corn'], map: 'corn' },
    { kw: ['soda'], map: 'soda' },
  ]
  for (const c of coarse) {
    if (c.kw.some(k => key.includes(k))) {
      const mapped = CLASS_TO_CODE[c.map]
      if (mapped && PRODUCT_CATALOG[mapped]) return PRODUCT_CATALOG[mapped]
    }
  }
  const title = String(cls).replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\b\w/g, m => m.toUpperCase())
  const slug = String(cls).toLowerCase().replace(/[^a-z0-9]+/g, '-')
  // Deterministic pseudo-random price generator based on class name
  let h = 2166136261 >>> 0
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i)
    h = Math.imul(h, 16777619) >>> 0
  }
  const rand01 = (h % 1000) / 1000 // 0..0.999
  // Price bands by coarse type for more realistic ranges
  const bands = [
    { kw: ['water'], min: 10, max: 40 },
    { kw: ['banana', 'apple', 'tomato', 'onion', 'potato'], min: 20, max: 120 },
    { kw: ['milk', 'yoghurt', 'soy', 'oat'], min: 30, max: 120 },
    { kw: ['juice'], min: 40, max: 160 },
    { kw: ['chocolate', 'candy'], min: 30, max: 120 },
    { kw: ['pasta', 'noodles', 'bread', 'rice', 'cereal'], min: 20, max: 150 },
    { kw: ['tea', 'coffee'], min: 60, max: 250 },
    { kw: ['soda'], min: 30, max: 120 },
    { kw: ['vinegar'], min: 40, max: 180 },
  ]
  let minP = 30, maxP = 200
  for (const b of bands) {
    if (b.kw.some(k => key.includes(k))) { minP = b.min; maxP = b.max; break }
  }
  const chosen = Math.round(minP + rand01 * (maxP - minP))
  // Deterministic weight fallback or dataset-provided weight if present
  let wkg = 0.1
  try {
    const nameExact = Object.keys(WEIGHT_MAP || {}).find(n => n.toLowerCase() === key)
    if (nameExact && typeof WEIGHT_MAP[nameExact] === 'number') {
      wkg = WEIGHT_MAP[nameExact]
    } else {
      let hh = 2166136261 >>> 0
      for (let i = 0; i < key.length; i++) { hh ^= key.charCodeAt(i); hh = Math.imul(hh, 16777619) >>> 0 }
      const r = (hh % 1000) / 1000
      wkg = Math.round((0.05 + r * (1.0 - 0.05)) * 1000) / 1000
    }
  } catch {}
  return {
    id: `auto-${slug}`,
    product_name: title,
    product_code: `AUTO:${slug}`,
    price: chosen,
    image_url: '',
    weightKg: wkg,
  }
}
