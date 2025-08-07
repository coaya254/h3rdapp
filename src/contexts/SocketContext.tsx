import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuth } from './AuthContext'

interface SocketContextType {
  socket: Socket | null
  activeUsers: number
  isConnected: boolean
  joinStoryRoom: (storyId: string) => void
  leaveStoryRoom: (storyId: string) => void
  sendReaction: (storyId: string, reaction: string) => void
  sendComment: (storyId: string, comment: any) => void
  sendTyping: (storyId: string, isTyping: boolean) => void
  updateMood: (category: string, mood: number, county?: string) => void
  updatePromiseStatus: (promiseId: string, status: string) => void
}

const SocketContext = createContext<SocketContextType | undefined>(undefined)

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [activeUsers, setActiveUsers] = useState(0)
  const [isConnected, setIsConnected] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    if (user && user.token) {
      const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
        auth: {
          token: user.token
        }
      })

      newSocket.on('connect', () => {
        console.log('Connected to server')
        setIsConnected(true)
      })

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server')
        setIsConnected(false)
      })

      newSocket.on('activeUsers', (count: number) => {
        setActiveUsers(count)
      })

      // Listen for real-time updates
      newSocket.on('reactionUpdate', (data) => {
        console.log('Reaction update:', data)
        // You can dispatch this to a global state or emit custom events
        window.dispatchEvent(new CustomEvent('reactionUpdate', { detail: data }))
      })

      newSocket.on('commentAdded', (data) => {
        console.log('New comment:', data)
        window.dispatchEvent(new CustomEvent('commentAdded', { detail: data }))
      })

      newSocket.on('userTyping', (data) => {
        window.dispatchEvent(new CustomEvent('userTyping', { detail: data }))
      })

      newSocket.on('communityMoodUpdate', (data) => {
        window.dispatchEvent(new CustomEvent('moodUpdate', { detail: data }))
      })

      newSocket.on('promiseUpdated', (data) => {
        window.dispatchEvent(new CustomEvent('promiseUpdate', { detail: data }))
      })

      setSocket(newSocket)

      return () => {
        newSocket.close()
      }
    }
  }, [user])

  const joinStoryRoom = (storyId: string) => {
    socket?.emit('joinStoryRoom', storyId)
  }

  const leaveStoryRoom = (storyId: string) => {
    socket?.emit('leaveStoryRoom', storyId)
  }

  const sendReaction = (storyId: string, reaction: string) => {
    socket?.emit('storyReaction', { storyId, reaction })
  }

  const sendComment = (storyId: string, comment: any) => {
    socket?.emit('newComment', { storyId, comment })
  }

  const sendTyping = (storyId: string, isTyping: boolean) => {
    socket?.emit('typing', { storyId, isTyping })
  }

  const updateMood = (category: string, mood: number, county?: string) => {
    socket?.emit('moodUpdate', { category, mood, county })
  }

  const updatePromiseStatus = (promiseId: string, status: string) => {
    socket?.emit('promiseStatusUpdate', { promiseId, status })
  }

  return (
    <SocketContext.Provider value={{
      socket,
      activeUsers,
      isConnected,
      joinStoryRoom,
      leaveStoryRoom,
      sendReaction,
      sendComment,
      sendTyping,
      updateMood,
      updatePromiseStatus
    }}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => {
  const context = useContext(SocketContext)
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider')
  }
  return context
}