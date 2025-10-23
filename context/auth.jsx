import React, { createContext, useContext, useMemo, useState, useCallback } from 'react'
import toast from 'react-hot-toast'
import { supabase } from '../src/lib/supabaseClient'
import { useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null) // { email, role: 'customer'|'admin', name, id }
  const [initializing, setInitializing] = useState(true)

  // Initialize from current session
  useEffect(() => {
    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      const sess = data?.session
      if (sess?.user) {
        const email = sess.user.email || ''
        const role = email.toLowerCase() === 'admin@smartbasket.com' ? 'admin' : 'customer'
        setUser({ id: sess.user.id, email, role, name: sess.user.user_metadata?.full_name || '' })
      }
      setInitializing(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      const u = session?.user
      if (u) {
        const email = u.email || ''
        const role = email.toLowerCase() === 'admin@smartbasket.com' ? 'admin' : 'customer'
        setUser({ id: u.id, email, role, name: u.user_metadata?.full_name || '' })
      } else {
        setUser(null)
      }
    })
    return () => { mounted = false; sub?.subscription?.unsubscribe?.() }
  }, [])

  const login = useCallback(async ({ email, password }) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { toast.error(error.message || 'Login failed'); return { ok: false } }
    const sessUser = data?.user || data?.session?.user
    const role = (email || '').toLowerCase() === 'admin@smartbasket.com' ? 'admin' : 'customer'
    setUser(sessUser ? { id: sessUser.id, email: sessUser.email, role, name: sessUser.user_metadata?.full_name || '' } : { email, role, name: '' })
    toast.success(role === 'admin' ? 'Welcome Admin!' : 'Login successful!')
    return { ok: true, role }
  }, [])

  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    setUser(null)
    toast.success('Logged out successfully')
  }, [])

  const value = useMemo(() => ({ user, login, logout, isAuthenticated: !!user, initializing }), [user, login, logout, initializing])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
