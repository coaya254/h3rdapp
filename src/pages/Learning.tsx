import { useState } from 'react'
import Navigation from '../components/Navigation'
import { LEARNING_MODULES } from '../data/modules'
import { useAuth } from '../contexts/AuthContext'
import { useGamification } from '../contexts/GamificationContext'
import { storage } from '../utils/storage'
import type { LearningModule, QuizQuestion } from '../types'

export default function Learning() {
  const { user } = useAuth()
  const { addXP, awardBadge } = useGamification()
  const [selectedModule, setSelectedModule] = useState<LearningModule | null>(null)
  const [showQuiz, setShowQuiz] = useState(false)
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({})
  const [quizComplete, setQuizComplete] = useState(false)

  const startModule = (module: LearningModule) => {
    setSelectedModule(module)
    setShowQuiz(false)
    setQuizAnswers({})
    setQuizComplete(false)
  }

  const completeReading = () => {
    if (selectedModule?.quiz) {
      setShowQuiz(true)
    } else {
      completeModule()
    }
  }

  const submitQuiz = () => {
    if (!selectedModule?.quiz) return
    
    const correctAnswers = selectedModule.quiz.questions.filter(
      q => quizAnswers[q.id] === q.correctAnswer
    ).length
    
    if (correctAnswers >= selectedModule.quiz.passingScore) {
      completeModule()
      alert(`✅ Quiz Passed! You got ${correctAnswers}/${selectedModule.quiz.questions.length} correct!`)
    } else {
      alert(`❌ Try again! You need ${selectedModule.quiz.passingScore} correct answers. You got ${correctAnswers}.`)
      setQuizAnswers({})
    }
  }

  const completeModule = () => {
    if (!selectedModule || !user) return
    
    const userModules = user.completedModules || []  // Safe fallback
    
    if (!userModules.includes(selectedModule.id)) {
      const updatedUser = {
        ...user,
        completedModules: [...userModules, selectedModule.id],
        xp: user.xp + selectedModule.xpReward
      }
      storage.saveUser(updatedUser)
      
      // Award badge for first module
      if (userModules.length === 0) {
        awardBadge('LAW_LEARNER')
      }
      
      addXP(selectedModule.xpReward)
      setQuizComplete(true)
    }
  }

  const categoryColors = {
    rights: 'bg-primary-purple',
    civic: 'bg-secondary-coral',
    leadership: 'bg-secondary-gold',
    safety: 'bg-accent-terracotta'
  }

  if (selectedModule) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
        <Navigation />
        
        <main className="max-w-3xl mx-auto px-4 py-8">
          <button
            onClick={() => setSelectedModule(null)}
            className="mb-4 text-primary-purple hover:underline"
          >
            ← Back to Modules
          </button>
          
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="mb-6">
              <span className={`inline-block px-3 py-1 ${categoryColors[selectedModule.category]} text-white rounded-full text-xs mb-2`}>
                {selectedModule.category.toUpperCase()}
              </span>
              <h1 className="text-3xl font-bold text-text-primary">{selectedModule.title}</h1>
              <p className="text-text-secondary mt-2">{selectedModule.duration} minutes • {selectedModule.xpReward} XP</p>
            </div>

            {!showQuiz ? (
              <>
                <div className="prose max-w-none mb-8 text-text-primary whitespace-pre-wrap">
                  {selectedModule.content}
                </div>
                
                <button
                  onClick={completeReading}
                  className="w-full py-3 bg-gradient-to-r from-primary-purple to-primary-purple-light text-white font-semibold rounded-full"
                >
                  {selectedModule.quiz ? 'Take Quiz' : 'Complete Module'}
                </button>
              </>
            ) : quizComplete ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-2xl font-bold text-primary-purple mb-2">Module Complete!</h2>
                <p className="text-text-secondary">You earned {selectedModule.xpReward} XP!</p>
                <button
                  onClick={() => setSelectedModule(null)}
                  className="mt-6 px-6 py-3 bg-secondary-coral text-white rounded-full"
                >
                  Back to Modules
                </button>
              </div>
            ) : (
              <div>
                <h2 className="text-xl font-bold mb-6">Quiz Time!</h2>
                {selectedModule.quiz?.questions.map((q, idx) => (
                  <div key={q.id} className="mb-6">
                    <p className="font-medium mb-3">{idx + 1}. {q.question}</p>
                    <div className="space-y-2">
                      {q.options.map((option, optIdx) => (
                        <label key={optIdx} className="flex items-center p-3 border rounded-lg hover:bg-purple-50 cursor-pointer">
                          <input
                            type="radio"
                            name={q.id}
                            value={optIdx}
                            onChange={() => setQuizAnswers({...quizAnswers, [q.id]: optIdx})}
                            className="mr-3"
                          />
                          {option}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
                
                <button
                  onClick={submitQuiz}
                  disabled={Object.keys(quizAnswers).length !== selectedModule.quiz?.questions.length}
                  className="w-full py-3 bg-gradient-to-r from-primary-purple to-primary-purple-light text-white font-semibold rounded-full disabled:opacity-50"
                >
                  Submit Quiz
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-text-primary mb-8">Civic Education</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {LEARNING_MODULES.map(module => (
            <div key={module.id} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all">
              <div className="mb-4">
                <span className={`inline-block px-3 py-1 ${categoryColors[module.category]} text-white rounded-full text-xs`}>
                  {module.category.toUpperCase()}
                </span>
              </div>
              
              <h3 className="text-xl font-bold text-text-primary mb-2">{module.title}</h3>
              <p className="text-text-secondary text-sm mb-4">{module.description}</p>
              
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs text-text-secondary">⏱ {module.duration} min</span>
                <span className="text-xs font-bold text-primary-purple">+{module.xpReward} XP</span>
              </div>
              
              <button
                onClick={() => startModule(module)}
                className={`w-full py-2 rounded-full font-medium transition-all ${
                  user?.completedModules?.includes(module.id)
                    ? 'bg-green-100 text-green-700'
                    : 'bg-primary-purple text-white hover:bg-primary-purple-light'
                }`}
              >
                {user?.completedModules?.includes(module.id) ? '✓ Completed' : 'Start Learning'}
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}