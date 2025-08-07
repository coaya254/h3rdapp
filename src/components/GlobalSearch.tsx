import { useState, useEffect } from 'react'
import { useDebounce } from '../hooks/useDebounce'
import api from '../services/api'

export default function GlobalSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any>(null)
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [showResults, setShowResults] = useState(false)
  
  const debouncedQuery = useDebounce(query, 300)
  
  useEffect(() => {
    if (debouncedQuery.length >= 2) {
      fetchSuggestions()
      performSearch()
    } else {
      setSuggestions([])
      setResults(null)
    }
  }, [debouncedQuery])
  
  const fetchSuggestions = async () => {
    try {
      const data = await api.searchSuggestions(debouncedQuery)
      setSuggestions(data)
    } catch (error) {
      console.error('Failed to fetch suggestions:', error)
    }
  }
  
  const performSearch = async () => {
    setLoading(true)
    try {
      const data = await api.search(debouncedQuery)
      setResults(data)
      setShowResults(true)
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="relative">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setShowResults(true)}
        placeholder="Search stories, users, promises..."
        className="w-full px-4 py-2 border rounded-lg"
      />
      
      {showResults && (query.length >= 2) && (
        <div className="absolute top-full mt-2 w-full bg-white rounded-lg shadow-lg max-h-96 overflow-y-auto z-50">
          {loading && (
            <div className="p-4 text-center">Searching...</div>
          )}
          
          {!loading && suggestions.length > 0 && (
            <div className="border-b">
              <p className="px-4 py-2 text-sm text-gray-500">Suggestions</p>
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setQuery(s.value)}
                  className="w-full px-4 py-2 text-left hover:bg-gray-100"
                >
                  <span className="text-xs text-gray-500">{s.type}</span>
                  <span className="ml-2">{s.value}</span>
                </button>
              ))}
            </div>
          )}
          
          {results && (
            <div className="p-4">
              {results.stories?.length > 0 && (
                <div className="mb-4">
                  <h3 className="font-bold mb-2">Stories</h3>
                  {results.stories.map((story: any) => (
                    <div key={story.id} className="p-2 hover:bg-gray-100 rounded">
                      <p className="font-medium">{story.title}</p>
                      <p className="text-sm text-gray-500">by {story.username}</p>
                    </div>
                  ))}
                </div>
              )}
              
              {results.users?.length > 0 && (
                <div className="mb-4">
                  <h3 className="font-bold mb-2">Users</h3>
                  {results.users.map((user: any) => (
                    <div key={user.uuid} className="p-2 hover:bg-gray-100 rounded">
                      <p className="font-medium">@{user.username}</p>
                      <p className="text-sm text-gray-500">Level {user.level}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}