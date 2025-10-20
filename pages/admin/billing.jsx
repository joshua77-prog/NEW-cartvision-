import React, { useMemo, useState } from 'react'
import AdminLayout from '../../components/admin/layout'
import toast from 'react-hot-toast'
import { jsPDF } from 'jspdf'
import * as XLSX from 'xlsx'

function IconPrint(props){return(<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/></svg>)}
function IconDownload(props){return(<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>)}

const MOCK = [
  { id:'INV-1001', customer:'Riya Sharma', trolley:'TRL-001', date:'2025-10-18', items:4, total:324.00 },
  { id:'INV-1002', customer:'Aman Verma', trolley:'TRL-003', date:'2025-10-18', items:2, total:145.50 },
  { id:'INV-1003', customer:'Neha Singh', trolley:'TRL-002', date:'2025-10-19', items:5, total:679.99 },
  { id:'INV-1004', customer:'Admin Test', trolley:'TRL-004', date:'2025-10-19', items:1, total:89.00 },
]

export default function AdminBillingPage(){
  const [q, setQ] = useState('')
  const list = useMemo(()=>{
    const t = q.trim().toLowerCase()
    if(!t) return MOCK
    return MOCK.filter(i=>[i.id,i.customer,i.trolley].some(s=>s.toLowerCase().includes(t)))
  },[q])

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(MOCK)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Invoices')
    XLSX.writeFile(wb, 'smartbasket-invoices.xlsx')
    toast.success('Exported to Excel')
  }

  const downloadPdf = (inv) => {
    const pdf = new jsPDF({ orientation:'portrait', unit:'pt', format:'a4' })
    pdf.text('Smart Basket - Invoice', 40, 40)
    pdf.text(`Invoice: ${inv.id}`, 40, 70)
    pdf.text(`Customer: ${inv.customer}`, 40, 95)
    pdf.text(`Trolley: ${inv.trolley}`, 40, 120)
    pdf.text(`Date: ${inv.date}`, 40, 145)
    pdf.text(`Items: ${inv.items}`, 40, 170)
    pdf.text(`Total: ₹${inv.total.toFixed(2)}`, 40, 195)
    pdf.save(`${inv.id}.pdf`)
    toast.success('Downloaded')
  }

  const printInv = (inv) => {
    const w = window.open('', '_blank')
    if(!w) return
    w.document.write(`<pre>Smart Basket - Invoice\n\nInvoice: ${inv.id}\nCustomer: ${inv.customer}\nTrolley: ${inv.trolley}\nDate: ${inv.date}\nItems: ${inv.items}\nTotal: ₹${inv.total.toFixed(2)}</pre>`) 
    w.document.close(); w.focus(); w.print(); w.close()
  }

  return (
    <AdminLayout>
      <div className="grid">
        <section className="card">
          <h1 className="h1">Billing Management</h1>
          <div style={{display:'flex', gap:10, marginTop:12, flexWrap:'wrap'}}>
            <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by invoice ID, customer, or trolley ID..."
                   style={{flex:'1 1 320px', padding:'10px 12px', borderRadius:10, border:'1px solid rgba(148,163,184,.25)', background:'transparent', color:'inherit'}} />
            <button className="btn" onClick={exportExcel}>Export to Excel</button>
          </div>
        </section>

        {list.map(inv=> (
          <section key={inv.id} className="card" style={{display:'grid', gap:8}}>
            <div style={{display:'flex', justifyContent:'space-between', gap:12, flexWrap:'wrap'}}>
              <div>
                <div style={{fontWeight:700}}>{inv.id}</div>
                <div className="muted">{inv.customer} • {inv.trolley}</div>
              </div>
              <div className="muted">{inv.date}</div>
            </div>
            <div style={{display:'flex', justifyContent:'space-between'}}>
              <div className="muted">Items: {inv.items}</div>
              <div style={{fontWeight:800}}>₹{inv.total.toFixed(2)}</div>
            </div>
            <div style={{display:'flex', gap:10}}>
              <button className="btn" onClick={()=>printInv(inv)}><IconPrint/> Print</button>
              <button className="btn" onClick={()=>downloadPdf(inv)}><IconDownload/> Download</button>
            </div>
          </section>
        ))}
      </div>
    </AdminLayout>
  )
}
