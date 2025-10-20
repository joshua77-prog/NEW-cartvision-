import React, { useMemo } from 'react'
import AdminLayout from '../../components/admin/layout'
import { Line, Bar, Pie } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend)

const labels = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']

export default function AdminAnalyticsPage(){
  const line = useMemo(()=>({
    labels,
    datasets:[{label:'Weekly Sales', data:[12,19,13,22,17,25,30], borderColor:'#6366f1', backgroundColor:'rgba(99,102,241,.2)'}]
  }),[])
  const bar = useMemo(()=>({
    labels,
    datasets:[{label:'Customers', data:[20,25,18,30,22,28,35], backgroundColor:'#06b6d4'}]
  }),[])
  const pie = useMemo(()=>({
    labels:['Grocery','Dairy','Snacks','Personal Care'],
    datasets:[{data:[38,22,18,22], backgroundColor:['#6366f1','#06b6d4','#f59e0b','#10b981']}]
  }),[])

  return (
    <AdminLayout>
      <div className="grid">
        <section className="card">
          <h1 className="h1">Analytics</h1>
          <div className="grid grid-2">
            <div className="card"><p className="muted">Total Revenue (Week)</p><div style={{fontWeight:800, fontSize:20}}>₹3,24,580</div></div>
            <div className="card"><p className="muted">Total Customers</p><div style={{fontWeight:800, fontSize:20}}>1,482</div></div>
            <div className="card"><p className="muted">Avg Cart Value</p><div style={{fontWeight:800, fontSize:20}}>₹219.50</div></div>
          </div>
        </section>

        <section className="card">
          <h2 className="h2">Weekly Sales Trend</h2>
          <Line data={line} />
        </section>

        <section className="card">
          <h2 className="h2">Customer Count</h2>
          <Bar data={bar} />
        </section>

        <section className="card">
          <h2 className="h2">Category-wise Sales</h2>
          <Pie data={pie} />
        </section>

        <section className="card">
          <h2 className="h2">Key Metrics</h2>
          <div className="grid grid-2">
            <div className="card"><span className="muted">Peak Hour</span><div style={{fontWeight:700}}>6 PM - 8 PM</div></div>
            <div className="card"><span className="muted">Avg Transaction Time</span><div style={{fontWeight:700}}>2m 15s</div></div>
            <div className="card"><span className="muted">Return Rate</span><div style={{fontWeight:700}}>2.4%</div></div>
            <div className="card"><span className="muted">Customer Satisfaction</span><div style={{fontWeight:700}}>94%</div></div>
          </div>
        </section>
      </div>
    </AdminLayout>
  )
}
