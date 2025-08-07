import { useState, useRef, useEffect } from 'react'
import Navigation from '../components/Navigation'
import { useAuth } from '../contexts/AuthContext'

interface Message {
  id: string
  text: string
  sender: 'user' | 'nia'
  timestamp: Date
}

const QUICK_TOPICS = [
  { id: 'rights', label: 'My Rights', icon: '⚖️' },
  { id: 'report', label: 'Report Issue', icon: '📝' },
  { id: 'help', label: 'Get Help', icon: '🆘' },
  { id: 'learn', label: 'Learn', icon: '📚' },
  { id: 'county', label: 'County Info', icon: '📍' },
  { id: 'safety', label: 'Safety Tips', icon: '🛡️' }
]

const NIA_RESPONSES: Record<string, string> = {
  'rights': `Here are your fundamental rights as a Kenyan woman:

📜 **Constitutional Rights:**
- Article 27: Equality and freedom from discrimination
- Article 43: Economic and social rights
- Article 45: Family rights

⚖️ **Legal Protections:**
- Protection against gender-based violence
- Equal property and inheritance rights
- Right to political participation

Would you like to learn more about any specific right?`,

  'report': `To report an issue or violation:

📞 **Emergency Contacts:**
- Police: 999 or 112
- GBV Hotline: 1195
- Child Helpline: 116

📝 **Steps to Report:**
1. Document the incident (date, time, details)
2. Visit nearest police station or call hotline
3. Get an OB number for follow-up
4. Seek medical attention if needed

Remember: Your safety comes first. Would you like help finding the nearest reporting center?`,

  'help': `I'm here to help! Here are immediate resources:

🆘 **Crisis Support:**
- GBV Hotline: 1195 (24/7)
- FIDA Kenya: 0722-000000
- Gender Violence Recovery Centre: 0719-638006

🏥 **Medical Help:**
- Visit any public hospital
- Ask for Post-Rape Care services (free)

🏘️ **Safe Spaces:**
- Contact local women's organizations
- Reach out to community leaders

What kind of help do you need right now?`,

  'default': `I'm Nia, your civic assistant! I can help you with:

- Understanding your rights
- Finding resources and support
- Learning about civic participation
- Connecting with organizations
- Reporting issues safely

What would you like to know about?`
}

export default function Nia() {
  const { user } = useAuth()
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: `Hello ${user?.username}! I'm Nia, your civic assistant. I'm here to help you understand your rights, find resources, and navigate civic processes. What can I help you with today?`,
      sender: 'nia',
      timestamp: new Date()
    }
  ])
  const [inputText, setInputText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleQuickTopic = (topicId: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      text: QUICK_TOPICS.find(t => t.id === topicId)?.label || '',
      sender: 'user',
      timestamp: new Date()
    }
    
    setMessages(prev => [...prev, userMessage])
    setIsTyping(true)
    
    setTimeout(() => {
      const niaResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: NIA_RESPONSES[topicId] || NIA_RESPONSES['default'],
        sender: 'nia',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, niaResponse])
      setIsTyping(false)
    }, 1000)
  }

  const handleSendMessage = () => {
    if (!inputText.trim()) return
    
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'user',
      timestamp: new Date()
    }
    
    setMessages(prev => [...prev, userMessage])
    setInputText('')
    setIsTyping(true)
    
    // Simple keyword matching for demo
    setTimeout(() => {
      let response = NIA_RESPONSES['default']
      
      if (inputText.toLowerCase().includes('right')) {
        response = NIA_RESPONSES['rights']
      } else if (inputText.toLowerCase().includes('help') || inputText.toLowerCase().includes('emergency')) {
        response = NIA_RESPONSES['help']
      } else if (inputText.toLowerCase().includes('report')) {
        response = NIA_RESPONSES['report']
      }
      
      const niaResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: response,
        sender: 'nia',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, niaResponse])
      setIsTyping(false)
    }, 1500)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navigation />
      
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col" style={{ height: 'calc(100vh - 200px)' }}>
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-purple to-secondary-coral p-4 text-white">
            <h1 className="text-xl font-bold">💬 Nia - Your Civic Assistant</h1>
            <p className="text-sm opacity-90">Ask me anything about your rights, resources, or civic participation</p>
          </div>

          {/* Quick Topics */}
          <div className="p-4 border-b bg-gray-50">
            <p className="text-xs text-text-secondary mb-2">Quick Topics:</p>
            <div className="flex gap-2 flex-wrap">
              {QUICK_TOPICS.map(topic => (
                <button
                  key={topic.id}
                  onClick={() => handleQuickTopic(topic.id)}
                  className="px-3 py-1 bg-white border border-primary-purple-light rounded-full text-sm hover:bg-primary-purple-light/20 transition-colors"
                >
                  <span className="mr-1">{topic.icon}</span>
                  {topic.label}
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map(message => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[70%] p-3 rounded-2xl ${
                  message.sender === 'user'
                    ? 'bg-primary-purple text-white'
                    : 'bg-gray-100 text-text-primary'
                }`}>
                  <p className="whitespace-pre-wrap">{message.text}</p>
                  <p className={`text-xs mt-1 ${
                    message.sender === 'user' ? 'text-white/70' : 'text-text-secondary'
                  }`}>
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 p-3 rounded-2xl">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-100"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-200"></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t bg-gray-50">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Type your question..."
                className="flex-1 px-4 py-2 border-2 border-accent-terracotta rounded-full focus:border-primary-purple focus:outline-none"
              />
              <button
                onClick={handleSendMessage}
                className="px-6 py-2 bg-gradient-to-r from-primary-purple to-primary-purple-light text-white rounded-full hover:shadow-lg transition-all"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}