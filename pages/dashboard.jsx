import React, { useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import NeumorphicCard from '../components/neumorphic/neumorphiccard.jsx'
import { useApp } from '../context/app'
import { useAuth } from '../context/auth'

export default function DashboardPage() {
  const { user } = useAuth()
  const { trolleyId, connectTrolley, disconnectTrolley, stats } = useApp()
  const [inputId, setInputId] = useState('')

  const onConnect = () => {
    if (!inputId) return
    connectTrolley(inputId.trim().toUpperCase())
    toast.success(`Trolley ${inputId.trim().toUpperCase()} connected successfully!`)
    setInputId('')
  }
  const onDisconnect = () => {
    disconnectTrolley()
    toast.success('Trolley disconnected')
  }

  return (
    <div className="grid grid-2">
      <section className="card">
        <h1 className="h1">Welcome, {user?.name || 'Customer'}!</h1>
        <p className="muted">Ready to start your smart shopping experience?</p>
      </section>

      <NeumorphicCard className="card">
        <h2 className="h2">Trolley Connection</h2>
        {trolleyId ? (
          <div>
            <p className="muted">Connected Trolley ID</p>
            <p style={{fontWeight:700, margin:'6px 0 12px'}}>{trolleyId}</p>
            <button className="btn" onClick={onDisconnect}>Disconnect Trolley</button>
          </div>
        ) : (
          <div>
            <p className="muted">Enter Trolley ID</p>
            <input value={inputId} onChange={e=>setInputId(e.target.value)} placeholder="e.g., TRL-001"
                   style={{width:'100%', padding:'10px 12px', borderRadius:10, border:'1px solid rgba(148,163,184,.25)', background:'transparent', color:'inherit', margin:'6px 0 12px'}} />
            <button className="btn" onClick={onConnect}>Connect Trolley</button>
          </div>
        )}
      </NeumorphicCard>

      <NeumorphicCard className="card">
        <h2 className="h2">Shopping Cart</h2>
        <p className="muted">Start scanning products or manage your cart items</p>
        <div style={{marginTop:12}}>
          {trolleyId ? (
            <Link className="btn" href="/cart">Go to Cart</Link>
          ) : (
            <button className="btn" disabled title="Connect a trolley to proceed">Go to Cart</button>
          )}
        </div>
      </NeumorphicCard>

      <section className="card">
        <h2 className="h2">Quick Stats</h2>
        <div className="grid grid-2">
          <div className="card"><p className="muted">Items in Cart</p><div style={{fontWeight:800, fontSize:20}}>{stats.items}</div></div>
          <div className="card"><p className="muted">Total Amount</p><div style={{fontWeight:800, fontSize:20}}>₹{stats.total.toFixed(2)}</div></div>
          <div className="card"><p className="muted">Total Weight</p><div style={{fontWeight:800, fontSize:20}}>{stats.weight.toFixed(1)} kg</div></div>
        </div>
      </section>
    </div>
  )
}
