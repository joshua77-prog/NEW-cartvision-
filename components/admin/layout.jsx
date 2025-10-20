import Link from 'next/link'
import { useRouter } from 'next/router'

const nav = [
  { href: '/admin/overview', label: 'Overview' },
  { href: '/admin/billing', label: 'Billing' },
  { href: '/admin/stock', label: 'Stock' },
  { href: '/admin/analytics', label: 'Analytics' },
  { href: '/admin/settings', label: 'Settings' },
]

export default function AdminLayout({ children }) {
  const { pathname } = useRouter()
  return (
    <div style={{display:'grid', gridTemplateColumns:'260px 1fr', minHeight:'calc(100vh - 120px)'}}>
      <aside style={{position:'sticky', top:0}}>
        <div className="card" style={{height:'100%', borderRadius:0}}>
          <div className="brand" style={{marginBottom:16}}>
            <span className="brand-badge" />
            <span>Smart Basket Admin Panel</span>
          </div>
          <nav className="grid">
            {nav.map(i => (
              <Link key={i.href} href={i.href} className="btn" style={{
                background: pathname===i.href ? 'linear-gradient(135deg, var(--brand), var(--brand-2))' : 'transparent',
                border: '1px solid rgba(148,163,184,.2)', color: pathname===i.href ? '#fff' : 'var(--text)'
              }}>{i.label}</Link>
            ))}
          </nav>
          <div style={{marginTop:'auto'}} />
        </div>
      </aside>
      <section style={{padding:'0 16px'}}>
        {children}
      </section>
    </div>
  )
}
