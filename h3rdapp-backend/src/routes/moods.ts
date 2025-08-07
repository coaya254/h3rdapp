import express from 'express'
import { v4 as uuidv4 } from 'uuid'
import db from '../config/database'
import { authenticate } from '../middleware/auth'

const router = express.Router()

// Submit mood
router.post('/', authenticate, async (req: any, res) => {
  try {
    const { category, moodScore, note, county } = req.body
    
    // Check if already submitted today
    const today = new Date().toISOString().split('T')[0]
    const existing = await db.query(
      `SELECT id FROM mood_entries 
       WHERE user_id = ? AND category = ? 
       AND DATE(created_at) = DATE(?)`,
      [req.userId, category, today]
    )
    
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Already submitted today' })
    }
    
    const moodId = uuidv4()
    
    await db.run(
      `INSERT INTO mood_entries (id, user_id, category, mood_score, note, county) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [moodId, req.userId, category, moodScore, note, county]
    )
    
    res.status(201).json({ id: moodId })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get mood statistics
router.get('/stats', async (req, res) => {
  try {
    const { category, county, days = 7 } = req.query
    
    let query = `
      SELECT category, AVG(mood_score) as avg_score, COUNT(*) as count 
      FROM mood_entries 
      WHERE created_at > datetime('now', '-${days} days')
    `
    const params: any[] = []
    
    if (category) {
      query += ' AND category = ?'
      params.push(category)
    }
    
    if (county) {
      query += ' AND county = ?'
      params.push(county)
    }
    
    query += ' GROUP BY category'
    
    const stats = await db.query(query, params)
    res.json(stats)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router