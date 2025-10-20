import React, { useState } from 'react'
import AdminLayout from '../../components/admin/layout'
import toast from 'react-hot-toast'

export default function AdminSettingsPage(){
  const [admin, setAdmin] = useState({ name:'Admin User', email:'admin@smartbasket.com', phone:'+91 90000 00000' })
  const [store, setStore] = useState({ name:'Smart Basket Store', gst:18, discount:0 })

  const saveAdmin = (e) => {
    e.preventDefault()
    toast.success('Admin details updated successfully!')
  }

  const saveStore = (e) => {
    e.preventDefault()
    toast.success('Store settings updated successfully!')
  }

  const input = {
    width:'100%', padding:'10px 12px', borderRadius:10, border:'1px solid rgba(148,163,184,.25)', background:'transparent', color:'inherit'
  }

  return (
    <AdminLayout>
      <div className="grid grid-2">
        <section className="card">
          <h1 className="h1">Settings</h1>
        </section>

        <section className="card">
          <h2 className="h2">Admin Account</h2>
          <form onSubmit={saveAdmin} className="grid">
            <div className="card">
              <label className="muted">Full Name</label>
              <input style={input} value={admin.name} onChange={e=>setAdmin(a=>({...a,name:e.target.value}))} />
            </div>
            <div className="card">
              <label className="muted">Email</label>
              <input style={input} type="email" value={admin.email} onChange={e=>setAdmin(a=>({...a,email:e.target.value}))} />
            </div>
            <div className="card">
              <label className="muted">Phone Number</label>
              <input style={input} value={admin.phone} onChange={e=>setAdmin(a=>({...a,phone:e.target.value}))} />
            </div>
            <button className="btn" type="submit">Save Admin Details</button>
          </form>
        </section>

        <section className="card">
          <h2 className="h2">Store Settings</h2>
          <form onSubmit={saveStore} className="grid">
            <div className="card">
              <label className="muted">Store Name</label>
              <input style={input} value={store.name} onChange={e=>setStore(s=>({...s,name:e.target.value}))} />
            </div>
            <div className="card">
              <label className="muted">% GST Rate (%)</label>
              <input style={input} type="number" step="0.1" value={store.gst} onChange={e=>setStore(s=>({...s,gst:parseFloat(e.target.value)}))} />
            </div>
            <div className="card">
              <label className="muted">Default Discount (%)</label>
              <input style={input} type="number" step="0.1" value={store.discount} onChange={e=>setStore(s=>({...s,discount:parseFloat(e.target.value)}))} />
            </div>
            <button className="btn" type="submit">Save Store Settings</button>
          </form>
        </section>
      </div>
    </AdminLayout>
  )
}
