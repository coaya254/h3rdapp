import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { v4 as uuidv4 } from 'uuid'
import db from '../config/database'
import { authenticate } from '../middleware/auth'
import { generateSyncCode, validateSyncCode } from '../utils/qrSync'

const router = express.Router()

// Register (anonymous)
router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body
    
    // Check if username exists
    const existingUser = await db.query(
      'SELECT uuid FROM users WHERE username = ?',
      [username]
    )
    
    if (existingUser.length > 0) {
      return res.status(400).json({ error: 'Username already taken' })
    }
    
    // Create user
    const uuid = `anon_${uuidv4()}`
    const passwordHash = password ? await bcrypt.hash(password, 10) : null
    const avatar = `butterfly_avatar_${Math.floor(Math.random() * 10) + 1}.png`
    
    await db.run(
      `INSERT INTO users (uuid, username, password_hash, avatar, is_anonymous) 
       VALUES (?, ?, ?, ?, ?)`,
      [uuid, username, passwordHash, avatar, !password]
    )
    
    // Generate token
    const token = jwt.sign(
      { uuid, username },
      process.env.JWT_SECRET!,
      { expiresIn: '30d' }
    )
    
    res.status(201).json({
      token,
      user: {
        uuid,
        username,
        avatar,
        xp: 0,
        level: 1,
        badges: []
      }
    })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body
    
    // Get user
    const users = await db.query(
      'SELECT * FROM users WHERE username = ?',
      [username]
    )
    
    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }
    
    const user = users[0]
    
    // Check password if not anonymous
    if (user.password_hash) {
      const isMatch = await bcrypt.compare(password, user.password_hash)
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid credentials' })
      }
    }
    
    // Update last active
    await db.run(
      'UPDATE users SET last_active_date = CURRENT_TIMESTAMP WHERE uuid = ?',
      [user.uuid]
    )
    
    // Get user badges
    const badges = await db.query(
      `SELECT b.* FROM badges b 
       JOIN user_badges ub ON b.id = ub.badge_id 
       WHERE ub.user_id = ?`,
      [user.uuid]
    )
    
    // Generate token
    const token = jwt.sign(
      { uuid: user.uuid, username: user.username },
      process.env.JWT_SECRET!,
      { expiresIn: '30d' }
    )
    
    res.json({
      token,
      user: {
        ...user,
        badges,
        password_hash: undefined
      }
    })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Get current user
router.get('/me', authenticate, async (req: any, res) => {
  try {
    const users = await db.query(
      'SELECT * FROM users WHERE uuid = ?',
      [req.userId]
    )
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' })
    }
    
    const user = users[0]
    
    // Get badges
    const badges = await db.query(
      `SELECT b.* FROM badges b 
       JOIN user_badges ub ON b.id = ub.badge_id 
       WHERE ub.user_id = ?`,
      [user.uuid]
    )
    
    // Get completed modules
    const modules = await db.query(
      'SELECT module_id FROM user_modules WHERE user_id = ?',
      [user.uuid]
    )
    
    res.json({
      ...user,
      badges,
      completedModules: modules.map((m: any) => m.module_id),
      password_hash: undefined
    })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Update profile
router.patch('/profile', authenticate, async (req: any, res) => {
  try {
    const { bio, county } = req.body
    
    await db.run(
      'UPDATE users SET bio = ?, county = ?, updated_at = CURRENT_TIMESTAMP WHERE uuid = ?',
      [bio, county, req.userId]
    )
    
    res.json({ message: 'Profile updated successfully' })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Generate sync code
router.post('/sync/generate', authenticate, async (req: any, res) => {
  try {
    const syncCode = await generateSyncCode(req.userId)
    res.json({ syncCode })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

// Use sync code
router.post('/sync/connect', async (req, res) => {
  try {
    const { syncCode } = req.body
    const userId = await validateSyncCode(syncCode)
    
    if (!userId) {
      return res.status(400).json({ error: 'Invalid or expired sync code' })
    }
    
    // Get user and generate new token
    const users = await db.query('SELECT * FROM users WHERE uuid = ?', [userId])
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' })
    }
    
    const user = users[0]
    const token = jwt.sign(
      { uuid: user.uuid, username: user.username },
      process.env.JWT_SECRET!,
      { expiresIn: '30d' }
    )
    
    res.json({ token, user })
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

export default router