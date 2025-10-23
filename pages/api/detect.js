// Next.js API route to proxy an image frame to a YOLO detection service
// Configure the external service URL via environment variable YOLO_API_URL
// Expected request: POST { image: 'data:image/jpeg;base64,...' }
// Response: { detections: [{ class: 'coffee', score: 0.92, bbox: [x,y,w,h] }, ...] }

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { image } = req.body || {}
  if (!image || typeof image !== 'string' || !image.startsWith('data:image/')) {
    return res.status(400).json({ error: 'Missing image (data URL)' })
  }

  const YOLO_API_URL = process.env.YOLO_API_URL || 'http://127.0.0.1:5001/detect'
  try {
    if (!YOLO_API_URL) {
      // Fallback mock: return empty detections to keep client flow working
      return res.status(200).json({ detections: [] })
    }

    // Forward to external detector
    const resp = await fetch(YOLO_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image }),
    })
    if (!resp.ok) {
      const text = await resp.text()
      console.error('Upstream detection error:', text)
      return res.status(502).json({ error: 'Upstream detection error', details: text })
    }
    const data = await resp.json()
    // Normalize to { detections: [{ class, score, bbox }] }
    const detections = Array.isArray(data.detections) ? data.detections : (Array.isArray(data) ? data : [])
    try {
      const classes = detections.map(d => d.class || d.label || d.name)
      console.log('[YOLO] detections:', classes)
    } catch {}
    return res.status(200).json({ detections })
  } catch (err) {
    console.error('Detection proxy error:', err)
    return res.status(500).json({ error: 'Detection proxy failed', details: String(err) })
  }
}
