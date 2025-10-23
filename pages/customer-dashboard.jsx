import React, { useEffect, useMemo, useState } from 'react'
import { supabase } from '../src/lib/supabaseClient'
import { useApp } from '../context/app'

export default function CustomerDashboard() {
  const { trolleyId, connectTrolley } = useApp()
  const [cartId, setCartId] = useState(trolleyId || '')
  const [customerId, setCustomerId] = useState('')
  const [items, setItems] = useState([])
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:5000'

  const total = useMemo(() => items.reduce((s,i)=> s + Number(i.price||0) * Number(i.quantity||0), 0), [items])

  const createCart = async () => {
    const resp = await fetch(`${backendUrl}/carts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer_id: customerId || null }),
    })
    const data = await resp.json()
    const id = data?.cart?.cart_id
    if (id) {
      setCartId(id)
      connectTrolley(id)
      await fetchItems(id)
    }
  }

  const fetchItems = async (id = cartId) => {
    if (!id) return
    const resp = await fetch(`${backendUrl}/carts/${id}/items`)
    const data = await resp.json()
    setItems(Array.isArray(data.items) ? data.items : [])
  }

  useEffect(() => {
    if (!cartId) return
    const channel = supabase
      .channel('cart-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cart_items', filter: `cart_id=eq.${cartId}` }, payload => {
        fetchItems(cartId)
      })
      .subscribe()
    return () => { try { supabase.removeChannel(channel) } catch {} }
  }, [cartId])

  return (
    <div className="card" style={{padding:16}}>
      <h1 className="h1">Customer Dashboard</h1>

      <div className="grid" style={{marginTop:12}}>
        <div className="card" style={{display:'grid', gap:8}}>
          <label className="muted">Customer ID (optional)</label>
          <input className="input" value={customerId} onChange={e=>setCustomerId(e.target.value)} placeholder="UUID or leave blank" />
          <button className="btn" onClick={createCart}>Create Cart</button>
          <div className="muted">Cart ID: {cartId || '—'}</div>
        </div>

        <div className="card">
          <div style={{display:'flex', justifyContent:'space-between'}}>
            <strong>Items in Cart</strong>
            <strong>Total: ₹{total.toFixed(2)}</strong>
          </div>
          <div style={{marginTop:8, display:'grid', gap:8}}>
            {items.length === 0 ? (
              <div className="muted">No items yet. Use the Cart page scanner to add items.</div>
            ) : items.map(it => (
              <div key={it.cart_item_id} className="card" style={{display:'grid', gridTemplateColumns:'1fr auto auto', gap:8, alignItems:'center'}}>
                <div>
                  <div><strong>{it.products?.name || it.product_id}</strong></div>
                  <div className="muted">{it.products?.category || ''}</div>
                </div>
                <div className="muted">Qty: {it.quantity}</div>
                <div>₹{Number(it.price||0).toFixed(2)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
