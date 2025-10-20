import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import NeumorphicCard from '../components/neumorphic/neumorphiccard.jsx'
import CartItemCard from '../components/cart/cartitemcard.jsx'
import { useApp } from '../context/app'
import toast from 'react-hot-toast'

export default function CartPage() {
  const { cart, updateQty, removeItem, stats } = useApp()
  const [showScanner, setShowScanner] = useState(false)
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const openScanner = async () => {
    // Secure context check: getUserMedia requires HTTPS or localhost
    if (typeof window !== 'undefined') {
      const isLocalhost = location.hostname === 'localhost' || location.hostname === '127.0.0.1'
      if (!window.isSecureContext && !isLocalhost) {
        toast.error('Camera requires HTTPS or localhost. Please open the app on https or localhost.')
        return
      }
    }
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast.error('Camera API not available in this browser')
        return
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setShowScanner(true)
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

  const closeScanner = () => {
    setShowScanner(false)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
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
              <div style={{display:'flex', justifyContent:'flex-end', gap:8, marginTop:12}}>
                <button className="btn" onClick={closeScanner}>Close</button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
