export interface Story {
  id: string
  authorId: string
  authorUsername: string
  title: string
  content: string
  category: 'personal' | 'community' | 'success' | 'educational' | 'creative'
  tags: string[]
  reactions: {
    support: number
    solidarity: number
    celebrate: number
    inspire: number
  }
  createdAt: string
  updatedAt: string
}

export interface CreateStoryInput {
  title: string
  content: string
  category: Story['category']
  tags: string[]
}