import fs from 'fs'
import path from 'path'
import db from '../config/database'

export async function initializeDatabase() {
  try {
    await db.connect()
    
    // Read and execute schema
    const schemaPath = path.join(__dirname, 'schema.sql')
    const schema = fs.readFileSync(schemaPath, 'utf-8')
    
    // Split by semicolon and execute each statement
    const statements = schema.split(';').filter(s => s.trim())
    
    for (const statement of statements) {
      if (statement.trim()) {
        await db.run(statement)
      }
    }
    
    console.log('Database initialized successfully')
    
    // Insert default badges
    await insertDefaultBadges()
    
  } catch (error) {
    console.error('Database initialization error:', error)
    throw error
  }
}

async function insertDefaultBadges() {
  const badges = [
    { id: 'story_starter', name: 'Story Starter', icon: '✍️', xp_value: 100, category: 'content' },
    { id: 'law_learner', name: 'Law Learner', icon: '⚖️', xp_value: 50, category: 'learning' },
    { id: 'helper_hero', name: 'Helper Hero', icon: '🤲', xp_value: 75, category: 'community' },
    { id: 'civic_champion', name: 'Civic Champion', icon: '🏆', xp_value: 200, category: 'leadership' }
  ]
  
  for (const badge of badges) {
    await db.run(
      `INSERT OR IGNORE INTO badges (id, name, icon, xp_value, category) VALUES (?, ?, ?, ?, ?)`,
      [badge.id, badge.name, badge.icon, badge.xp_value, badge.category]
    )
  }
}