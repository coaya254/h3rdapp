import { useState, useEffect } from 'react'
import { useSocket } from '../contexts/SocketContext'

interface TypingUser {
  userId: string
  username: string
}

export default function RealTimeStory({ storyId }: { storyId: string }) {
  const { joinStoryRoom, leaveStoryRoom, sendTyping } = useSocket()
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([])
  const [isTyping, setIsTyping] = useState(false)
  
  useEffect(() => {
    // Join room when component mounts
    joinStoryRoom(storyId)
    
    // Listen for typing events
    const handleTyping = (event: any) => {
      const { userId, username, isTyping } = event.detail
      
      setTypingUsers(prev => {
        if (isTyping) {
          if (!prev.find(u => u.userId === userId)) {
            return [...prev, { userId, username }]
          }
        } else {
          return prev.filter(u => u.userId !== userId)
        }
        return prev
      })
    }
    
    window.addEventListener('userTyping', handleTyping)
    
    // Leave room when component unmounts
    return () => {
      leaveStoryRoom(storyId)
      window.removeEventListener('userTyping', handleTyping)
    }
  }, [storyId])
  
  // Handle typing indicator
  const handleInputChange = () => {
    if (!isTyping) {
      setIsTyping(true)
      sendTyping(storyId, true)
      
      // Stop typing after 2 seconds
      setTimeout(() => {
        setIsTyping(false)
        sendTyping(storyId, false)
      }, 2000)
    }
  }
  
  return (
    <div>
      {typingUsers.length > 0 && (
        <div className="text-sm text-gray-500 italic">
          {typingUsers.map(u => u.username).join(', ')} 
          {typingUsers.length === 1 ? ' is' : ' are'} typing...
        </div>
      )}
      
      <input
        type="text"
        onChange={handleInputChange}
        placeholder="Write a comment..."
        className="w-full px-4 py-2 border rounded-lg"
      />
    </div>
  )
}