import { Link } from 'react-router-dom'
import Navigation from '../components/Navigation'
import { useAuth } from '../contexts/AuthContext'
import { useStories } from '../contexts/StoryContext'

export default function Dashboard() {
  const { user } = useAuth()
  const { userStories } = useStories()

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* User Stats */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-text-primary mb-4">
            Welcome back, {user?.username}! 
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-primary-purple-light/10 rounded-xl">
              <p className="text-sm text-text-secondary">Level</p>
              <p className="text-2xl font-bold text-primary-purple">{user?.level}</p>
            </div>
            <div className="p-4 bg-secondary-coral/10 rounded-xl">
              <p className="text-sm text-text-secondary">XP Points</p>
              <p className="text-2xl font-bold text-primary-purple">{user?.xp}</p>
            </div>
            <div className="p-4 bg-secondary-gold/10 rounded-xl">
              <p className="text-sm text-text-secondary">Stories Shared</p>
              <p className="text-2xl font-bold text-primary-purple">{userStories.length}</p>
            </div>
            <div className="p-4 bg-accent-terracotta/10 rounded-xl">
              <p className="text-sm text-text-secondary">Badges Earned</p>
              <p className="text-2xl font-bold text-primary-purple">{user?.badges.length || 0}</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link to="/create-story" className="block">
            <div className="bg-gradient-to-r from-primary-purple to-primary-purple-light p-6 rounded-2xl text-white hover:shadow-xl transition-all">
              <h3 className="text-xl font-bold mb-2">Share Your Story</h3>
              <p className="text-white/80">Your voice matters. Share your civic journey with the community.</p>
            </div>
          </Link>
          
          <Link to="/stories" className="block">
            <div className="bg-gradient-to-r from-secondary-coral to-secondary-gold p-6 rounded-2xl text-white hover:shadow-xl transition-all">
              <h3 className="text-xl font-bold mb-2">Read Stories</h3>
              <p className="text-white/90">Get inspired by other women's experiences and victories.</p>
            </div>
          </Link>
        </div>
      </main>
    </div>
  )
}