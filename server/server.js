const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json({ limit: '5mb' }))

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_KEY
if (!supabaseUrl || !supabaseKey) {
  console.warn('[server] Missing SUPABASE_URL or SUPABASE_KEY in environment')
}
const supabase = createClient(supabaseUrl || '', supabaseKey || '')

// Load weight map (kg per item) for receipt display
let weightMap = {}
try {
  const p = path.resolve(__dirname, '..', 'yolov8', 'weight-map.json')
  if (fs.existsSync(p)) {
    weightMap = JSON.parse(fs.readFileSync(p, 'utf-8'))
  }
} catch { weightMap = {} }

app.get('/', (_req, res) => res.json({ ok: true }))

// Create a new cart
app.post('/carts', async (req, res) => {
  try {
    const { customer_id } = req.body || {}
    const ins = await supabase.from('carts').insert([{ customer_id }]).select('*').single()
    if (ins.error) return res.status(500).json({ error: 'Cart create failed', details: ins.error.message })
    return res.json({ cart: ins.data })
  } catch (e) {
    return res.status(500).json({ error: 'Server error', details: String(e) })
  }
})

// Receipt: itemized bill for a cart
app.get('/carts/:id/receipt', async (req, res) => {
  try {
    const cart_id = req.params.id
    // Fetch cart
    const cartQ = await supabase.from('carts').select('*').eq('cart_id', cart_id).single()
    if (cartQ.error) return res.status(500).json({ error: 'Cart fetch failed', details: cartQ.error.message })
    if (!cartQ.data) return res.status(404).json({ error: 'Cart not found' })
    const cart = cartQ.data

    // Fetch items with product details
    const itemsQ = await supabase
      .from('cart_items')
      .select('quantity, price, products(name)')
      .eq('cart_id', cart_id)
    if (itemsQ.error) return res.status(500).json({ error: 'Items fetch failed', details: itemsQ.error.message })
    const items = (itemsQ.data || []).map(it => {
      const name = it.products?.name || 'Unknown'
      const qty = Number(it.quantity || 0)
      const price = Number(it.price || 0)
      const wkg = Number(weightMap[name] || 0)
      const gst = +(price * qty * 0.18).toFixed(2)
      const total = +(price * qty * 1.18).toFixed(2)
      return { name, quantity: qty, weight_kg: wkg, price, gst, total }
    })
    const subtotal = items.reduce((s, it) => s + (it.price * it.quantity), 0)
    const gst = +(subtotal * 0.18).toFixed(2)
    const total = +(subtotal * 1.18).toFixed(2)

    return res.json({
      customer_id: cart.customer_id || null,
      cart_id,
      date: cart.created_at ? new Date(cart.created_at).toISOString().slice(0,10) : null,
      time: cart.created_at ? new Date(cart.created_at).toISOString().slice(11,19) : null,
      items,
      subtotal: +subtotal.toFixed(2),
      gst,
      total,
    })
  } catch (e) {
    return res.status(500).json({ error: 'Server error', details: String(e) })
  }
})

// Add scan + cart item by product name
app.post('/scan', async (req, res) => {
  try {
    const { cart_id, product_name, confidence } = req.body || {}
    if (!cart_id || !product_name) return res.status(400).json({ error: 'cart_id and product_name required' })

    const { data: product, error: prodErr } = await supabase
      .from('products')
      .select('*')
      .eq('name', product_name)
      .single()
    if (prodErr) return res.status(500).json({ error: 'Product lookup failed', details: prodErr.message })
    if (!product) return res.status(404).json({ error: 'Product not found' })

    const scanIns = await supabase
      .from('scans')
      .insert([{ cart_id, product_id: product.product_id, confidence: confidence ?? null }])
    if (scanIns.error) return res.status(500).json({ error: 'Scan insert failed', details: scanIns.error.message })

    const cartIns = await supabase
      .from('cart_items')
      .insert([{ cart_id, product_id: product.product_id, quantity: 1, price: product.price_per_kg }])
    if (cartIns.error) return res.status(500).json({ error: 'Cart insert failed', details: cartIns.error.message })

    return res.json({ message: 'Item added to cart successfully', product })
  } catch (e) {
    return res.status(500).json({ error: 'Server error', details: String(e) })
  }
})

// Get cart items with product details
app.get('/carts/:id/items', async (req, res) => {
  try {
    const cart_id = req.params.id
    const { data, error } = await supabase
      .from('cart_items')
      .select('*, products(product_id, name, category, price_per_kg, image_url)')
      .eq('cart_id', cart_id)
    if (error) return res.status(500).json({ error: 'Fetch items failed', details: error.message })
    return res.json({ items: data || [] })
  } catch (e) {
    return res.status(500).json({ error: 'Server error', details: String(e) })
  }
})

// Checkout: create bill from cart_items and mark cart closed
app.post('/checkout', async (req, res) => {
  try {
    const { cart_id, customer_id } = req.body || {}
    if (!cart_id || !customer_id) return res.status(400).json({ error: 'cart_id and customer_id required' })
    const { data: items, error: itemsErr } = await supabase
      .from('cart_items')
      .select('price, quantity')
      .eq('cart_id', cart_id)
    if (itemsErr) return res.status(500).json({ error: 'Fetch items failed', details: itemsErr.message })
    const total = (items || []).reduce((s, it) => s + Number(it.price || 0) * Number(it.quantity || 0), 0)

    const billIns = await supabase.from('bills').insert([{ customer_id, cart_id, total_amount: total, payment_status: 'paid' }]).select('*').single()
    if (billIns.error) return res.status(500).json({ error: 'Bill insert failed', details: billIns.error.message })

    const upd = await supabase.from('carts').update({ closed: true }).eq('cart_id', cart_id)
    if (upd.error) return res.status(500).json({ error: 'Close cart failed', details: upd.error.message })

    return res.json({ bill: billIns.data })
  } catch (e) {
    return res.status(500).json({ error: 'Server error', details: String(e) })
  }
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`[server] running on http://127.0.0.1:${PORT}`))
