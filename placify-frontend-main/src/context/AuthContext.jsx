import React, { createContext, useState, useContext, useEffect, useRef } from 'react'
import axios from 'axios'
import { API_BASE_URL } from '../api/config'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)
  const logoutRef = useRef(null)

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token)
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      const userData = JSON.parse(localStorage.getItem('user'))
      setUser(userData)
    } else {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      delete axios.defaults.headers.common['Authorization']
    }
    setLoading(false)
  }, [token])

  // Global 401/403 interceptor — auto-logout on expired/invalid token
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      res => res,
      err => {
        if (err.response?.status === 401) {
          // Token expired — force logout
          if (logoutRef.current) logoutRef.current()
        }
        return Promise.reject(err)
      }
    )
    return () => axios.interceptors.response.eject(interceptor)
  }, [])

  const login = async (username, password) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/auth/login`, { username, password })
      const { token, id, username: userName, email, roles } = response.data
      setToken(token)
      const userData = { id, username: userName, email, roles }
      setUser(userData)
      localStorage.setItem('user', JSON.stringify(userData))
      return { success: true }
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Login failed' }
    }
  }

  const signup = async (userData) => {
    try {
      await axios.post(`${API_BASE_URL}/api/auth/signup`, userData)
      return { success: true }
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Signup failed' }
    }
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    delete axios.defaults.headers.common['Authorization']
  }

  // Keep ref in sync so interceptor can call it
  logoutRef.current = logout

  const hasRole = (role) => user?.roles?.includes(role)
  const isAdmin    = () => hasRole('ROLE_ADMIN')
  const isUser     = () => hasRole('ROLE_USER')
  const isEmployee = () => hasRole('ROLE_EMPLOYEE')

  return (
    <AuthContext.Provider value={{ user, token, login, signup, logout, loading, hasRole, isAdmin, isUser, isEmployee }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
