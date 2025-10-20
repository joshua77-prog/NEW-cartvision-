import React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import toast from 'react-hot-toast'
import { QRCodeSVG } from 'qrcode.react'
import NeumorphicCard from '../components/neumorphic/neumorphiccard.jsx'
import { useApp } from '../context/app'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'

export default function PaymentSuccessPage() {
  const router = useRouter()
  const { stats, reset } = useApp()
  const [orderId, setOrderId] = React.useState('')
  const idRef = React.useRef('')
  const qrRef = React.useRef(null)

  React.useEffect(() => {
    if (!idRef.current) {
      const id = `#SB${Math.floor(Math.random()*900000000 + 100000000)}`
      idRef.current = id
      setOrderId(id)
    }
  }, [])

  const downloadPdf = async () => {
    const node = qrRef.current
    if (!node) return
    const canvas = await html2canvas(node, { backgroundColor: '#ffffff' })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' })
    pdf.text('Smart Basket - Payment Receipt', 40, 40)
    pdf.text(`Order ID: ${orderId}`, 40, 70)
    pdf.text(`Amount Paid: ₹${stats.total.toFixed(2)}`, 40, 95)
    pdf.addImage(imgData, 'PNG', 40, 120, 200, 200)
    pdf.save(`receipt-${orderId}.pdf`)
    toast.success('Bill downloaded successfully!')
  }

  const emailReceipt = () => {
    toast.success('Receipt emailed successfully!')
  }

  const backToDashboard = () => {
    reset()
    toast.success('Trolley disconnected')
    router.push('/dashboard')
  }

  return (
    <div className="grid grid-2">
      <section className="card">
        <h1 className="h1">Payment Successful!</h1>
        <p className="muted">Thank you for shopping with Smart Basket</p>
      </section>

      <NeumorphicCard className="card">
        <div className="grid">
          <div className="card" style={{display:'grid', gap:6}}>
            <div style={{display:'flex', justifyContent:'space-between'}}>
              <span className="muted">Order ID</span><strong>{orderId}</strong>
            </div>
            <div style={{display:'flex', justifyContent:'space-between'}}>
              <span className="muted">Amount Paid</span><strong>₹{stats.total.toFixed(2)}</strong>
            </div>
          </div>

          {orderId && (
            <div ref={qrRef} style={{display:'flex', justifyContent:'center', padding:16}}>
              <QRCodeSVG value={`smartbasket:payment:${orderId}`} size={220} bgColor="#ffffff" fgColor="#0f172a"/>
            </div>
          )}
          <p className="muted" style={{textAlign:'center'}}>Scan QR for payment confirmation</p>
        </div>

        <div style={{display:'flex', gap:10, flexWrap:'wrap', marginTop:12}}>
          <button className="btn" onClick={downloadPdf}>Download PDF</button>
          <button className="btn" onClick={emailReceipt}>Email Receipt</button>
          <button className="btn" onClick={backToDashboard}>Back to Dashboard</button>
        </div>
      </NeumorphicCard>
    </div>
  )
}
