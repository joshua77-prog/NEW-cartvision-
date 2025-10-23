import React from 'react'
import { useState } from 'react'
import { useRouter } from 'next/router'
import { useApp } from '../context/app'

export default function TrolleyAssociationPage() {
  const router = useRouter()
  const { trolleyId, connectTrolley, disconnectTrolley } = useApp()
  const [id, setId] = useState(trolleyId || '')

  const onConnect = (e) => {
    e.preventDefault()
    if (!id.trim()) return
    connectTrolley(id.trim())
    router.push('/cart')
  }

  const onDisconnect = () => {
    disconnectTrolley()
  }

  return (
    <main style={{ padding: 24 }}>
      <h1>Trolley Association</h1>
      <p>Associate carts/trolleys with users or devices here.</p>

      <form onSubmit={onConnect} style={{ display:'grid', gap:12, maxWidth:420, marginTop:16 }}>
        <label htmlFor="trolleyId">Trolley ID</label>
        <input
          id="trolleyId"
          className="input"
          placeholder="Enter trolley/device ID"
          value={id}
          onChange={(e)=>setId(e.target.value)}
        />
        <div style={{ display:'flex', gap:8 }}>
          <button type="submit" className="btn">Connect & Go to Cart</button>
          <button type="button" className="btn" onClick={onDisconnect}>
            Disconnect
          </button>
        </div>
      </form>
    </main>
  )
}