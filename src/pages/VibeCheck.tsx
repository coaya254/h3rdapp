import { useState, useEffect } from 'react'
import Navigation from '../components/Navigation'
import { useAuth } from '../contexts/AuthContext'

interface MoodEntry {
  id: string
  userId: string
  date: string
  category: string
  mood: number // 1-5 scale
  note?: string
}

const MOOD_CATEGORIES = [
  { id: 'safety', label: 'Safety in Public', icon: '🛡️' },
  { id: 'healthcare', label: 'Healthcare Access', icon: '🏥' },
  { id: 'education', label: 'Education Quality', icon: '📚' },
  { id: 'economy', label: 'Economic Opportunity', icon: '💼' },
  { id: 'governance', label: 'Government Response', icon: '🏛️' },
  { id: 'community', label: 'Community Support', icon: '🤝' }
]

const MOOD_EMOJIS = ['😟', '😕', '😐', '😊', '😄']

export default function VibeCheck() {
  const { user } = useAuth()
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedMood, setSelectedMood] = useState(0)
  const [note, setNote] = useState('')
  const [entries, setEntries] = useState<MoodEntry[]>([])
  const [showResults, setShowResults] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('h3rd_moods')
    if (saved) setEntries(JSON.parse(saved))
  }, [])

  const submitMood = () => {
    if (!selectedCategory || !selectedMood || !user) return

    const newEntry: MoodEntry = {
      id: Date.now().toString(),
      userId: user.uuid,
      date: new Date().toISOString(),
      category: selectedCategory,
      mood: selectedMood,
      note: note || undefined
    }

    const updated = [...entries, newEntry]
    setEntries(updated)
    localStorage.setItem('h3rd_moods', JSON.stringify(updated))
    
    // Reset form
    setSelectedCategory('')
    setSelectedMood(0)
    setNote('')
    setShowResults(true)
    
    alert('Thanks for sharing your vibe! Your voice helps shape our community insights.')
  }

  const getCategoryAverage = (categoryId: string) => {
    const categoryEntries = entries.filter(e => e.category === categoryId)
    if (categoryEntries.length === 0) return 0
    const sum = categoryEntries.reduce((acc, e) => acc + e.mood, 0)
    return (sum / categoryEntries.length).toFixed(1)
  }

  const getTodayEntry = (categoryId: string) => {
    const today = new Date().toDateString()
    return entries.find(e => 
      e.userId === user?.uuid && 
      e.category === categoryId && 
      new Date(e.date).toDateString() === today
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">VibeCheck</h1>
          <p className="text-text-secondary">How are you feeling about these issues today?</p>
        </div>

        {!showResults ? (
          <div className="max-w-2xl mx-auto">
            {/* Category Selection */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
              <h2 className="text-xl font-bold text-text-primary mb-4">Select a Topic</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {MOOD_CATEGORIES.map(cat => {
                  const todayEntry = getTodayEntry(cat.id)
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      disabled={!!todayEntry}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        selectedCategory === cat.id
                          ? 'border-primary-purple bg-primary-purple-light/20'
                          : todayEntry
                          ? 'border-gray-200 bg-gray-100 opacity-50 cursor-not-allowed'
                          : 'border-gray-200 hover:border-primary-purple-light'
                      }`}
                    >
                      <div className="text-2xl mb-1">{cat.icon}</div>
                      <p className="text-sm font-medium">{cat.label}</p>
                      {todayEntry && (
                        <p className="text-xs text-text-secondary mt-1">✓ Submitted</p>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Mood Selection */}
            {selectedCategory && (
              <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                <h2 className="text-xl font-bold text-text-primary mb-4">
                  How do you feel about {MOOD_CATEGORIES.find(c => c.id === selectedCategory)?.label}?
                </h2>
                <div className="flex justify-center gap-4">
                  {MOOD_EMOJIS.map((emoji, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedMood(index + 1)}
                      className={`text-4xl p-3 rounded-full transition-all ${
                        selectedMood === index + 1
                          ? 'bg-primary-purple-light scale-125'
                          : 'hover:bg-gray-100'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-xs text-text-secondary mt-2">
                  <span>Very Bad</span>
                  <span>Very Good</span>
                </div>

                {/* Optional Note */}
                <div className="mt-6">
                  <label className="block text-sm font-medium text-text-primary mb-2">
                    Add a note (optional)
                  </label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Share more details about your experience..."
                    className="w-full px-4 py-3 border-2 border-accent-terracotta rounded-xl focus:border-primary-purple focus:outline-none"
                    rows={3}
                  />
                </div>

                <button
                  onClick={submitMood}
                  disabled={!selectedMood}
                  className="w-full mt-6 py-3 bg-gradient-to-r from-primary-purple to-primary-purple-light text-white font-semibold rounded-full disabled:opacity-50"
                >
                  Submit Vibe
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-text-primary mb-6">Community Vibes</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {MOOD_CATEGORIES.map(cat => {
                  const avg = getCategoryAverage(cat.id)
                  const avgMoodIndex = Math.round(Number(avg)) - 1
                  
                  return (
                    <div key={cat.id} className="p-4 border rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{cat.icon}</span>
                          <span className="font-medium">{cat.label}</span>
                        </div>
                        <div className="text-right">
                          {avg > 0 && (
                            <>
                              <span className="text-2xl">{MOOD_EMOJIS[avgMoodIndex] || '😐'}</span>
                              <p className="text-xs text-text-secondary">{avg}/5</p>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-secondary-coral to-secondary-gold h-2 rounded-full"
                          style={{ width: `${(Number(avg) / 5) * 100}%` }}
                        />
                      </div>
                      <p className="text-xs text-text-secondary mt-1">
                        {entries.filter(e => e.category === cat.id).length} responses
                      </p>
                    </div>
                  )
                })}
              </div>
              
              <button
                onClick={() => setShowResults(false)}
                className="mt-6 px-6 py-2 border-2 border-primary-purple text-primary-purple rounded-full hover:bg-primary-purple hover:text-white transition-all"
              >
                Submit Another Vibe
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}