const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

interface ProfileData {
  bio?: string
  county?: string
}

interface StoryParams {
  page?: number
  limit?: number
  userId?: string
  category?: string
}

interface PromiseParams {
  status?: string
  userId?: string
  page?: number
  limit?: number
}

interface MoodParams {
  startDate?: string
  endDate?: string
  userId?: string
}

class ApiService {
  private token: string | null = null

  constructor() {
    this.token = localStorage.getItem('h3rd_token')
  }

  setToken(token: string): void {
    this.token = token
    localStorage.setItem('h3rd_token', token)
  }

  clearToken(): void {
    this.token = null
    localStorage.removeItem('h3rd_token')
  }

  private async request(endpoint: string, options: RequestInit = {}): Promise<any> {
    const url = `${API_URL}${endpoint}`
    
    const config: RequestInit = {
      ...options,
      headers: {
        ...options.headers,
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` })
      }
    }

    try {
      const response = await fetch(url, config)
      
      if (!response.ok) {
        let errorMessage: string
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorData.message || `${response.status} ${response.statusText}`
        } catch {
          const errorText = await response.text()
          errorMessage = errorText || `${response.status} ${response.statusText}`
        }
        throw new Error(`API Error: ${errorMessage}`)
      }
      
      return response.json()
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Network error: Unable to connect to server')
      }
      throw error
    }
  }

  private async uploadRequest(endpoint: string, formData: FormData): Promise<any> {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`
      },
      body: formData
    })
    
    if (!response.ok) {
      let errorMessage: string
      try {
        const errorData = await response.json()
        errorMessage = errorData.error || errorData.message || `Upload failed: ${response.statusText}`
      } catch {
        errorMessage = `Upload failed: ${response.statusText}`
      }
      throw new Error(errorMessage)
    }
    
    return response.json()
  }

  // Utility methods
  isAuthenticated(): boolean {
    return !!this.token
  }

  logout(): void {
    this.clearToken()
  }

  // Health check
  async healthCheck(): Promise<any> {
    return this.request('/health')
  }

  // Auth methods
  async register(username: string, password?: string): Promise<any> {
    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    })
    
    if (data.token) {
      this.setToken(data.token)
    }
    
    return data
  }

  async login(username: string, password?: string): Promise<any> {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    })
    
    if (data.token) {
      this.setToken(data.token)
    }
    
    return data
  }

  async getMe(): Promise<any> {
    return this.request('/auth/me')
  }

  async updateProfile(profileData: ProfileData): Promise<any> {
    return this.request('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(profileData)
    })
  }

  // Sync methods
  async generateSyncCode(): Promise<any> {
    return this.request('/auth/sync/generate', {
      method: 'POST'
    })
  }

  async connectWithSyncCode(syncCode: string): Promise<any> {
    const data = await this.request('/auth/sync/connect', {
      method: 'POST',
      body: JSON.stringify({ syncCode })
    })
    
    if (data.token) {
      this.setToken(data.token)
    }
    
    return data
  }

  // Stories methods
  async getStories(params?: StoryParams): Promise<any> {
    const query = params ? new URLSearchParams(params as any).toString() : ''
    return this.request(`/stories${query ? `?${query}` : ''}`)
  }

  async createStory(data: any): Promise<any> {
    return this.request('/stories', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  async reactToStory(storyId: string, reaction: string): Promise<any> {
    return this.request(`/stories/${storyId}/react`, {
      method: 'POST',
      body: JSON.stringify({ reaction })
    })
  }

  async getComments(storyId: string): Promise<any> {
    return this.request(`/stories/${storyId}/comments`)
  }

  async addComment(storyId: string, content: string, parentId?: string): Promise<any> {
    return this.request(`/stories/${storyId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content, parentId })
    })
  }

  // Story upload methods
  async uploadStoryImage(storyId: string, file: File): Promise<any> {
    const formData = new FormData()
    formData.append('image', file)
    return this.uploadRequest(`/stories/${storyId}/image`, formData)
  }

  async uploadStoryVoice(storyId: string, file: Blob): Promise<any> {
    const formData = new FormData()
    formData.append('audio', file, 'recording.webm')
    return this.uploadRequest(`/stories/${storyId}/voice`, formData)
  }

  // Generic upload methods
  async uploadImage(file: File): Promise<any> {
    const formData = new FormData()
    formData.append('image', file)
    return this.uploadRequest('/upload/image', formData)
  }

  async uploadAudio(blob: Blob): Promise<any> {
    const formData = new FormData()
    formData.append('audio', blob, 'recording.webm')
    return this.uploadRequest('/upload/audio', formData)
  }

  // Promises methods
  async getPromises(params?: PromiseParams): Promise<any> {
    const query = params ? new URLSearchParams(params as any).toString() : ''
    return this.request(`/promises${query ? `?${query}` : ''}`)
  }

  async createPromise(data: any): Promise<any> {
    return this.request('/promises', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  async updatePromiseStatus(id: string, status: string): Promise<any> {
    return this.request(`/promises/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    })
  }

  // Mood methods
  async submitMood(data: any): Promise<any> {
    return this.request('/moods', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  async getMoodStats(params?: MoodParams): Promise<any> {
    const query = params ? new URLSearchParams(params as any).toString() : ''
    return this.request(`/moods/stats${query ? `?${query}` : ''}`)
  }

  // Analytics methods
  async getPlatformAnalytics(): Promise<any> {
    return this.request('/analytics/platform')
  }

  async getUserAnalytics(userId: string): Promise<any> {
    return this.request(`/analytics/user/${userId}`)
  }

  async getTrending(period = '7', limit = 10): Promise<any> {
    return this.request(`/analytics/trending?period=${period}&limit=${limit}`)
  }

  // Search methods
  async search(query: string, type = 'all'): Promise<any> {
    return this.request(`/search?q=${query}&type=${type}`)
  }

  async searchSuggestions(query: string): Promise<any> {
    return this.request(`/search/suggestions?q=${query}`)
  }
}

export default new ApiService()