import { lazy, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { StoryProvider } from './contexts/StoryContext'
import { GamificationProvider } from './contexts/GamificationContext'
import { LanguageProvider } from './contexts/LanguageContext'
import { SocketProvider } from './contexts/SocketContext'
import LandingPage from './pages/LandingPage'
import ProtectedRoute from './components/ProtectedRoute'

// Import new pages
import Tracker from './pages/Tracker'
import Connect from './pages/Connect'
import Heritage from './pages/Heritage'
import Nia from './pages/Nia'
import Settings from './pages/Settings'

// Lazy load pages
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Stories = lazy(() => import('./pages/Stories'))
const CreateStory = lazy(() => import('./pages/CreateStory'))
const Learning = lazy(() => import('./pages/Learning'))
const Profile = lazy(() => import('./pages/Profile'))
const VibeCheck = lazy(() => import('./pages/VibeCheck'))

const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-primary-purple">Loading...</div>
  </div>
)

function App() {
  return (
    <Router>
      <LanguageProvider>
        <AuthProvider>
          <SocketProvider>
            <GamificationProvider>
              <StoryProvider>
                <Suspense fallback={<LoadingFallback />}>
                  <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/dashboard" element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    } />
                    <Route path="/stories" element={
                      <ProtectedRoute>
                        <Stories />
                      </ProtectedRoute>
                    } />
                    <Route path="/create-story" element={
                      <ProtectedRoute>
                        <CreateStory />
                      </ProtectedRoute>
                    } />
                    <Route path="/learning" element={
                      <ProtectedRoute>
                        <Learning />
                      </ProtectedRoute>
                    } />
                    <Route path="/tracker" element={
                      <ProtectedRoute>
                        <Tracker />
                      </ProtectedRoute>
                    } />
                    <Route path="/connect" element={
                      <ProtectedRoute>
                        <Connect />
                      </ProtectedRoute>
                    } />
                    <Route path="/heritage" element={
                      <ProtectedRoute>
                        <Heritage />
                      </ProtectedRoute>
                    } />
                    <Route path="/profile" element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    } />
                    <Route path="/vibecheck" element={
                      <ProtectedRoute>
                        <VibeCheck />
                      </ProtectedRoute>
                    } />
                    <Route path="/nia" element={
                      <ProtectedRoute>
                        <Nia />
                      </ProtectedRoute>
                    } />
                    <Route path="/settings" element={
                      <ProtectedRoute>
                        <Settings />
                      </ProtectedRoute>
                    } />
                  </Routes>
                </Suspense>
              </StoryProvider>
            </GamificationProvider>
          </SocketProvider>
        </AuthProvider>
      </LanguageProvider>
    </Router>
  )
}

export default App