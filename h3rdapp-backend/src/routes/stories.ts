import express from 'express'
import { v4 as uuidv4 } from 'uuid'
import db from '../config/database'
import { authenticate, optionalAuth } from '../middleware/auth'
import { uploadImage, uploadAudio } from '../middleware/upload'

const router = express.Router()

// Get all stories
router.get('/', optionalAuth, async (req: any, res) => {
  try {
    const { category, author, tag, limit = 20, offset = 0 } = req.query
    
    let query = `
      SELECT s.*, u.username, u.avatar,
        (SELECT COUNT(*) FROM story_reactions WHERE story_id = s.id) as reaction_count,
        (SELECT COUNT(*) FROM comments WHERE story_id = s.id) as comment_count
      FROM stories s
      JOIN users u ON s.author_id = u.uuid
      WHERE s.is_published = 1
    `
    const params: any[] = []
    
    if (category) {
      query += ' AND s.category = ?'
      params.push(category)
    }
    
    if (author) {
      query += ' AND s.author_id = ?'
      params.push(author)
    }
    
    query += ' ORDER BY s.created_at DESC LIMIT ? OFFSET ?'
    params.push(parseInt(limit as string), parseInt(offset as string))
    
    const stories = await db.query(query, params)
    
    // Get reactions for each story
    for (const story of stories) {
      const reactions = await db.query(
        `SELECT reaction_type, COUNT(*) as count 
         FROM story_reactions 
         WHERE story_id = ? 
         GROUP BY reaction_type`,
        [story.id]
      )
      
      story.reactions = {
        support: 0,
        solidarity: 0,
        celebrate: 0,
        inspire: 0
      }
      
      reactions.forEach((r: any) => {
        story.reactions[r.reaction_type] = r.count
      })
      
      // Check if current user reacted
      if (req.userId) {
        const userReactions = await db.query(
          'SELECT reaction_type FROM story_reactions WHERE story_id = ? AND user_id = ?',
          [story.id, req.userId]
        )
        story.userReactions = userReactions.map((r: any) => r.reaction_type)
      }
    }
    
    res.json(stories)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Create story with optional media
router.post('/', authenticate, async (req: any, res) => {
  try {
    const { title, content, category, tags } = req.body
    const storyId = uuidv4()
    
    // Insert story
    await db.run(
      `INSERT INTO stories (id, author_id, title, content, category) 
       VALUES (?, ?, ?, ?, ?)`,
      [storyId, req.userId, title, content, category]
    )
    
    // Handle tags
    if (tags && Array.isArray(tags)) {
      for (const tagName of tags) {
        // Insert or get tag
        let tagId
        const existingTag = await db.query('SELECT id FROM tags WHERE name = ?', [tagName])
        
        if (existingTag.length > 0) {
          tagId = existingTag[0].id
          await db.run('UPDATE tags SET usage_count = usage_count + 1 WHERE id = ?', [tagId])
        } else {
          const result = await db.run('INSERT INTO tags (name, usage_count) VALUES (?, 1)', [tagName])
          tagId = result.id
        }
        
        // Link tag to story
        await db.run('INSERT INTO story_tags (story_id, tag_id) VALUES (?, ?)', [storyId, tagId])
      }
    }
    
    // Award badge for first story
    const storyCount = await db.query(
      'SELECT COUNT(*) as count FROM stories WHERE author_id = ?',
      [req.userId]
    )
    
    if (storyCount[0].count === 1) {
      await db.run(
        'INSERT OR IGNORE INTO user_badges (user_id, badge_id) VALUES (?, ?)',
        [req.userId, 'story_starter']
      )
      
      // Add XP
      await db.run(
        'UPDATE users SET xp = xp + 100 WHERE uuid = ?',
        [req.userId]
      )
    }
    
    res.status(201).json({ id: storyId, message: 'Story created successfully' })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Upload image for story
router.post('/:storyId/image', authenticate, uploadImage, async (req: any, res) => {
  try {
    const { storyId } = req.params
    
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' })
    }
    
    const imageUrl = `/uploads/images/${req.file.filename}`
    
    await db.run(
      'UPDATE stories SET media_url = ? WHERE id = ? AND author_id = ?',
      [imageUrl, storyId, req.userId]
    )
    
    res.json({ imageUrl })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Upload voice recording for story
router.post('/:storyId/voice', authenticate, uploadAudio, async (req: any, res) => {
  try {
    const { storyId } = req.params
    
    if (!req.file) {
      return res.status(400).json({ error: 'No audio uploaded' })
    }
    
    const voiceUrl = `/uploads/audio/${req.file.filename}`
    
    await db.run(
      'UPDATE stories SET voice_url = ? WHERE id = ? AND author_id = ?',
      [voiceUrl, storyId, req.userId]
    )
    
    res.json({ voiceUrl })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// React to story
router.post('/:storyId/react', authenticate, async (req: any, res) => {
  try {
    const { storyId } = req.params
    const { reaction } = req.body
    
    // Check if already reacted
    const existing = await db.query(
      'SELECT id FROM story_reactions WHERE story_id = ? AND user_id = ? AND reaction_type = ?',
      [storyId, req.userId, reaction]
    )
    
    if (existing.length > 0) {
      // Remove reaction
      await db.run(
        'DELETE FROM story_reactions WHERE story_id = ? AND user_id = ? AND reaction_type = ?',
        [storyId, req.userId, reaction]
      )
      res.json({ message: 'Reaction removed' })
    } else {
      // Add reaction
      await db.run(
        'INSERT INTO story_reactions (story_id, user_id, reaction_type) VALUES (?, ?, ?)',
        [storyId, req.userId, reaction]
      )
      res.json({ message: 'Reaction added' })
    }
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Add comment
router.post('/:storyId/comments', authenticate, async (req: any, res) => {
  try {
    const { storyId } = req.params
    const { content, parentId } = req.body
    const commentId = uuidv4()
    
    await db.run(
      `INSERT INTO comments (id, story_id, user_id, content, parent_id) 
       VALUES (?, ?, ?, ?, ?)`,
      [commentId, storyId, req.userId, content, parentId || null]
    )
    
    res.status(201).json({ id: commentId })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get comments for story
router.get('/:storyId/comments', async (req, res) => {
  try {
    const { storyId } = req.params
    
    const comments = await db.query(
      `SELECT c.*, u.username, u.avatar 
       FROM comments c 
       JOIN users u ON c.user_id = u.uuid 
       WHERE c.story_id = ? 
       ORDER BY c.created_at DESC`,
      [storyId]
    )
    
    res.json(comments)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Report content
router.post('/:storyId/report', authenticate, async (req: any, res) => {
  try {
    const { storyId } = req.params
    const { reason, description } = req.body
    const reportId = uuidv4()
    
    await db.run(
      `INSERT INTO reports (id, content_type, content_id, reported_by, reason, description) 
       VALUES (?, 'story', ?, ?, ?, ?)`,
      [reportId, storyId, req.userId, reason, description]
    )
    
    res.json({ message: 'Report submitted successfully' })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router