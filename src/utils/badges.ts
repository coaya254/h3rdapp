export const BADGES = {
  // Learning Badges
  CONSTITUTION_CURIOUS: { id: 'constitution_curious', name: 'Constitution Curious', icon: '🏛️', xp: 50 },
  LAW_LEARNER: { id: 'law_learner', name: 'Law Learner', icon: '⚖️', xp: 50 },
  
  // Action Badges  
  STORY_STARTER: { id: 'story_starter', name: 'Story Starter', icon: '✍️', xp: 100 },
  VOICE_HEARD: { id: 'voice_heard', name: 'Voice Heard', icon: '📢', xp: 75 },
  
  // Community Badges
  SUPPORTER_SUPREME: { id: 'supporter_supreme', name: 'Supporter Supreme', icon: '💖', xp: 50 },
  HELPER_HERO: { id: 'helper_hero', name: 'Helper Hero', icon: '🤲', xp: 75 }
} as const

export type BadgeId = keyof typeof BADGES