import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navigation from '../components/Navigation'
import { useStories } from '../contexts/StoryContext'
import type { Story } from '../types/story'

export default function CreateStory() {
  const navigate = useNavigate()
  const { createStory } = useStories()
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'personal' as Story['category'],
    tags: ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createStory({
      ...formData,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean)
    })
    navigate('/stories')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navigation />
      
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-text-primary mb-6">Share Your Story</h1>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Title
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full px-4 py-3 border-2 border-accent-terracotta rounded-xl focus:border-primary-purple focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value as Story['category']})}
                className="w-full px-4 py-3 border-2 border-accent-terracotta rounded-xl focus:border-primary-purple focus:outline-none"
              >
                <option value="personal">Personal Journey</option>
                <option value="community">Community Issue</option>
                <option value="success">Success Story</option>
                <option value="educational">Educational</option>
                <option value="creative">Creative Expression</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-primary mb-2">
                Your Story
              </label>
              <textarea
                required
                rows={8}
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
                className="w-full px-4 py-3 border-2 border-accent-terracotta rounded-xl focus:border-primary-purple focus:outline-none"
                placeholder="Share your experience, thoughts, or knowledge..."
              />
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                className="flex-1 py-3 bg-gradient-to-r from-primary-purple to-primary-purple-light text-white font-semibold rounded-full hover:shadow-lg transition-all"
              >
                Publish Story
              </button>
              <button
                type="button"
                onClick={() => navigate('/stories')}
                className="px-6 py-3 border-2 border-primary-purple text-primary-purple font-semibold rounded-full hover:bg-primary-purple hover:text-white transition-all"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}