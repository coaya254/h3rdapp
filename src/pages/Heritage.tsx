import { useState } from 'react'
import Navigation from '../components/Navigation'

interface HistoricalFigure {
  id: string
  name: string
  period: string
  contribution: string
  category: 'activism' | 'politics' | 'education' | 'business' | 'culture'
  image?: string
  story: string
}

const HISTORICAL_FIGURES: HistoricalFigure[] = [
  {
    id: '1',
    name: 'Wangari Maathai',
    period: '1940-2011',
    contribution: 'Environmental and Women\'s Rights Activist, Nobel Laureate',
    category: 'activism',
    story: 'Founded the Green Belt Movement, empowering women through environmental conservation. First African woman to win the Nobel Peace Prize.'
  },
  {
    id: '2',
    name: 'Mekatilili wa Menza',
    period: '1860s-1924',
    contribution: 'Freedom Fighter and Leader',
    category: 'activism',
    story: 'Led the Giriama resistance against British colonial rule. A symbol of women\'s leadership in pre-independence Kenya.'
  },
  {
    id: '3',
    name: 'Prof. Julia Ojiambo',
    period: '1930s-present',
    contribution: 'First Female University Council Chair',
    category: 'education',
    story: 'Pioneered women\'s participation in higher education leadership. Advocate for girls\' education across Kenya.'
  }
]

export default function Heritage() {
  const [selectedCategory, setSelectedCategory] = useState<'all' | HistoricalFigure['category']>('all')
  const [expandedStory, setExpandedStory] = useState<string | null>(null)

  const categories = [
    { id: 'all', label: 'All', icon: '👥' },
    { id: 'activism', label: 'Activism', icon: '✊' },
    { id: 'politics', label: 'Politics', icon: '🏛️' },
    { id: 'education', label: 'Education', icon: '🎓' },
    { id: 'business', label: 'Business', icon: '💼' },
    { id: 'culture', label: 'Culture', icon: '🎭' }
  ]

  const filteredFigures = selectedCategory === 'all' 
    ? HISTORICAL_FIGURES 
    : HISTORICAL_FIGURES.filter(f => f.category === selectedCategory)

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">HERitage</h1>
          <p className="text-text-secondary">Celebrating Kenyan Women Who Paved the Way</p>
        </div>

        {/* Quote Section */}
        <div className="bg-gradient-to-r from-primary-purple to-secondary-coral text-white rounded-2xl p-8 mb-8">
          <blockquote className="text-xl font-medium italic text-center">
            "When we root ourselves in the stories of those who came before us, 
            we find the strength to write our own chapters of change."
          </blockquote>
          <p className="text-center mt-4 opacity-90">- The H3Rd Community</p>
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 flex-wrap justify-center mb-8">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id as any)}
              className={`px-4 py-2 rounded-full transition-all ${
                selectedCategory === cat.id
                  ? 'bg-primary-purple text-white'
                  : 'bg-white text-text-secondary hover:bg-gray-100'
              }`}
            >
              <span className="mr-2">{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>

        {/* Historical Figures Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {filteredFigures.map(figure => (
            <div key={figure.id} className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-primary-purple to-secondary-coral h-32"></div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-text-primary">{figure.name}</h3>
                <p className="text-sm text-text-secondary mb-2">{figure.period}</p>
                <p className="text-sm font-medium text-primary-purple mb-4">{figure.contribution}</p>
                
                <div className={`overflow-hidden transition-all ${
                  expandedStory === figure.id ? 'max-h-96' : 'max-h-20'
                }`}>
                  <p className="text-text-primary text-sm">{figure.story}</p>
                </div>
                
                <button
                  onClick={() => setExpandedStory(expandedStory === figure.id ? null : figure.id)}
                  className="mt-4 text-primary-purple text-sm font-medium hover:underline"
                >
                  {expandedStory === figure.id ? 'Show Less' : 'Read Full Story'}
                </button>
                
                <div className="mt-4">
                  <span className="text-xs px-3 py-1 bg-primary-purple-light/20 text-primary-purple rounded-full">
                    {figure.category}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Community Contributions */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-text-primary mb-4">✍️ Share a Story</h2>
          <p className="text-text-secondary mb-4">
            Know a Kenyan woman whose story should be preserved? Help us build this archive by sharing stories 
            of women leaders, activists, and changemakers from your community.
          </p>
          <button className="px-6 py-3 bg-gradient-to-r from-primary-purple to-primary-purple-light text-white font-semibold rounded-full">
            Contribute a Story
          </button>
        </div>
      </main>
    </div>
  )
}