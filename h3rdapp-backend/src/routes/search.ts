import express from 'express'
import db from '../config/database'
import { optionalAuth } from '../middleware/auth'

const router = express.Router()

// Global search endpoint
router.get('/', optionalAuth, async (req: any, res) => {
  try {
    const { q, type = 'all', limit = 20, offset = 0 } = req.query
    
    // Type check and validate q parameter
    if (!q || typeof q !== 'string' || q.length < 2) {
      return res.status(400).json({ error: 'Search query too short' })
    }
    
    const searchTerm = `%${q}%`
    const results: any = {}
    
    // Search stories
    if (type === 'all' || type === 'stories') {
      const stories = await db.query(
        `SELECT s.*, u.username, u.avatar 
         FROM stories s 
         JOIN users u ON s.author_id = u.uuid 
         WHERE (s.title LIKE ? OR s.content LIKE ?) 
         AND s.is_published = 1 
         LIMIT ? OFFSET ?`,
        [searchTerm, searchTerm, parseInt(limit as string), parseInt(offset as string)]
      )
      results.stories = stories
    }
    
    // Search users
    if (type === 'all' || type === 'users') {
      const users = await db.query(
        `SELECT uuid, username, avatar, bio, county, xp, level 
         FROM users 
         WHERE username LIKE ? OR bio LIKE ? 
         LIMIT ? OFFSET ?`,
        [searchTerm, searchTerm, parseInt(limit as string), parseInt(offset as string)]
      )
      results.users = users
    }
    
    // Search promises
    if (type === 'all' || type === 'promises') {
      const promises = await db.query(
        `SELECT * FROM promises 
         WHERE title LIKE ? OR description LIKE ? OR made_by LIKE ? 
         LIMIT ? OFFSET ?`,
        [searchTerm, searchTerm, searchTerm, parseInt(limit as string), parseInt(offset as string)]
      )
      results.promises = promises
    }
    
    // Search organizations
    if (type === 'all' || type === 'organizations') {
      const orgs = await db.query(
        `SELECT * FROM organizations 
         WHERE name LIKE ? OR description LIKE ? OR services LIKE ? 
         LIMIT ? OFFSET ?`,
        [searchTerm, searchTerm, searchTerm, parseInt(limit as string), parseInt(offset as string)]
      )
      results.organizations = orgs
    }
    
    res.json(results)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Search suggestions (autocomplete)
router.get('/suggestions', async (req, res) => {
  try {
    const { q, limit = 5 } = req.query
    
    // Type check and validate q parameter
    if (!q || typeof q !== 'string' || q.length < 2) {
      return res.json([])
    }
    
    const searchTerm = `${q}%`
    
    // Get popular search terms from tags and usernames
    const tags = await db.query(
      'SELECT name FROM tags WHERE name LIKE ? ORDER BY usage_count DESC LIMIT ?',
      [searchTerm, limit]
    )
    
    const usernames = await db.query(
      'SELECT username FROM users WHERE username LIKE ? LIMIT ?',
      [searchTerm, limit]
    )
    
    const suggestions = [
      ...tags.map((t: any) => ({ type: 'tag', value: t.name })),
      ...usernames.map((u: any) => ({ type: 'user', value: u.username }))
    ]
    
    res.json(suggestions.slice(0, parseInt(limit as string)))
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router