import React, { useMemo } from 'react'
import AdminLayout from '../../components/admin/layout'

const STATS = [
  { label: 'Total Products', value: 1260 },
  { label: 'Low Stock Items', value: 42 },
  { label: 'High Demand', value: 87 },
]

const INVENTORY = [
  { name:'Basmati Rice', category:'Grains', stock:120, status:'In Stock', demand:'High' },
  { name:'Olive Oil', category:'Oils', stock:12, status:'Low Stock', demand:'Medium' },
  { name:'Detergent', category:'Home Care', stock:54, status:'In Stock', demand:'High' },
  { name:'Dark Chocolate', category:'Snacks', stock:8, status:'Low Stock', demand:'Medium' },
  { name:'Shampoo', category:'Personal Care', stock:65, status:'In Stock', demand:'Medium' },
]

function Badge({ text }){
  const color = text === 'In Stock' ? '#16a34a' : text === 'Low Stock' ? '#dc2626' : '#64748b'
  return <span style={{padding:'4px 10px', borderRadius:999, background:'rgba(148,163,184,.15)', color}}>{text}</span>
}

export default function AdminStockPage(){
  return (
    <AdminLayout>
      <div className="grid grid-2">
        <section className="card">
          <h1 className="h1">Stock Analysis</h1>
        </section>

        <section className="card">
          <div className="grid grid-2">
            {STATS.map(s=> (
              <div key={s.label} className="card">
                <p className="muted">{s.label}</p>
                <div style={{fontWeight:800, fontSize:22}}>{s.value}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 className="h2">Product Inventory</h2>
          <div className="grid">
            {INVENTORY.map(p=> (
              <div key={p.name} className="card" style={{display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr', gap:12, alignItems:'center'}}>
                <div>
                  <div style={{fontWeight:700}}>{p.name}</div>
                  <div className="muted">{p.category}</div>
                </div>
                <div><span className="muted">Stock Level</span><div style={{fontWeight:700}}>{p.stock}</div></div>
                <div><Badge text={p.status}/></div>
                <div><span className="muted">Demand</span><div style={{fontWeight:700}}>{p.demand}</div></div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminLayout>
  )
}
