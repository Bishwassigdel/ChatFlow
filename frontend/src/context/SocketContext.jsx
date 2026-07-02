import { createContext, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'

const SocketContext = createContext()

export function SocketProvider({ children }) {
  const { user } = useAuth()
  const [socket, setSocket] = useState(null)
  const [onlineUsers, setOnlineUsers] = useState(new Set())

  useEffect(() => {
    if (!user) return
    const s = io('http://localhost:5001', { auth: { token: user.token } })
    s.on('user_status', ({ userId, isOnline }) => {
      setOnlineUsers(prev => {
        const next = new Set(prev)
        isOnline ? next.add(userId) : next.delete(userId)
        return next
      })
    })
    setSocket(s)
    return () => { s.disconnect(); setSocket(null) }
  }, [user])

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => useContext(SocketContext)
