import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [trolleyId, setTrolleyId] = useState('')
  const [cart, setCart] = useState([]) // [{id, product_name, product_code, price, quantity, weightKg, image_url}]

  const connectTrolley = useCallback((id) => setTrolleyId(id), [])
  const disconnectTrolley = useCallback(() => setTrolleyId(''), [])

  const addItem = useCallback((item) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + (item.quantity || 1) } : i)
      }
      return [...prev, { quantity: 1, weightKg: 1, ...item }]
    })
  }, [])

  const removeItem = useCallback((id) => {
    setCart(prev => prev.filter(i => i.id !== id))
  }, [])

  const updateQty = useCallback((id, delta) => {
    setCart(prev => prev.flatMap(i => {
      if (i.id !== id) return [i]
      const q = i.quantity + delta
      if (q <= 0) return []
      return [{ ...i, quantity: q }]
    }))
  }, [])

  const reset = useCallback(() => {
    setCart([])
    setTrolleyId('')
  }, [])

  const stats = useMemo(() => {
    const items = cart.reduce((n, i) => n + i.quantity, 0)
    const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0)
    const gst = subtotal * 0.18
    const total = subtotal + gst
    const weight = cart.reduce((w, i) => w + (i.weightKg || 0) * i.quantity, 0)
    return { items, subtotal, gst, total, weight }
  }, [cart])

  const value = useMemo(() => ({
    trolleyId, connectTrolley, disconnectTrolley,
    cart, addItem, removeItem, updateQty,
    stats, reset,
  }), [trolleyId, connectTrolley, disconnectTrolley, cart, addItem, removeItem, updateQty, stats, reset])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
