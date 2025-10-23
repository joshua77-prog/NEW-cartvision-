// Simple demo product catalog. Map barcode/QR code text -> product details
// In a real app, fetch this from a backend or database.
export const PRODUCT_CATALOG = {
  // EAN/UPC examples (you can replace with your actual store barcodes)
  '8901030702378': {
    id: 'tea-taj',
    product_name: 'Taj Mahal Tea 100g',
    product_code: '8901030702378',
    price: 85.0,
    image_url: 'https://images.unsplash.com/photo-1517683854517-4054e2b3b56d?q=80&w=400',
    weightKg: 0.1,
  },
  '8908001157006': {
    id: 'dairymilk-55',
    product_name: 'Cadbury Dairy Milk 55g',
    product_code: '8908001157006',
    price: 45.0,
    image_url: 'https://images.unsplash.com/photo-1548907040-4bea9b6f10b1?q=80&w=400',
    weightKg: 0.055,
  },
  '8901725181248': {
    id: 'maggi-70',
    product_name: 'Maggi Noodles 70g',
    product_code: '8901725181248',
    price: 14.0,
    image_url: 'https://images.unsplash.com/photo-1604908177075-1e04d2cf92cf?q=80&w=400',
    weightKg: 0.07,
  },

  // QR examples: encode exact strings as QR and scan
  'QR:APPLE': {
    id: 'apple-1',
    product_name: 'Apple (1 pc)',
    product_code: 'QR:APPLE',
    price: 30.0,
    image_url: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?q=80&w=400',
    weightKg: 0.18,
  },
  'QR:BANANA': {
    id: 'banana-1',
    product_name: 'Banana (1 pc)',
    product_code: 'QR:BANANA',
    price: 8.0,
    image_url: 'https://images.unsplash.com/photo-1571772805064-207c8435df79?q=80&w=400',
    weightKg: 0.12,
  },
};

export function resolveProductFromCode(text) {
  if (!text) return null;
  // Normalize
  const code = String(text).trim();
  if (PRODUCT_CATALOG[code]) return PRODUCT_CATALOG[code];
  // Some QR payloads might contain "CODE:<value>"
  const m = code.match(/CODE:([^\s]+)/i);
  if (m && PRODUCT_CATALOG[m[1]]) return PRODUCT_CATALOG[m[1]];
  return null;
}
