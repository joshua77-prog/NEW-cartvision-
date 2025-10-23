import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import NeumorphicCard from '../components/neumorphic/neumorphiccard.jsx'
import CartItemCard from '../components/cart/cartitemcard.jsx'
import { useApp } from '../context/app'
import toast from 'react-hot-toast'
import { resolveProductFromCode } from '../entities/products'
import { resolveProductFromGrocerEye } from '../entities/grocereye-map'

export default function CartPage() {
  const { cart, updateQty, removeItem, stats, addItem, trolleyId } = useApp()
  const [showScanner, setShowScanner] = useState(false)
  const videoRef = useRef(null)
  const codeReaderRef = useRef(null)
  const lastCodeRef = useRef('')
  const lastScanAtRef = useRef(0)
  const [detecting, setDetecting] = useState(false)

  const openScanner = async () => {
    // Secure context check: getUserMedia requires HTTPS or localhost
    if (typeof window !== 'undefined') {
      const isLocalhost = location.hostname === 'localhost' || location.hostname === '127.0.0.1'
      if (!window.isSecureContext && !isLocalhost) {
        toast.error('Camera requires HTTPS or localhost. Please open the app on https or localhost.')
        return
      }
    }
    setShowScanner(true)
  }

  // Start/stop scanner tied to modal visibility so the video element exists
  useEffect(() => {
    if (!showScanner) return
    let cancelled = false

    const start = async () => {
      try {
        // Ensure video element is mounted
        await new Promise(r => setTimeout(r, 0))
        if (!videoRef.current) return
        if (!codeReaderRef.current) {
          // Use require instead of dynamic import to avoid chunk/HMR issues
          // This executes only on client inside the effect.
          // eslint-disable-next-line global-require
          const zxing = require('@zxing/browser')
          codeReaderRef.current = new zxing.BrowserMultiFormatReader()
        }
        const codeReader = codeReaderRef.current
        lastCodeRef.current = ''
        lastScanAtRef.current = 0

        await codeReader.decodeFromVideoDevice(
          undefined,
          videoRef.current,
          (result, err) => {
            if (cancelled) return
            if (result) {
              const text = result.getText()
              const now = Date.now()
              if (text === lastCodeRef.current && now - lastScanAtRef.current < 1500) return
              lastCodeRef.current = text
              lastScanAtRef.current = now

              const product = resolveProductFromCode(text)
              if (product) {
                addItem(product)
                toast.success(`Added: ${product.product_name}`)
              } else {
                toast.error(`Unrecognized code: ${text}`)
              }
            }
          }
        )
      } catch (err) {
        console.error('Camera error:', err)
        const name = err && (err.name || err.code)
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          toast.error('Camera permission denied. Please allow access in your browser settings.')
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          toast.error('No camera device found.')
        } else if (name === 'NotReadableError') {
          toast.error('Camera is already in use by another application.')
        } else if (name === 'OverconstrainedError') {
          toast.error('Requested camera constraints are not supported.')
        } else {
          toast.error('Unable to access camera. Check permissions and secure context.')
        }
      }
    }

    start()
    return () => { cancelled = true }
  }, [showScanner, addItem])

  const closeScanner = () => {
    setShowScanner(false)
    // stop ZXing reader
    if (codeReaderRef.current) {
      try { codeReaderRef.current.reset(); } catch {}
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }

  const detectFromFrame = async () => {
    if (!videoRef.current) return
    try {
      setDetecting(true)
      // Capture current frame to a canvas
      const video = videoRef.current
      const canvas = document.createElement('canvas')
      const w = video.videoWidth || 640
      const h = video.videoHeight || 480
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      ctx.drawImage(video, 0, 0, w, h)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9)

      const resp = await fetch('/api/detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: dataUrl }),
      })
      if (!resp.ok) {
        const text = await resp.text()
        toast.error('Detection failed')
        console.error('Detection error:', text)
        return
      }
      const { detections = [] } = await resp.json()
      let added = 0
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:5000'
      detections.forEach(async d => {
        const cls = d.class || d.label || d.name
        const product = resolveProductFromGrocerEye(cls)
        if (product) {
          addItem(product)
          added += 1
          try {
            await fetch(`${backendUrl}/scan`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                cart_id: trolleyId || 'LOCAL-CART',
                product_name: product.product_name,
                confidence: typeof d.score === 'number' ? d.score : null,
              }),
            })
          } catch {}
        }
      })
      if (added > 0) toast.success(`Added ${added} item(s) from detection`)
      else toast('No mapped items detected')
    } catch (e) {
      console.error('Detect error:', e)
      toast.error('Detection error')
    } finally {
      setDetecting(false)
    }
  }

  return (
    <div className="grid grid-2">
      <section className="card">
        <h1 className="h1">Shopping Cart</h1>
        <div style={{marginTop:8}}>
          <button className="btn" onClick={openScanner}>Scan Product</button>
        </div>
      </section>

      <section>
        {cart.length === 0 ? (
          <NeumorphicCard className="card">
            <p className="muted">Your cart is empty</p>
          </NeumorphicCard>
        ) : (
          cart.map(item => (
            <CartItemCard key={item.id} item={item}
              onUpdateQuantity={(id, delta)=>updateQty(id, delta)}
              onRemove={(id)=>removeItem(id)}
            />
          ))
        )}
      </section>

      <NeumorphicCard className="card">
        <h2 className="h2">Cart Summary</h2>
        <div className="grid">
          <div className="card" style={{display:'flex',justifyContent:'space-between'}}>
            <span className="muted">Items</span>
            <strong>({stats.items})</strong>
          </div>
          <div className="card" style={{display:'flex',justifyContent:'space-between'}}>
            <span className="muted">Subtotal</span>
            <strong>₹{stats.subtotal.toFixed(2)}</strong>
          </div>
          <div className="card" style={{display:'flex',justifyContent:'space-between'}}>
            <span className="muted">GST (18%)</span>
            <strong>₹{stats.gst.toFixed(2)}</strong>
          </div>
          <div className="card" style={{display:'flex',justifyContent:'space-between'}}>
            <span className="muted">Total Weight</span>
            <strong>{stats.weight.toFixed(1)} kg</strong>
          </div>
          <div className="card" style={{display:'flex',justifyContent:'space-between'}}>
            <span className="muted">Total</span>
            <strong>₹{stats.total.toFixed(2)}</strong>
          </div>
        </div>
        <div style={{marginTop:12}}>
          <Link className="btn" href="/checkout">Proceed to Checkout</Link>
        </div>
      </NeumorphicCard>

      {showScanner && (
        <>
          <div className="modal-backdrop" onClick={closeScanner} />
          <div style={{position:'fixed', inset:0, display:'grid', placeItems:'center', zIndex:50}}>
            <div className="modal" style={{width:'min(640px, 92vw)', padding:16}}>
              <h2 className="h2" style={{marginBottom:8}}>Scan Product</h2>
              <div style={{position:'relative', borderRadius:12, overflow:'hidden', border:'1px solid rgba(148,163,184,.25)'}}>
                <video ref={videoRef} playsInline muted style={{width:'100%', height:'auto', display:'block', background:'#000'}} />
              </div>
              <div style={{display:'flex', justifyContent:'space-between', gap:8, marginTop:12}}>
                <button className="btn" onClick={detectFromFrame} disabled={detecting}>
                  {detecting ? 'Detecting…' : 'Detect Objects'}
                </button>
                <div style={{display:'flex', gap:8}}>
                  <button className="btn" onClick={closeScanner}>Close</button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
