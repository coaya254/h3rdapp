import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { v4 as uuidv4 } from 'uuid'
import type { Story, CreateStoryInput } from '../types/story'
import { useAuth } from './AuthContext'
import { storage } from '../utils/storage'
import { BADGES } from '../utils/badges'

interface StoryContextType {
  stories: Story[]
  userStories: Story[]
  createStory: (input: CreateStoryInput) => void
  reactToStory: (storyId: string, reaction: keyof Story['reactions']) => void
}

const StoryContext = createContext<StoryContextType | undefined>(undefined)

export function StoryProvider({ children }: { children: ReactNode }) {
  const [stories, setStories] = useState<Story[]>([])
  const { user } = useAuth()

  useEffect(() => {
    const savedStories = localStorage.getItem('h3rd_stories')
    if (savedStories) {
      setStories(JSON.parse(savedStories))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('h3rd_stories', JSON.stringify(stories))
  }, [stories])

  const createStory = (input: CreateStoryInput) => {
    if (!user) return

    const newStory: Story = {
      id: uuidv4(),
      authorId: user.uuid,
      authorUsername: user.username,
      ...input,
      reactions: {
        support: 0,
        solidarity: 0,
        celebrate: 0,
        inspire: 0
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    setStories(prev => [newStory, ...prev])
    
    // Award badge for first story
    const userStoriesCount = stories.filter(s => s.authorId === user.uuid).length
    if (userStoriesCount === 0 && user) {
      const badge = BADGES.STORY_STARTER
      const updatedUser = {
        ...user,
        badges: [...user.badges, {
          id: badge.id,
          name: badge.name,
          icon: badge.icon,
          earnedAt: new Date().toISOString(),
          xpAwarded: badge.xp
        }],
        xp: user.xp + badge.xp
      }
      storage.saveUser(updatedUser)
      alert(`🎉 Badge Earned: ${badge.name}! +${badge.xp} XP`)
      setTimeout(() => window.location.reload(), 1000)
    }
  }

  const reactToStory = (storyId: string, reaction: keyof Story['reactions']) => {
    setStories(prev => prev.map(story => {
      if (story.id === storyId) {
        return {
          ...story,
          reactions: {
            ...story.reactions,
            [reaction]: story.reactions[reaction] + 1
          }
        }
      }
      return story
    }))
  }

  const userStories = stories.filter(story => story.authorId === user?.uuid)

  return (
    <StoryContext.Provider value={{ stories, userStories, createStory, reactToStory }}>
      {children}
    </StoryContext.Provider>
  )
}

export const useStories = () => {
  const context = useContext(StoryContext)
  if (!context) {
    throw new Error('useStories must be used within StoryProvider')
  }
  return context
}