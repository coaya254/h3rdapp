import Navigation from '../components/Navigation'
import { useStories } from '../contexts/StoryContext'
import { Link } from 'react-router-dom'

export default function Stories() {
  const { stories, reactToStory } = useStories()

  const reactionEmojis = {
    support: '❤️',
    solidarity: '🤝',
    celebrate: '🙌',
    inspire: '🔥'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-text-primary">Community Stories</h1>
          <Link
            to="/create-story"
            className="px-6 py-3 bg-gradient-to-r from-primary-purple to-primary-purple-light text-white font-semibold rounded-full hover:shadow-lg transition-all"
          >
            Share Your Story
          </Link>
        </div>

        {stories.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <p className="text-text-secondary mb-4">No stories yet. Be the first to share!</p>
            <Link
              to="/create-story"
              className="inline-block px-6 py-3 bg-secondary-coral text-white font-semibold rounded-full"
            >
              Create First Story
            </Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {stories.map(story => (
              <div key={story.id} className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-text-primary">{story.title}</h2>
                    <p className="text-sm text-text-secondary">by @{story.authorUsername}</p>
                  </div>
                  <span className="px-3 py-1 bg-primary-purple-light/20 text-primary-purple rounded-full text-xs">
                    {story.category}
                  </span>
                </div>
                
                <p className="text-text-primary mb-4 whitespace-pre-wrap">{story.content}</p>
                
                <div className="flex gap-2">
                  {Object.entries(reactionEmojis).map(([key, emoji]) => (
                    <button
                      key={key}
                      onClick={() => reactToStory(story.id, key as keyof typeof reactionEmojis)}
                      className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors flex items-center gap-1"
                    >
                      <span>{emoji}</span>
                      <span className="text-sm">{story.reactions[key as keyof typeof reactionEmojis]}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}