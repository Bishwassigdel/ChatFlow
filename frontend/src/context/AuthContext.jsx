import { createContext, useContext, useState } from 'react'
import axios from '../api/axios'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('chatflow_user')) } catch { return null }
  })

  const login = async (email, password) => {
    const { data } = await axios.post('/auth/login', { email, password })
    setUser(data)
    localStorage.setItem('chatflow_user', JSON.stringify(data))
    return data
  }

  const register = async (username, email, password) => {
    const { data } = await axios.post('/auth/register', { username, email, password })
    setUser(data)
    localStorage.setItem('chatflow_user', JSON.stringify(data))
    return data
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('chatflow_user')
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
