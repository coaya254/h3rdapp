import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'

type Language = 'en' | 'sw'

interface Translations {
  en: Record<string, string>
  sw: Record<string, string>
}

const translations: Translations = {
  en: {
    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.stories': 'Stories',
    'nav.learning': 'Learn',
    'nav.tracker': 'Tracker',
    'nav.connect': 'Connect',
    'nav.heritage': 'Heritage',
    'nav.vibecheck': 'Vibe',
    'nav.profile': 'Profile',
    
    // Common
    'common.welcome': 'Welcome',
    'common.logout': 'Logout',
    'common.submit': 'Submit',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.loading': 'Loading...',
    
    // Landing
    'landing.title': 'Welcome to H3Rd',
    'landing.subtitle': 'Your voice. Your story. Your power.',
    'landing.join': 'Join H3Rd Anonymously',
    
    // Dashboard
    'dashboard.greeting': 'Welcome back',
    'dashboard.level': 'Level',
    'dashboard.xp': 'XP Points',
    'dashboard.stories': 'Stories Shared',
    'dashboard.badges': 'Badges Earned',
    
    // Stories
    'stories.title': 'Community Stories',
    'stories.share': 'Share Your Story',
    'stories.noStories': 'No stories yet. Be the first to share!',
    
    // Learning
    'learning.title': 'Civic Education',
    'learning.complete': 'Complete',
    'learning.start': 'Start Learning',
    'learning.completed': 'Completed',
  },
  sw: {
    // Navigation
    'nav.dashboard': 'Dashibodi',
    'nav.stories': 'Hadithi',
    'nav.learning': 'Jifunze',
    'nav.tracker': 'Ufuatiliaji',
    'nav.connect': 'Unganisha',
    'nav.heritage': 'Urithi',
    'nav.vibecheck': 'Hisia',
    'nav.profile': 'Wasifu',
    
    // Common
    'common.welcome': 'Karibu',
    'common.logout': 'Ondoka',
    'common.submit': 'Wasilisha',
    'common.cancel': 'Ghairi',
    'common.save': 'Hifadhi',
    'common.loading': 'Inapakia...',
    
    // Landing
    'landing.title': 'Karibu H3Rd',
    'landing.subtitle': 'Sauti yako. Hadithi yako. Nguvu yako.',
    'landing.join': 'Jiunge na H3Rd Bila Kujulikana',
    
    // Dashboard
    'dashboard.greeting': 'Karibu tena',
    'dashboard.level': 'Kiwango',
    'dashboard.xp': 'Pointi za XP',
    'dashboard.stories': 'Hadithi Zilizoshirikiwa',
    'dashboard.badges': 'Beji Zilizopatikana',
    
    // Stories
    'stories.title': 'Hadithi za Jamii',
    'stories.share': 'Shiriki Hadithi Yako',
    'stories.noStories': 'Hakuna hadithi bado. Kuwa wa kwanza kushiriki!',
    
    // Learning
    'learning.title': 'Elimu ya Kiraia',
    'learning.complete': 'Kamilisha',
    'learning.start': 'Anza Kujifunza',
    'learning.completed': 'Imekamilika',
  }
}

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('en')

  useEffect(() => {
    const saved = localStorage.getItem('h3rd_language') as Language
    if (saved) setLanguage(saved)
  }, [])

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang)
    localStorage.setItem('h3rd_language', lang)
  }

  const t = (key: string): string => {
    return translations[language][key] || translations['en'][key] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return context
}