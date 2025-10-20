import React, { createContext, useContext, useMemo, useState, useCallback } from 'react'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null) // { email, role: 'customer'|'admin', name }

  const login = useCallback(async ({ email, password }) => {
    // Mock delay
    await new Promise(r => setTimeout(r, 400))
    const role = email?.toLowerCase() === 'admin@smartbasket.com' ? 'admin' : 'customer'
    const name = role === 'admin' ? 'Admin' : 'Customer'
    setUser({ email, role, name })
    toast.success(role === 'admin' ? 'Welcome Admin!' : 'Login successful!')
    return { ok: true, role }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    toast.success('Logged out successfully')
  }, [])

  const value = useMemo(() => ({ user, login, logout, isAuthenticated: !!user }), [user, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
