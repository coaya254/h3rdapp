import { useState } from 'react'
import Navigation from '../components/Navigation'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage } from '../contexts/LanguageContext'
import { KENYAN_COUNTIES } from '../utils/counties'
import { storage } from '../utils/storage'

export default function Settings() {
  const { user } = useAuth()
  const { language, setLanguage, t } = useLanguage()
  const [selectedCounty, setSelectedCounty] = useState(user?.county || '')
  const [bio, setBio] = useState(user?.bio || '')
  const [saved, setSaved] = useState(false)

  const saveSettings = () => {
    if (!user) return
    
    const updatedUser = {
      ...user,
      county: selectedCounty,
      bio: bio
    }
    
    storage.saveUser(updatedUser)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navigation />
      
      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-text-primary mb-8">Settings</h1>

        {/* Language Settings */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-text-primary mb-4">🌐 Language / Lugha</h2>
          <div className="flex gap-4">
            <button
              onClick={() => setLanguage('en')}
              className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                language === 'en'
                  ? 'bg-primary-purple text-white'
                  : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
              }`}
            >
              English
            </button>
            <button
              onClick={() => setLanguage('sw')}
              className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                language === 'sw'
                  ? 'bg-primary-purple text-white'
                  : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
              }`}
            >
              Kiswahili
            </button>
          </div>
        </div>

        {/* Location Settings */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-text-primary mb-4">📍 Location</h2>
          <label className="block text-sm font-medium text-text-secondary mb-2">
            Select Your County (Optional)
          </label>
          <select
            value={selectedCounty}
            onChange={(e) => setSelectedCounty(e.target.value)}
            className="w-full px-4 py-3 border-2 border-accent-terracotta rounded-xl focus:border-primary-purple focus:outline-none"
          >
            <option value="">-- Select County --</option>
            {KENYAN_COUNTIES.map(county => (
              <option key={county} value={county}>{county}</option>
            ))}
          </select>
          <p className="text-xs text-text-secondary mt-2">
            This helps us show you local resources and connect you with your community.
          </p>
        </div>

        {/* Profile Settings */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-text-primary mb-4">✍️ Profile</h2>
          <label className="block text-sm font-medium text-text-secondary mb-2">
            Bio (Optional)
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell the community about your civic interests..."
            className="w-full px-4 py-3 border-2 border-accent-terracotta rounded-xl focus:border-primary-purple focus:outline-none"
            rows={4}
            maxLength={200}
          />
          <p className="text-xs text-text-secondary mt-1">
            {bio.length}/200 characters
          </p>
        </div>

        {/* Privacy Reminder */}
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-4 mb-6">
          <p className="text-sm text-text-primary">
            🔒 <strong>Privacy Reminder:</strong> Your account is anonymous. County and bio are optional 
            and help personalize your experience. Never share identifying information.
          </p>
        </div>

        {/* Save Button */}
        <button
          onClick={saveSettings}
          className="w-full py-3 bg-gradient-to-r from-primary-purple to-primary-purple-light text-white font-semibold rounded-full hover:shadow-lg transition-all"
        >
          {saved ? '✓ Saved!' : 'Save Settings'}
        </button>
      </main>
    </div>
  )
}