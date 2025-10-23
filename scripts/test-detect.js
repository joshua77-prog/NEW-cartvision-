// Simple detector test: send a dataset image to YOLO service and print detections
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

async function main() {
  try {
    const relArg = process.argv[2] || '../yolov8/datasets/images/test/Anjou_001.jpg'
    const urlArg = process.argv[3] || process.env.YOLO_URL || 'http://127.0.0.1:5001/detect'
    const filePath = path.resolve(__dirname, relArg)
    if (!fs.existsSync(filePath)) {
      console.error('Image not found:', filePath)
      process.exit(1)
    }
    console.log('Testing image:', filePath)
    console.log('Detector URL:', urlArg)
    const buf = fs.readFileSync(filePath)
    const b64 = buf.toString('base64')
    const body = { image: `data:image/jpeg;base64,${b64}` }
    const res = await fetch(urlArg, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const json = await res.json()
    console.log(JSON.stringify(json, null, 2))
  } catch (err) {
    console.error('Error:', err)
    process.exit(1)
  }
}

main()
