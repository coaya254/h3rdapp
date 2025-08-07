import express from 'express'
import db from '../config/database'
import { authenticate } from '../middleware/auth'

const router = express.Router()

// Get user profile
router.get('/:uuid', async (req, res) => {
  try {
    const { uuid } = req.params
    
    const users = await db.query(
      `SELECT uuid, username, avatar, bio, county, xp, level, 
        daily_streak, join_date FROM users WHERE uuid = ?`,
      [uuid]
    )
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' })
    }
    
    const user = users[0]
    
    // Get badges
    const badges = await db.query(
      `SELECT b.*, ub.earned_at FROM badges b 
       JOIN user_badges ub ON b.id = ub.badge_id 
       WHERE ub.user_id = ?`,
      [uuid]
    )
    
    // Get story count
    const storyCount = await db.query(
      'SELECT COUNT(*) as count FROM stories WHERE author_id = ?',
      [uuid]
    )
    
    res.json({
      ...user,
      badges,
      storyCount: storyCount[0].count
    })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Follow/unfollow user (Phase 3 feature)
router.post('/:uuid/follow', authenticate, async (req: any, res) => {
  try {
    // This would need a followers table - placeholder for now
    res.json({ message: 'Follow feature coming soon' })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router