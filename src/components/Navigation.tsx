import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage } from '../contexts/LanguageContext'

export default function Navigation() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const { language, setLanguage, t } = useLanguage()

  const links = [
    { path: '/dashboard', label: t('nav.dashboard'), icon: '🏠' },
    { path: '/stories', label: t('nav.stories'), icon: '📖' },
    { path: '/learning', label: t('nav.learning'), icon: '🎓' },
    { path: '/tracker', label: t('nav.tracker'), icon: '📊' },
    { path: '/connect', label: t('nav.connect'), icon: '🤝' },
    { path: '/heritage', label: t('nav.heritage'), icon: '👑' },
    { path: '/vibecheck', label: t('nav.vibecheck'), icon: '💭' },
    { path: '/nia', label: 'Nia', icon: '🤖' },
    { path: '/profile', label: t('nav.profile'), icon: '👤' },
    { path: '/settings', label: 'Settings', icon: '⚙️' }
  ]

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <h1 className="text-xl font-bold text-primary-purple">H3Rd</h1>
            
            {/* Desktop Navigation Links - THIS WAS MISSING */}
            <div className="hidden md:flex space-x-2">
              {links.map(link => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === link.path
                      ? 'bg-primary-purple text-white'
                      : 'text-text-secondary hover:text-primary-purple'
                  }`}
                >
                  <span className="mr-1">{link.icon}</span>
                  {link.label}
                </Link>
              ))}
            </div>
            
            {/* Language Toggle */}
            <div className="hidden md:flex items-center">
              <button
                onClick={() => setLanguage(language === 'en' ? 'sw' : 'en')}
                className="px-3 py-1 text-xs bg-primary-purple-light/20 text-primary-purple rounded-full hover:bg-primary-purple-light/30 transition-colors"
              >
                {language === 'en' ? 'SW' : 'EN'}
              </button>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="hidden md:block text-sm">
              <span className="text-text-secondary">@{user?.username}</span>
              {user?.county && (
                <span className="ml-2 text-xs text-primary-purple">📍 {user.county}</span>
              )}
              <span className="ml-2 px-2 py-1 bg-secondary-gold/20 text-primary-purple rounded-full text-xs font-bold">
                Lvl {user?.level} • {user?.xp} XP
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm text-text-secondary hover:text-primary-purple transition-colors"
            >
              {t('common.logout')}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu with horizontal scroll */}
      <div className="md:hidden border-t border-gray-200">
        <div className="flex overflow-x-auto py-2 px-2">
          {links.map(link => (
            <Link
              key={link.path}
              to={link.path}
              className={`flex-shrink-0 px-3 py-2 text-xs ${
                location.pathname === link.path
                  ? 'text-primary-purple font-bold'
                  : 'text-text-secondary'
              }`}
            >
              <div className="text-center">
                <div className="text-lg">{link.icon}</div>
                <div className="text-xs">{link.label.slice(0, 5)}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}