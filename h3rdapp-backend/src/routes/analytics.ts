import express from 'express'
import db from '../config/database'
import { authenticate } from '../middleware/auth'

const router = express.Router()

// Get platform-wide analytics
router.get('/platform', async (req, res) => {
  try {
    // User statistics
    const userStats = await db.query(`
      SELECT 
        COUNT(*) as total_users,
        COUNT(CASE WHEN created_at > datetime('now', '-7 days') THEN 1 END) as new_users_week,
        COUNT(CASE WHEN created_at > datetime('now', '-30 days') THEN 1 END) as new_users_month,
        AVG(xp) as avg_xp,
        AVG(level) as avg_level
      FROM users
    `)

    // Story statistics
    const storyStats = await db.query(`
      SELECT 
        COUNT(*) as total_stories,
        COUNT(CASE WHEN created_at > datetime('now', '-7 days') THEN 1 END) as stories_week,
        COUNT(DISTINCT author_id) as unique_authors,
        AVG(view_count) as avg_views
      FROM stories
    `)

    // Engagement statistics
    const engagementStats = await db.query(`
      SELECT 
        COUNT(*) as total_reactions,
        COUNT(DISTINCT user_id) as engaged_users
      FROM story_reactions
    `)

    // Category distribution
    const categoryDist = await db.query(`
      SELECT category, COUNT(*) as count
      FROM stories
      GROUP BY category
      ORDER BY count DESC
    `)

    // County distribution
    const countyDist = await db.query(`
      SELECT county, COUNT(*) as count
      FROM users
      WHERE county IS NOT NULL
      GROUP BY county
      ORDER BY count DESC
      LIMIT 10
    `)

    // Promise statistics
    const promiseStats = await db.query(`
      SELECT status, COUNT(*) as count
      FROM promises
      GROUP BY status
    `)

    // Mood trends
    const moodTrends = await db.query(`
      SELECT 
        DATE(created_at) as date,
        category,
        AVG(mood_score) as avg_mood
      FROM mood_entries
      WHERE created_at > datetime('now', '-30 days')
      GROUP BY DATE(created_at), category
      ORDER BY date DESC
    `)

    // Badge distribution
    const badgeStats = await db.query(`
      SELECT 
        b.name,
        b.category,
        COUNT(ub.user_id) as earned_count
      FROM badges b
      LEFT JOIN user_badges ub ON b.id = ub.badge_id
      GROUP BY b.id
      ORDER BY earned_count DESC
    `)

    res.json({
      users: userStats[0],
      stories: storyStats[0],
      engagement: engagementStats[0],
      categoryDistribution: categoryDist,
      countyDistribution: countyDist,
      promiseTracking: promiseStats,
      moodTrends,
      badges: badgeStats
    })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get user-specific analytics
router.get('/user/:userId', authenticate, async (req: any, res) => {
  try {
    const { userId } = req.params
    
    // Only allow users to see their own analytics or make it public
    if (req.userId !== userId) {
      return res.status(403).json({ error: 'Unauthorized' })
    }

    // User growth over time
    const xpGrowth = await db.query(`
      SELECT 
        DATE(created_at) as date,
        xp,
        level
      FROM users
      WHERE uuid = ?
    `, [userId])

    // Story performance
    const storyPerformance = await db.query(`
      SELECT 
        s.id,
        s.title,
        s.created_at,
        COUNT(DISTINCT sr.user_id) as reactions,
        COUNT(DISTINCT c.id) as comments,
        s.view_count
      FROM stories s
      LEFT JOIN story_reactions sr ON s.id = sr.story_id
      LEFT JOIN comments c ON s.id = c.story_id
      WHERE s.author_id = ?
      GROUP BY s.id
      ORDER BY s.created_at DESC
    `, [userId])

    // Learning progress
    const learningProgress = await db.query(`
      SELECT 
        COUNT(*) as completed_modules,
        AVG(score) as avg_score
      FROM user_modules
      WHERE user_id = ?
    `, [userId])

    // Badge progress
    const badgeProgress = await db.query(`
      SELECT 
        b.name,
        b.xp_value,
        ub.earned_at
      FROM user_badges ub
      JOIN badges b ON ub.badge_id = b.id
      WHERE ub.user_id = ?
      ORDER BY ub.earned_at DESC
    `, [userId])

    // Engagement metrics
    const engagementMetrics = await db.query(`
      SELECT 
        COUNT(DISTINCT story_id) as stories_reacted,
        COUNT(*) as total_reactions
      FROM story_reactions
      WHERE user_id = ?
    `, [userId])

    res.json({
      xpGrowth,
      storyPerformance,
      learningProgress: learningProgress[0],
      badges: badgeProgress,
      engagement: engagementMetrics[0]
    })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get trending content
router.get('/trending', async (req, res) => {
  try {
    const { period = '7', limit = 10 } = req.query
    
    // Trending stories
    const trendingStories = await db.query(`
      SELECT 
        s.*,
        u.username,
        u.avatar,
        COUNT(DISTINCT sr.user_id) as reaction_count,
        COUNT(DISTINCT c.id) as comment_count,
        (COUNT(DISTINCT sr.user_id) + COUNT(DISTINCT c.id) + s.view_count) as engagement_score
      FROM stories s
      JOIN users u ON s.author_id = u.uuid
      LEFT JOIN story_reactions sr ON s.id = sr.story_id
      LEFT JOIN comments c ON s.id = c.story_id
      WHERE s.created_at > datetime('now', '-${period} days')
      GROUP BY s.id
      ORDER BY engagement_score DESC
      LIMIT ?
    `, [parseInt(limit as string)])

    // Trending tags
    const trendingTags = await db.query(`
      SELECT 
        t.name,
        COUNT(*) as usage_count
      FROM tags t
      JOIN story_tags st ON t.id = st.tag_id
      JOIN stories s ON st.story_id = s.id
      WHERE s.created_at > datetime('now', '-${period} days')
      GROUP BY t.id
      ORDER BY usage_count DESC
      LIMIT 10
    `)

    // Active users
    const activeUsers = await db.query(`
      SELECT 
        u.uuid,
        u.username,
        u.avatar,
        u.xp,
        u.level,
        COUNT(DISTINCT s.id) as story_count
      FROM users u
      LEFT JOIN stories s ON u.uuid = s.author_id
      WHERE u.last_active_date > datetime('now', '-${period} days')
      GROUP BY u.uuid
      ORDER BY u.xp DESC
      LIMIT 10
    `)

    res.json({
      stories: trendingStories,
      tags: trendingTags,
      activeUsers
    })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router