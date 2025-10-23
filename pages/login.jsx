import React, { useState } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from '../context/auth'
import toast from 'react-hot-toast'
import { supabase } from '../src/lib/supabaseClient'

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAuth()
  const [tab, setTab] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (tab === 'register') {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        const sessUser = data?.user || data?.session?.user
        if (data?.session && sessUser) {
          const role = (sessUser.email || '').toLowerCase() === 'admin@smartbasket.com' ? 'admin' : 'customer'
          toast.success('Registration successful')
          if (role === 'admin') router.push('/admin/overview')
          else router.push('/dashboard')
        } else {
          toast.success('Check your email to confirm registration')
          router.push('/login')
        }
      } else {
        const res = await login({ email, password })
        if (res?.role === 'admin') router.push('/admin/overview')
        else router.push('/dashboard')
      }
    } catch (err) {
      toast.error(err?.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid">
      <section className="card" style={{maxWidth:520, margin:'0 auto'}}>
        <div style={{display:'flex', alignItems:'center', justifyContent:'center', gap:10, marginBottom:12}}>
          <span className="brand-badge" />
          <h1 className="h1" style={{margin:0}}>Smart Basket</h1>
        </div>
        <p className="muted" style={{textAlign:'center', marginTop:0}}>Welcome back! Please login to continue</p>

        <div style={{display:'flex', gap:8, margin:'12px 0'}}>
          <button className={`btn`} style={{opacity: tab==='login'?1:.7}} onClick={()=>setTab('login')}>Login</button>
          <button className={`btn`} style={{opacity: tab==='register'?1:.7}} onClick={()=> setTab('register') }>Register</button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="card" style={{padding:12, marginBottom:12}}>
            <label className="muted">Email</label>
            <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required
                   style={{width:'100%', padding:'10px 12px', borderRadius:10, border:'1px solid rgba(148,163,184,.25)', background:'transparent', color:'inherit'}} />
          </div>
          <div className="card" style={{padding:12, marginBottom:12}}>
            <label className="muted">Password</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" required
                   style={{width:'100%', padding:'10px 12px', borderRadius:10, border:'1px solid rgba(148,163,184,.25)', background:'transparent', color:'inherit'}} />
          </div>

          <button disabled={loading} className="btn" type="submit">{loading? 'Signing in...' : 'Login'}</button>
        </form>

        <p className="muted" style={{marginTop:16}}>Demo: Use <b>admin@smartbasket.com</b> for admin access</p>
      </section>
    </div>
  )
}
