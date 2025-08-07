import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function LandingPage() {
  const [username, setUsername] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const navigate = useNavigate()
  const { createAnonymousUser, isAuthenticated } = useAuth()

  // Redirect if already authenticated - moved to useEffect
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard')
    }
  }, [isAuthenticated, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (username.length < 6) return
    
    setIsCreating(true)
    try {
      await createAnonymousUser(username)
      navigate('/dashboard')
    } catch (error) {
      console.error('Registration failed:', error)
      setIsCreating(false)
    }
  }

  const suggestedUsernames = [
    'wildrose_nbi', 'midnight_rebel_254', 'phoenixrising_ke',
    'moonchild_pwani', 'fierceandfree', 'sunflower_savage'
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-purple-light to-secondary-coral flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8">
        <h1 className="text-3xl font-bold text-text-primary mb-2">Welcome to H3Rd</h1>
        <p className="text-text-secondary mb-8">Your voice. Your story. Your power.</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Choose Your Anonymous Identity
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 border-2 border-accent-terracotta rounded-xl focus:border-primary-purple focus:outline-none transition-colors"
              placeholder="Enter username (min 6 characters)"
              minLength={6}
              required
            />
          </div>

          <div>
            <p className="text-xs text-text-secondary mb-2">Need inspiration? Try these:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedUsernames.map(name => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setUsername(name)}
                  className="text-xs px-3 py-1 bg-primary-purple-light/20 text-primary-purple rounded-full hover:bg-primary-purple-light/30 transition-colors"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isCreating || username.length < 6}
            className="w-full py-3 bg-gradient-to-r from-primary-purple to-primary-purple-light text-white font-semibold rounded-full hover:shadow-lg transition-all disabled:opacity-50"
          >
            {isCreating ? 'Creating Your Identity...' : 'Join H3Rd Anonymously'}
          </button>
        </form>

        <div className="mt-6 p-4 bg-secondary-gold/10 rounded-xl">
          <p className="text-xs text-text-secondary">
            🔒 Your identity is protected. No email or phone required. 
            Remember your username - account recovery isn't possible for maximum privacy.
          </p>
        </div>
      </div>
    </div>
  )
}