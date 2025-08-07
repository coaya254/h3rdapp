import Navigation from '../components/Navigation'
import { useAuth } from '../contexts/AuthContext'
import { BADGES } from '../utils/badges'

export default function Profile() {
  const { user } = useAuth()

  const getLevelInfo = (level: number) => {
    const levels = [
      { level: 1, name: 'Civic Curious', minXP: 0 },
      { level: 2, name: 'Community Aware', minXP: 100 },
      { level: 3, name: 'Rights Ready', minXP: 300 },
      { level: 4, name: 'Advocacy Active', minXP: 600 },
      { level: 5, name: 'Policy Participant', minXP: 1000 },
      { level: 6, name: 'Change Champion', minXP: 1500 },
      { level: 7, name: 'Civic Leader', minXP: 2500 },
      { level: 8, name: 'Democracy Defender', minXP: 4000 }
    ]
    return levels.find(l => l.level === level) || levels[0]
  }

  const getNextLevelXP = (currentXP: number) => {
    const thresholds = [100, 300, 600, 1000, 1500, 2500, 4000]
    return thresholds.find(t => t > currentXP) || 10000
  }

  const levelInfo = getLevelInfo(user?.level || 1)
  const nextLevelXP = getNextLevelXP(user?.xp || 0)
  const progressPercent = ((user?.xp || 0) / nextLevelXP) * 100

  const allBadges = Object.values(BADGES)
  const earnedBadgeIds = user?.badges?.map(b => b.id) || []

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Profile Header */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="w-24 h-24 bg-gradient-to-br from-primary-purple to-secondary-coral rounded-full flex items-center justify-center text-white text-3xl font-bold">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl font-bold text-text-primary">@{user?.username}</h1>
              <p className="text-text-secondary mt-1">Anonymous ID: {user?.uuid?.slice(0, 20)}...</p>
              <p className="text-sm text-text-secondary mt-2">Member since {new Date(user?.joinDate || '').toLocaleDateString()}</p>
              
              <div className="mt-4">
                <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                  <span className="text-2xl font-bold text-primary-purple">Level {user?.level}</span>
                  <span className="text-lg text-text-secondary">- {levelInfo.name}</span>
                </div>
                
                <div className="w-full max-w-md">
                  <div className="flex justify-between text-xs text-text-secondary mb-1">
                    <span>{user?.xp} XP</span>
                    <span>{nextLevelXP} XP</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-gradient-to-r from-primary-purple to-secondary-coral h-3 rounded-full transition-all"
                      style={{ width: `${Math.min(progressPercent, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Badges Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-text-primary mb-6">Badge Collection</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {allBadges.map(badge => {
              const isEarned = earnedBadgeIds.includes(badge.id)
              const earnedBadge = user?.badges?.find(b => b.id === badge.id)
              
              return (
                <div
                  key={badge.id}
                  className={`relative p-4 rounded-xl text-center transition-all ${
                    isEarned 
                      ? 'bg-gradient-to-br from-primary-purple-light to-secondary-coral shadow-md' 
                      : 'bg-gray-100 opacity-50'
                  }`}
                >
                  <div className="text-3xl mb-2">{badge.icon}</div>
                  <p className={`text-xs font-medium ${isEarned ? 'text-white' : 'text-gray-500'}`}>
                    {badge.name}
                  </p>
                  <p className={`text-xs mt-1 ${isEarned ? 'text-white/80' : 'text-gray-400'}`}>
                    +{badge.xp} XP
                  </p>
                  {isEarned && earnedBadge && (
                    <p className="text-xs text-white/60 mt-1">
                      {new Date(earnedBadge.earnedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
          
          <div className="mt-6 p-4 bg-primary-purple-light/10 rounded-xl">
            <p className="text-sm text-text-secondary">
              <span className="font-bold">{earnedBadgeIds.length}</span> of {allBadges.length} badges earned
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}