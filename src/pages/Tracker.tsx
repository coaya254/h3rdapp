import { useState, useEffect } from 'react'
import Navigation from '../components/Navigation'
import type { Promise } from '../types/tracker'

const SAMPLE_PROMISES: Promise[] = [
  {
    id: '1',
    title: 'Free Sanitary Pads in Schools',
    description: 'Provide free sanitary pads to all public school girls by end of 2024',
    madeBy: 'County Government',
    position: 'Governor',
    datePromised: '2024-01-15',
    deadline: '2024-12-31',
    category: 'education',
    status: 'in-progress',
    county: 'Nairobi',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '2',
    title: 'Street Lighting for Safety',
    description: 'Install street lights in all major residential areas for women safety',
    madeBy: 'Ministry of Interior',
    position: 'Cabinet Secretary',
    datePromised: '2024-03-20',
    deadline: '2025-06-30',
    category: 'safety',
    status: 'unclear',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]

export default function Tracker() {
  const [promises, setPromises] = useState<Promise[]>([])
  const [filter, setFilter] = useState<'all' | Promise['status']>('all')
  const [showAddForm, setShowAddForm] = useState(false)
  const [newPromise, setNewPromise] = useState({
    title: '',
    description: '',
    madeBy: '',
    position: '',
    category: 'governance' as Promise['category'],
    county: ''
  })

  useEffect(() => {
    // Load from localStorage or use samples
    const saved = localStorage.getItem('h3rd_promises')
    if (saved) {
      setPromises(JSON.parse(saved))
    } else {
      setPromises(SAMPLE_PROMISES)
      localStorage.setItem('h3rd_promises', JSON.stringify(SAMPLE_PROMISES))
    }
  }, [])

  const addPromise = () => {
    const promise: Promise = {
      id: Date.now().toString(),
      ...newPromise,
      datePromised: new Date().toISOString(),
      status: 'unclear',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    const updated = [promise, ...promises]
    setPromises(updated)
    localStorage.setItem('h3rd_promises', JSON.stringify(updated))
    
    // Reset form
    setShowAddForm(false)
    setNewPromise({
      title: '',
      description: '',
      madeBy: '',
      position: '',
      category: 'governance',
      county: ''
    })
  }

  const updateStatus = (id: string, status: Promise['status']) => {
    const updated = promises.map(p => 
      p.id === id ? { ...p, status, updatedAt: new Date().toISOString() } : p
    )
    setPromises(updated)
    localStorage.setItem('h3rd_promises', JSON.stringify(updated))
  }

  const filteredPromises = filter === 'all' 
    ? promises 
    : promises.filter(p => p.status === filter)

  const statusColors = {
    'kept': 'bg-green-100 text-green-800 border-green-300',
    'in-progress': 'bg-yellow-100 text-yellow-800 border-yellow-300',
    'broken': 'bg-red-100 text-red-800 border-red-300',
    'unclear': 'bg-gray-100 text-gray-800 border-gray-300'
  }

  const statusIcons = {
    'kept': '✅',
    'in-progress': '⏳',
    'broken': '❌',
    'unclear': '❓'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Promise Tracker</h1>
          <p className="text-text-secondary">Holding leaders accountable to their promises to women</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl shadow">
            <div className="text-2xl mb-1">✅</div>
            <div className="text-2xl font-bold text-green-600">
              {promises.filter(p => p.status === 'kept').length}
            </div>
            <div className="text-xs text-text-secondary">Promises Kept</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow">
            <div className="text-2xl mb-1">⏳</div>
            <div className="text-2xl font-bold text-yellow-600">
              {promises.filter(p => p.status === 'in-progress').length}
            </div>
            <div className="text-xs text-text-secondary">In Progress</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow">
            <div className="text-2xl mb-1">❌</div>
            <div className="text-2xl font-bold text-red-600">
              {promises.filter(p => p.status === 'broken').length}
            </div>
            <div className="text-xs text-text-secondary">Broken</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow">
            <div className="text-2xl mb-1">❓</div>
            <div className="text-2xl font-bold text-gray-600">
              {promises.filter(p => p.status === 'unclear').length}
            </div>
            <div className="text-xs text-text-secondary">Unclear</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-full transition-all ${
              filter === 'all' 
                ? 'bg-primary-purple text-white' 
                : 'bg-white text-text-secondary'
            }`}
          >
            All ({promises.length})
          </button>
          {(['kept', 'in-progress', 'broken', 'unclear'] as const).map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-full transition-all ${
                filter === status 
                  ? 'bg-primary-purple text-white' 
                  : 'bg-white text-text-secondary'
              }`}
            >
              {statusIcons[status]} {status.replace('-', ' ')}
            </button>
          ))}
          
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="ml-auto px-4 py-2 bg-secondary-coral text-white rounded-full"
          >
            + Track Promise
          </button>
        </div>

        {/* Add Promise Form */}
        {showAddForm && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h3 className="text-xl font-bold mb-4">Track a New Promise</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Promise title"
                value={newPromise.title}
                onChange={(e) => setNewPromise({...newPromise, title: e.target.value})}
                className="px-4 py-2 border-2 border-accent-terracotta rounded-xl focus:border-primary-purple focus:outline-none"
              />
              <input
                type="text"
                placeholder="Who made this promise?"
                value={newPromise.madeBy}
                onChange={(e) => setNewPromise({...newPromise, madeBy: e.target.value})}
                className="px-4 py-2 border-2 border-accent-terracotta rounded-xl focus:border-primary-purple focus:outline-none"
              />
              <input
                type="text"
                placeholder="Their position"
                value={newPromise.position}
                onChange={(e) => setNewPromise({...newPromise, position: e.target.value})}
                className="px-4 py-2 border-2 border-accent-terracotta rounded-xl focus:border-primary-purple focus:outline-none"
              />
              <select
                value={newPromise.category}
                onChange={(e) => setNewPromise({...newPromise, category: e.target.value as Promise['category']})}
                className="px-4 py-2 border-2 border-accent-terracotta rounded-xl focus:border-primary-purple focus:outline-none"
              >
                <option value="healthcare">Healthcare</option>
                <option value="education">Education</option>
                <option value="safety">Safety</option>
                <option value="economy">Economy</option>
                <option value="infrastructure">Infrastructure</option>
                <option value="governance">Governance</option>
              </select>
              <textarea
                placeholder="Promise description"
                value={newPromise.description}
                onChange={(e) => setNewPromise({...newPromise, description: e.target.value})}
                className="md:col-span-2 px-4 py-2 border-2 border-accent-terracotta rounded-xl focus:border-primary-purple focus:outline-none"
                rows={3}
              />
              <div className="md:col-span-2 flex gap-2">
                <button
                  onClick={addPromise}
                  disabled={!newPromise.title || !newPromise.madeBy}
                  className="flex-1 py-2 bg-primary-purple text-white rounded-full disabled:opacity-50"
                >
                  Add Promise
                </button>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="px-6 py-2 border-2 border-primary-purple text-primary-purple rounded-full"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Promises List */}
        <div className="space-y-4">
          {filteredPromises.map(promise => (
            <div key={promise.id} className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-text-primary">{promise.title}</h3>
                  <p className="text-sm text-text-secondary">
                    by {promise.madeBy} ({promise.position}) • {new Date(promise.datePromised).toLocaleDateString()}
                  </p>
                </div>
                <div className={`px-4 py-2 rounded-full border-2 ${statusColors[promise.status]} mt-2 md:mt-0`}>
                  {statusIcons[promise.status]} {promise.status.replace('-', ' ')}
                </div>
              </div>
              
              <p className="text-text-primary mb-4">{promise.description}</p>
              
              {promise.deadline && (
                <p className="text-sm text-text-secondary mb-4">
                  Deadline: {new Date(promise.deadline).toLocaleDateString()}
                </p>
              )}
              
              <div className="flex gap-2">
                <span className="text-xs px-3 py-1 bg-primary-purple-light/20 text-primary-purple rounded-full">
                  {promise.category}
                </span>
                {promise.county && (
                  <span className="text-xs px-3 py-1 bg-secondary-gold/20 text-text-primary rounded-full">
                    {promise.county}
                  </span>
                )}
              </div>
              
              <div className="mt-4 pt-4 border-t flex gap-2">
                <span className="text-sm text-text-secondary">Update Status:</span>
                {(['kept', 'in-progress', 'broken', 'unclear'] as const).map(status => (
                  <button
                    key={status}
                    onClick={() => updateStatus(promise.id, status)}
                    className={`text-sm px-2 py-1 rounded ${
                      promise.status === status ? 'bg-primary-purple text-white' : 'hover:bg-gray-100'
                    }`}
                  >
                    {statusIcons[status]}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}