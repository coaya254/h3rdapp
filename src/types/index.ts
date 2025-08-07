export interface User {
  uuid: string
  username: string
  avatar: string
  bio?: string
  county?: string
  joinDate: string
  badges: Badge[]
  xp: number
  level: number
  isAnonymous: boolean
  completedModules: string[]
  dailyStreak: number
  lastActiveDate: string
  token: string  // Add this line
}

export interface Badge {
  id: string
  name: string
  icon: string
  earnedAt: string
  xpAwarded: number
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  loading: boolean
}

export interface LearningModule {
  id: string
  title: string
  description: string
  content: string
  duration: number // minutes
  xpReward: number
  category: 'rights' | 'civic' | 'leadership' | 'safety'
  quiz?: Quiz
}

export interface Quiz {
  questions: QuizQuestion[]
  passingScore: number
}

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctAnswer: number
}