import Link from 'next/link'

export default function Home() {
  return (
    <div className="grid grid-2">
      <section className="card">
        <h1 className="h1">CartVision AI</h1>
        <p className="muted">Welcome. Choose a page to get started:</p>
      </section>

      <section className="card">
        <h2 className="h2">Quick Links</h2>
        <nav className="grid">
          <Link className="btn" href="/trolleyassociation">Trolley Association</Link>
          <Link className="btn" href="/livecart">Live Cart</Link>
          <Link className="btn" href="/checkout">Checkout</Link>
          <Link className="btn" href="/confirmation">Confirmation</Link>
        </nav>
      </section>
    </div>
  )
}
