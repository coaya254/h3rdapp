const STORAGE_KEYS = {
  USER: 'h3rd_user',
  SESSION: 'h3rd_session',
} as const

export const storage = {
  saveUser: (user: any) => {
    try {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user))
      return true
    } catch (error) {
      console.error('Failed to save user:', error)
      return false
    }
  },

  getUser: () => {
    try {
      const user = localStorage.getItem(STORAGE_KEYS.USER)
      return user ? JSON.parse(user) : null
    } catch (error) {
      console.error('Failed to get user:', error)
      return null
    }
  },

  clearUser: () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.USER)
      localStorage.removeItem(STORAGE_KEYS.SESSION)
      return true
    } catch (error) {
      console.error('Failed to clear user:', error)
      return false
    }
  }
}