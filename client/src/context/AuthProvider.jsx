import { useState } from 'react'
import { AuthContext } from './AuthContext'
import { login as loginApi } from '../services/api'
import { exitDemoSession, startDemoSession } from '../services/demoStore'
import toast from 'react-hot-toast'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })

  const login = async (email, password) => {
    try {
      exitDemoSession()
      const { data } = await loginApi({ email, password })
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      setUser(data.user)
      return data.user
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
      throw err
    }
  }

  const enterDemo = (role = 'admin') => {
    const demoUser = startDemoSession(role)
    setUser(demoUser)
    return demoUser
  }

  const logout = () => {
    exitDemoSession()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, enterDemo, logout, loading: false }}>
      {children}
    </AuthContext.Provider>
  )
}
