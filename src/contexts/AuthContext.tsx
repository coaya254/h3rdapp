import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import type { User, AuthState } from '../types'
import api from '../services/api'

interface AuthContextType extends AuthState {
  createAnonymousUser: (username: string) => Promise<void>
  logout: () => void
  updateUser: (updates: Partial<User>) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    loading: true
  })

  useEffect(() => {
    // Check for saved token and get user data
    const checkAuth = async () => {
      const token = localStorage.getItem('h3rd_token')
      if (token) {
        try {
          const userData = await api.getMe()
          setAuthState({
            user: userData,
            isAuthenticated: true,
            loading: false
          })
        } catch (error) {
          // Token invalid, clear it
          localStorage.removeItem('h3rd_token')
          setAuthState({
            user: null,
            isAuthenticated: false,
            loading: false
          })
        }
      } else {
        setAuthState(prev => ({ ...prev, loading: false }))
      }
    }
    
    checkAuth()
  }, [])

  const createAnonymousUser = async (username: string) => {
    try {
      const { user, token } = await api.register(username)
      
      setAuthState({
        user,
        isAuthenticated: true,
        loading: false
      })
    } catch (error: any) {
      throw new Error(error.message || 'Registration failed')
    }
  }

  const updateUser = async (updates: Partial<User>) => {
    if (!authState.user) return
    
    try {
      await api.updateProfile(updates)
      
      // Get updated user data
      const userData = await api.getMe()
      setAuthState(prev => ({
        ...prev,
        user: userData
      }))
    } catch (error) {
      console.error('Failed to update user:', error)
    }
  }

  const logout = () => {
    api.clearToken()
    setAuthState({
      user: null,
      isAuthenticated: false,
      loading: false
    })
  }

  return (
    <AuthContext.Provider value={{ ...authState, createAnonymousUser, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}