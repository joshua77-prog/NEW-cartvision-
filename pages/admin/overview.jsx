import React from 'react'
import Link from 'next/link'
import AdminLayout from '../../components/admin/layout'

export default function AdminOverviewPage() {
  return (
    <AdminLayout>
      <div className="grid grid-2">
        <section className="card">
          <h1 className="h1">Smart Basket Admin Panel</h1>
          <p className="muted">Overview</p>
        </section>

        <section className="card">
          <h2 className="h2">Quick Links</h2>
          <div className="grid">
            <Link className="btn" href="/admin/billing">Billing</Link>
            <Link className="btn" href="/admin/stock">Stock</Link>
            <Link className="btn" href="/admin/analytics">Analytics</Link>
            <Link className="btn" href="/admin/settings">Settings</Link>
          </div>
        </section>

        <section className="card">
          <h2 className="h2">Stats</h2>
          <div className="grid grid-2">
            <div className="card"><p className="muted">Active Customers</p><div style={{fontWeight:800, fontSize:20}}>142</div></div>
            <div className="card"><p className="muted">Active Trolleys</p><div style={{fontWeight:800, fontSize:20}}>36</div></div>
            <div className="card"><p className="muted">Today's Sales</p><div style={{fontWeight:800, fontSize:20}}>₹58,420</div></div>
            <div className="card"><p className="muted">Transactions</p><div style={{fontWeight:800, fontSize:20}}>219</div></div>
          </div>
        </section>
      </div>
    </AdminLayout>
  )
}
