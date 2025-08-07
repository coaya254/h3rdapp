import { useState, useEffect } from 'react'
import Navigation from '../components/Navigation'
import api from '../services/api'

interface PlatformAnalytics {
  users: any
  stories: any
  engagement: any
  categoryDistribution: any[]
  countyDistribution: any[]
  promiseTracking: any[]
  moodTrends: any[]
  badges: any[]
}

export default function Analytics() {
  const [analytics, setAnalytics] = useState<PlatformAnalytics | null>(null)
  const [trending, setTrending] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'overview' | 'trending' | 'insights'>('overview')

  useEffect(() => {
    fetchAnalytics()
    fetchTrending()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const data = await api.getPlatformAnalytics()
      setAnalytics(data)
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchTrending = async () => {
    try {
      const data = await api.getTrending()
      setTrending(data)
    } catch (error) {
      console.error('Failed to fetch trending:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-primary-purple">Loading analytics...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-text-primary mb-8">Platform Analytics</h1>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6">
          {(['overview', 'trending', 'insights'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-full capitalize transition-all ${
                activeTab === tab
                  ? 'bg-primary-purple text-white'
                  : 'bg-white text-text-secondary'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && analytics && (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <div className="text-3xl font-bold text-primary-purple">
                  {analytics.users.total_users}
                </div>
                <div className="text-sm text-text-secondary">Total Users</div>
                <div className="text-xs text-green-600 mt-2">
                  +{analytics.users.new_users_week} this week
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <div className="text-3xl font-bold text-secondary-coral">
                  {analytics.stories.total_stories}
                </div>
                <div className="text-sm text-text-secondary">Total Stories</div>
                <div className="text-xs text-green-600 mt-2">
                  +{analytics.stories.stories_week} this week
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <div className="text-3xl font-bold text-secondary-gold">
                  {analytics.engagement.total_reactions}
                </div>
                <div className="text-sm text-text-secondary">Total Reactions</div>
              </div>
              
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <div className="text-3xl font-bold text-accent-terracotta">
                  {Math.round(analytics.users.avg_level)}
                </div>
                <div className="text-sm text-text-secondary">Avg User Level</div>
              </div>
            </div>

            {/* Category Distribution */}
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="text-xl font-bold text-text-primary mb-4">Story Categories</h3>
              <div className="space-y-2">
                {analytics.categoryDistribution.map((cat: any) => (
                  <div key={cat.category} className="flex items-center justify-between">
                    <span className="text-sm capitalize">{cat.category}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary-purple h-2 rounded-full"
                          style={{ width: `${(cat.count / analytics.stories.total_stories) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm text-text-secondary w-12 text-right">
                        {cat.count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* County Distribution */}
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="text-xl font-bold text-text-primary mb-4">Top Counties</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {analytics.countyDistribution.map((county: any) => (
                  <div key={county.county} className="text-center">
                    <div className="text-2xl font-bold text-primary-purple">
                      {county.count}
                    </div>
                    <div className="text-xs text-text-secondary">
                      {county.county}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Promise Tracking */}
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="text-xl font-bold text-text-primary mb-4">Promise Status</h3>
              <div className="grid grid-cols-4 gap-4">
                {analytics.promiseTracking.map((status: any) => (
                  <div key={status.status} className="text-center">
                    <div className={`text-2xl font-bold ${
                      status.status === 'kept' ? 'text-green-600' :
                      status.status === 'broken' ? 'text-red-600' :
                      status.status === 'in-progress' ? 'text-yellow-600' :
                      'text-gray-600'
                    }`}>
                      {status.count}
                    </div>
                    <div className="text-xs text-text-secondary capitalize">
                      {status.status.replace('-', ' ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'trending' && trending && (
          <div className="space-y-6">
            {/* Trending Stories */}
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="text-xl font-bold text-text-primary mb-4">🔥 Trending Stories</h3>
              <div className="space-y-4">
                {trending.stories.map((story: any, idx: number) => (
                  <div key={story.id} className="flex items-start gap-4">
                    <div className="text-2xl font-bold text-primary-purple w-8">
                      #{idx + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{story.title}</p>
                      <p className="text-sm text-text-secondary">
                        by @{story.username} • {story.reaction_count} reactions • {story.comment_count} comments
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Trending Tags */}
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="text-xl font-bold text-text-primary mb-4">🏷️ Trending Tags</h3>
              <div className="flex flex-wrap gap-2">
                {trending.tags.map((tag: any) => (
                  <span 
                    key={tag.name}
                    className="px-3 py-1 bg-primary-purple-light/20 text-primary-purple rounded-full text-sm"
                  >
                    #{tag.name} ({tag.usage_count})
                  </span>
                ))}
              </div>
            </div>

            {/* Active Users */}
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="text-xl font-bold text-text-primary mb-4">⭐ Most Active Users</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {trending.activeUsers.map((user: any) => (
                  <div key={user.uuid} className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-purple to-secondary-coral rounded-full flex items-center justify-center text-white font-bold">
                      {user.username[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium">@{user.username}</p>
                      <p className="text-sm text-text-secondary">
                        Level {user.level} • {user.xp} XP • {user.story_count} stories
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'insights' && analytics && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="text-xl font-bold text-text-primary mb-4">💡 Platform Insights</h3>
              <div className="space-y-4">
                <div className="p-4 bg-purple-50 rounded-lg">
                  <p className="font-medium text-primary-purple">User Engagement</p>
                  <p className="text-sm text-text-secondary mt-1">
                    {Math.round((analytics.engagement.engaged_users / analytics.users.total_users) * 100)}% 
                    of users are actively engaging with content
                  </p>
                </div>
                
                <div className="p-4 bg-pink-50 rounded-lg">
                  <p className="font-medium text-secondary-coral">Content Creation</p>
                  <p className="text-sm text-text-secondary mt-1">
                    Average of {Math.round(analytics.stories.total_stories / analytics.stories.unique_authors)} 
                    stories per author
                  </p>
                </div>
                
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <p className="font-medium text-secondary-gold">Learning Progress</p>
                  <p className="text-sm text-text-secondary mt-1">
                    Users have earned an average of {Math.round(analytics.users.avg_xp)} XP
                  </p>
                </div>
              </div>
            </div>

            {/* Badge Distribution */}
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="text-xl font-bold text-text-primary mb-4">🏅 Badge Distribution</h3>
              <div className="space-y-2">
                {analytics.badges.map((badge: any) => (
                  <div key={badge.name} className="flex items-center justify-between">
                    <span className="text-sm">{badge.name}</span>
                    <span className="text-sm text-text-secondary">
                      {badge.earned_count} users
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}