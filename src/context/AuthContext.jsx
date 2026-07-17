import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

const loadState = () => {
  try {
    return {
      token: localStorage.getItem('nexora_token') || null,
      user: JSON.parse(localStorage.getItem('nexora_user') || 'null'),
    }
  } catch {
    return { token: null, user: null }
  }
}

export function AuthProvider({ children }) {
  const [{ token, user }, setState] = useState(loadState)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const persist = (token, user) => {
    localStorage.setItem('nexora_token', token)
    localStorage.setItem('nexora_user', JSON.stringify(user))
    setState({ token, user })
  }

  const clearAuth = () => {
    localStorage.removeItem('nexora_token')
    localStorage.removeItem('nexora_user')
    setState({ token: null, user: null })
  }

  // Refresh user profile from server on mount if token exists
  useEffect(() => {
    if (token) {
      api.get('/auth/me').then(res => {
        localStorage.setItem('nexora_user', JSON.stringify(res.data.user))
        setState(prev => ({ ...prev, user: res.data.user }))
      }).catch(() => clearAuth())
    }
  }, [])

  // ── Register (step 1: send OTP) ──
  const register = async (data) => {
    setLoading(true); setError(null)
    try {
      const res = await api.post('/auth/register', data)
      return { success: true, email: res.data.data?.email }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed'
      setError(msg); return { success: false, message: msg }
    } finally { setLoading(false) }
  }

  // ── Verify OTP (step 2: create account) ──
  const verifyOTP = async (email, otp) => {
    setLoading(true); setError(null)
    try {
      const res = await api.post('/auth/verify-otp', { email, otp })
      persist(res.data.token, res.data.user)
      return { success: true, user: res.data.user }
    } catch (err) {
      const msg = err.response?.data?.message || 'OTP verification failed'
      setError(msg); return { success: false, message: msg }
    } finally { setLoading(false) }
  }

  // ── Resend OTP ──
  const resendOTP = async (email) => {
    try {
      await api.post('/auth/resend-otp', { email })
      return { success: true }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to resend OTP' }
    }
  }

  // ── Login ──
  const login = async (login, password) => {
    setLoading(true); setError(null)
    try {
      const res = await api.post('/auth/login', { login, password })
      persist(res.data.token, res.data.user)
      return { success: true, user: res.data.user }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed'
      setError(msg); return { success: false, message: msg }
    } finally { setLoading(false) }
  }

  // ── Logout ──
  const logout = useCallback(async () => {
    try { await api.post('/auth/logout') } catch {}
    clearAuth()
  }, [])

  // ── Forgot / Reset Password ──
  const forgotPassword = async (email) => {
    setLoading(true); setError(null)
    try {
      await api.post('/auth/forgot-password', { email })
      return { success: true }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed'
      setError(msg); return { success: false, message: msg }
    } finally { setLoading(false) }
  }

  const resetPassword = async (email, otp, password) => {
    setLoading(true); setError(null)
    try {
      await api.post('/auth/reset-password', { email, otp, password })
      return { success: true }
    } catch (err) {
      const msg = err.response?.data?.message || 'Reset failed'
      setError(msg); return { success: false, message: msg }
    } finally { setLoading(false) }
  }

  const isAuthenticated = !!token
  const isAdmin = user?.role === 'admin'
  const isCustomer = user?.role === 'customer'

  return (
    <AuthContext.Provider value={{
      user, token, loading, error, isAuthenticated, isAdmin, isCustomer,
      login, logout, register, verifyOTP, resendOTP, forgotPassword, resetPassword,
      setError,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
