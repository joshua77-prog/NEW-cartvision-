import React, { useState } from 'react'
import { useRouter } from 'next/router'
import toast from 'react-hot-toast'
import NeumorphicCard from '../components/neumorphic/neumorphiccard.jsx'
import PaymentMethodSelector from '../components/checkout/paymentmethodselector.jsx'
import { useApp } from '../context/app'

export default function CheckoutPage() {
  const router = useRouter()
  const { trolleyId, stats } = useApp()
  const [method, setMethod] = useState('')
  const [when, setWhen] = useState({ date: '', time: '' })
  React.useEffect(() => {
    const d = new Date()
    const date = `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`
    const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    setWhen({ date, time })
  }, [])
  const onPay = async () => {
    if (!method) return toast.error('Please select a payment method')
    await new Promise(r=>setTimeout(r, 400))
    toast.success('Payment successful!')
    router.push('/payment-success')
  }

  return (
    <div className="grid grid-2">
      <NeumorphicCard className="card">
        <h1 className="h1">Checkout</h1>
        <div className="grid">
          <div className="card" style={{display:'grid', gap:6}}>
            <h2 className="h2">Order Details</h2>
            <div style={{display:'flex', justifyContent:'space-between'}}>
              <span className="muted">Date</span><strong>{when.date || '\u00A0'}</strong>
            </div>
            <div style={{display:'flex', justifyContent:'space-between'}}>
              <span className="muted">Time</span><strong>{when.time || '\u00A0'}</strong>
            </div>
            <div style={{display:'flex', justifyContent:'space-between'}}>
              <span className="muted">Trolley ID</span><strong>{trolleyId || '-'}</strong>
            </div>
            <div style={{display:'flex', justifyContent:'space-between'}}>
              <span className="muted">Amount</span><strong>₹{stats.total.toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </NeumorphicCard>

      <NeumorphicCard className="card">
        <h2 className="h2">Payment Method</h2>
        <PaymentMethodSelector selected={method} onSelect={setMethod} />
        <div style={{marginTop:12}}>
          <button className="btn" onClick={onPay}>Pay ₹{stats.total.toFixed(2)}</button>
        </div>
      </NeumorphicCard>
    </div>
  )
}