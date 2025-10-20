import Link from 'next/link'
import { useRouter } from 'next/router'
import { useAuth } from '../context/auth'

export default function Layout({ children }) {
  const router = useRouter()
  const { user, logout } = useAuth()

  const onLogout = () => {
    logout()
    router.push('/login')
  }

  return (
    <div>
      <header className="app-header">
        <div className="container" style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:16}}>
          <div className="brand">
            <span className="brand-badge" />
            <span>Smart Basket</span>
          </div>
          <nav className="nav">
            <Link href="/">Home</Link>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/cart">Cart</Link>
            <Link href="/checkout">Checkout</Link>
            {user?.role === 'admin' && <Link href="/admin/overview">Admin</Link>}
            {!user ? (
              <Link href="/login">Login</Link>
            ) : (
              <button onClick={onLogout} style={{background:'transparent', border:'none', color:'inherit', cursor:'pointer'}}>Logout</button>
            )}
          </nav>
        </div>
      </header>

      <main className="main">
        <div className="container">
          {children}
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <span className="muted">© {new Date().getFullYear()} Smart Basket</span>
        </div>
      </footer>
    </div>
  )
}
