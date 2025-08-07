import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import type { Badge } from '../types'
import { BADGES } from '../utils/badges'
import { useAuth } from './AuthContext'
import { storage } from '../utils/storage'

interface GamificationContextType {
  awardBadge: (badgeId: keyof typeof BADGES) => void
  addXP: (amount: number) => void
  checkLevelUp: () => void
  calculateLevel: (xp: number) => number
}

const GamificationContext = createContext<GamificationContextType | undefined>(undefined)

export function GamificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  
  const calculateLevel = (xp: number): number => {
    if (xp < 100) return 1
    if (xp < 300) return 2
    if (xp < 600) return 3
    if (xp < 1000) return 4
    if (xp < 1500) return 5
    if (xp < 2500) return 6
    if (xp < 4000) return 7
    return 8
  }

  const addXP = (amount: number) => {
    if (!user) return
    
    const updatedUser = {
      ...user,
      xp: user.xp + amount,
      level: calculateLevel(user.xp + amount)
    }
    
    storage.saveUser(updatedUser)
    window.location.reload() // Simple refresh to update UI
  }

  const awardBadge = (badgeId: keyof typeof BADGES) => {
    if (!user) return
    
    const badge = BADGES[badgeId]
    const hasBadge = user.badges.some(b => b.id === badge.id)
    
    if (!hasBadge) {
      const newBadge: Badge = {
        id: badge.id,
        name: badge.name,
        icon: badge.icon,
        earnedAt: new Date().toISOString(),
        xpAwarded: badge.xp
      }
      
      const updatedUser = {
        ...user,
        badges: [...user.badges, newBadge],
        xp: user.xp + badge.xp,
        level: calculateLevel(user.xp + badge.xp)
      }
      
      storage.saveUser(updatedUser)
      
      // Show achievement notification
      alert(`🎉 Badge Earned: ${badge.name}! +${badge.xp} XP`)
      setTimeout(() => window.location.reload(), 1000)
    }
  }

  const checkLevelUp = () => {
    if (!user) return
    const newLevel = calculateLevel(user.xp)
    if (newLevel > user.level) {
      alert(`🎊 Level Up! You're now Level ${newLevel}!`)
    }
  }

  return (
    <GamificationContext.Provider value={{ awardBadge, addXP, checkLevelUp, calculateLevel }}>
      {children}
    </GamificationContext.Provider>
  )
}

export const useGamification = () => {
  const context = useContext(GamificationContext)
  if (!context) {
    throw new Error('useGamification must be used within GamificationProvider')
  }
  return context
}